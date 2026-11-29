
const CHANNEL = "@vantor_shop";

const PRODUCTS = [
  { id: "vpn", name: "VPN", price: "", available: false },
  { id: "premium", name: "Premium", price: "", available: false },
  { id: "stars", name: "Stars", price: "", available: false }
];

export default {
  async fetch(request, env) {
    if (request.method === "GET") {
      return new Response("VANTOR BOT IS RUNNING 🖤");
    }

    if (request.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    try {
      const update = await request.json();

      if (update.message) {
        const chatId = update.message.chat.id;
        const text = update.message.text || "";

        if (text === "/start") {
          await showWelcome(env, chatId);
        }
      }

      if (update.callback_query) {
        await handleCallback(env, update.callback_query);
      }

      return new Response("OK");
    } catch (error) {
      return new Response("Internal Error", { status: 500 });
    }
  }
};

async function telegram(env, method, data) {
  const response = await fetch(
    `https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    }
  );

  return response.json();
}

async function isMember(env, userId) {
  const result = await telegram(env, "getChatMember", {
    chat_id: CHANNEL,
    user_id: userId
  });

  if (!result.ok) return false;

  const status = result.result.status;

  return (
    status === "creator" ||
    status === "administrator" ||
    status === "member" ||
    (status === "restricted" && result.result.is_member)
  );
}

async function showWelcome(env, chatId) {
  await telegram(env, "sendMessage", {
    chat_id: chatId,
    text:
      "🖤 به VANTOR خوش آمدید!\n\n" +
      "برای ورود به فروشگاه ابتدا عضو کانال ما شوید.",
    reply_markup: {
      inline_keyboard: [
        [
          {
            text: "عضویت در کانال",
            url: "https://t.me/vantor_shop"
          }
        ],
        [
          {
            text: "بررسی عضویت ✅",
            callback_data: "check_join"
          }
        ]
      ]
    }
  });
}

async function showStore(env, chatId) {
  const available = PRODUCTS.filter(
    p => p.available && p.price.trim() !== ""
  );

  if (available.length === 0) {
    await telegram(env, "sendMessage", {
      chat_id: chatId,
      text:
        "🖤 فروشگاه VANTOR\n\n" +
        "فعلاً محصول موجودی برای فروش ثبت نشده است.\n" +
        "به‌زودی محصولات جدید اضافه می‌شوند."
    });
    return;
  }

  const buttons = available.map(p => [{
    text: `${p.name} | ${p.price}`,
    callback_data: p.id
  }]);

  await telegram(env, "sendMessage", {
    chat_id: chatId,
    text: "🛍 محصولات موجود VANTOR:",
    reply_markup: { inline_keyboard: buttons }
  });
}

async function handleCallback(env, query) {
  const chatId = query.message.chat.id;
  const userId = query.from.id;
  const data = query.data;

  if (data === "check_join") {
    const member = await isMember(env, userId);

    await telegram(env, "answerCallbackQuery", {
      callback_query_id: query.id,
      text: member ? "عضویت تأیید شد ❤️" : "ابتدا عضو کانال شوید!",
      show_alert: !member
    });

    if (member) {
      await showStore(env, chatId);
    }

    return;
  }

  const member = await isMember(env, userId);

  if (!member) {
    await telegram(env, "answerCallbackQuery", {
      callback_query_id: query.id,
      text: "ابتدا عضو کانال شوید!",
      show_alert: true
    });

    await showWelcome(env, chatId);
    return;
  }

  if (data === "back") {
    await telegram(env, "answerCallbackQuery", {
      callback_query_id: query.id
    });
    await showStore(env, chatId);
    return;
  }

  const product = PRODUCTS.find(p => p.id === data);

  if (!product || !product.available || !product.price.trim()) {
    await telegram(env, "answerCallbackQuery", {
      callback_query_id: query.id,
      text: "این محصول فعلاً موجود نیست.",
      show_alert: true
    });
    return;
  }

  await telegram(env, "answerCallbackQuery", {
    callback_query_id: query.id
  });

  await telegram(env, "sendMessage", {
    chat_id: chatId,
    text:
      `🛍 ${product.name}\n\n` +
      `💰 قیمت: ${product.price}\n\n` +
      "برای خرید با پشتیبانی ارتباط بگیرید.",
    reply_markup: {
      inline_keyboard: [
        [{ text: "بازگشت به فروشگاه", callback_data: "back" }]
      ]
    }
  });
}
