
export default {
  async fetch(request, env) {
    if (request.method !== "POST") {
      return new Response("VANTOR BOT ONLINE");
    }

    const token = env.BOT_TOKEN;
    if (!token) {
      return new Response("BOT_TOKEN missing", { status: 500 });
    }

    const api = `https://api.telegram.org/bot${token}/`;

    const data = await request.json();

    async function send(chatId, message, keyboard) {
      return fetch(api + "sendMessage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: message,
          reply_markup: keyboard
            ? { inline_keyboard: keyboard }
            : undefined
        })
      });
    }

    if (data.message) {
      const chatId = data.message.chat.id;
      const text = data.message.text || "";

      if (text === "/start") {
        await send(
          chatId,
          "🖤 به فروشگاه VANTOR خوش آمدید!\n\nاز منوی زیر انتخاب کنید:",
          [
            [{ text: "🛍 محصولات", callback_data: "products" }],
            [{ text: "💰 قیمت‌ها", callback_data: "prices" }],
            [{ text: "📦 ثبت سفارش", callback_data: "order" }],
            [{ text: "🎧 پشتیبانی", callback_data: "support" }]
          ]
        );
      }
    }

    if (data.callback_query) {
      const q = data.callback_query;
      const chatId = q.message.chat.id;

      await fetch(api + "answerCallbackQuery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          callback_query_id: q.id
        })
      });

      switch (q.data) {
        case "products":
          await send(chatId, "🛍 محصولات VANTOR\n\nمحصولات به‌زودی معرفی می‌شوند.");
          break;

        case "prices":
          await send(chatId, "💰 برای اطلاع از قیمت محصولات با پشتیبانی تماس بگیرید.");
          break;

        case "order":
          await send(chatId, "📦 برای ثبت سفارش با پشتیبانی VANTOR ارتباط بگیرید.");
          break;

        case "support":
          await send(
            chatId,
            "🎧 پشتیبانی VANTOR\n\n@VANTOR_Digital_Bot"
          );
          break;
      }
    }

    return new Response("OK");
  }
};
