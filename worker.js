
export default {
  async fetch(request, env) {
    if (request.method !== "POST") {
      return new Response("VANTOR BOT is running");
    }

    const update = await request.json();
    const message = update.message;

    if (!message || !message.text) {
      return new Response("OK");
    }

    const chatId = message.chat.id;
    const text = message.text;

    if (text === "/start" || text === "شروع") {
      const keyboard = {
        keyboard: [
          [{ text: "قیمت VPN" }, { text: "Premium" }],
          [{ text: "استار" }, { text: "محصولات موجود" }]
        ],
        resize_keyboard: true
      };

      await sendMessage(env, chatId,
        "🖤 به VANTOR خوش آمدید!\n\nخدمات و محصولات ما:",
        keyboard
      );
    } else if (text === "قیمت VPN") {
      await sendMessage(env, chatId,
        "🛡 قیمت سرویس‌های VPN\n\nبرای اطلاع از قیمت و موجودی با پشتیبانی تماس بگیرید."
      );
    } else if (text === "Premium") {
      await sendMessage(env, chatId,
        "⭐ سرویس‌های Premium\n\nبرای اطلاع از شرایط و موجودی با پشتیبانی تماس بگیرید."
      );
    } else if (text === "استار") {
      await sendMessage(env, chatId,
        "⭐ خدمات استار VANTOR\n\nبرای اطلاع از قیمت و موجودی با پشتیبانی تماس بگیرید."
      );
    } else if (text === "محصولات موجود") {
      await sendMessage(env, chatId,
        "🛍 محصولات موجود VANTOR\n\nموجودی محصولات به‌زودی اعلام می‌شود."
      );
    } else {
      await sendMessage(env, chatId,
        "لطفاً از دکمه‌های منو استفاده کنید."
      );
    }

    return new Response("OK");
  }
};

async function sendMessage(env, chatId, text, replyMarkup) {
  return fetch(
    `https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        reply_markup: replyMarkup
      })
    }
  );
}
