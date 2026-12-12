
import { tg, openAppButton } from '../../../lib/telegram';

export const dynamic = 'force-dynamic';

const APP_URL = process.env.APP_URL;

async function sendMessage(chatId, text, keyboard) {
  return tg('sendMessage', {
    chat_id: chatId,
    text,
    parse_mode: 'HTML',
    reply_markup: keyboard,
  });
}

export async function POST(req) {
  if (
    !process.env.WEBHOOK_SECRET ||
    req.headers.get('x-telegram-bot-api-secret-token') !==
      process.env.WEBHOOK_SECRET
  ) {
    return new Response('forbidden', { status: 403 });
  }

  const update = await req.json();
  const msg = update.message;

  if (!msg?.text) {
    return Response.json({ ok: true });
  }

  const chatId = msg.chat.id;
  const [command, code] = msg.text.trim().split(/\s+/);
  const cmd = command.split('@')[0].toLowerCase();

  if (cmd === '/start') {
    const text = code
      ? `🌿 <b>እንኳን ወደ Eva Organic በደህና መጡ!</b>

የፀጉር እንክብካቤ እቅድዎን ለማግኘት እዚህ ይጀምሩ።

<b>Welcome to Eva Organic!</b>
Discover your hair-care routine and explore our products.`
      : `🌿 <b>እንኳን ወደ Eva Organic በደህና መጡ!</b>

የፀጉርዎን ፍላጎት ይረዱ፣ ተስማሚ የእንክብካቤ እቅድ ያግኙ፣ እና የፀጉር እንክብካቤ ምርቶቻችንን ይመልከቱ።

<b>Welcome to Eva Organic!</b>
Understand your hair, discover your care routine, and explore our products.

👇 Choose an option below.`;

    await sendMessage(chatId, text, openAppButton(code));
  }

  else if (cmd === '/help') {
    await sendMessage(
      chatId,
      `🌿 <b>Eva Organic — እገዛ / Help</b>

🛍️ /shop — Browse our products
🌱 /plan — Explore hair-care plans
📦 /orders — View your orders
💬 /support — Contact customer support

<b>Eva Organic</b> helps you understand your hair and build a suitable care routine.

Use the buttons below to get started.`,
      {
        inline_keyboard: [
          [{ text: '🛍️ Open Eva Organic', web_app: { url: APP_URL } }],
          [{ text: '💬 Customer Support', url: 'https://t.me/tchewatasupport' }],
        ],
      }
    );
  }

  else if (cmd === '/shop') {
    await sendMessage(
      chatId,
      '🛍️ <b>Eva Organic Shop</b>\n\nExplore our hair-care products and discover your favourites.',
      {
        inline_keyboard: [
          [{ text: '🛍️ Open Product Catalogue', web_app: { url: `${APP_URL}/shop` } }],
        ],
      }
    );
  }

  else if (cmd === '/plan') {
    await sendMessage(
      chatId,
      '🌱 Explore your hair-care plan and discover a routine suited to your hair needs.',
      {
        inline_keyboard: [
          [{ text: 'Open Hair Care Plan', web_app: { url: `${APP_URL}/plan` } }],
        ],
      }
    );
  }

  else if (cmd === '/orders') {
    await sendMessage(
      chatId,
      '📦 <b>Your Orders</b>\n\nOpen Eva Organic to view your order history.',
      {
        inline_keyboard: [
          [{ text: 'View My Orders', web_app: { url: `${APP_URL}/orders` } }],
        ],
      }
    );
  }

  else if (cmd === '/support') {
    await sendMessage(
      chatId,
      '💬 <b>Eva Organic Customer Support</b>\n\nNeed help with a product or order? Contact our support team.',
      {
        inline_keyboard: [
          [{ text: 'Contact Support', url: 'https://t.me/tchewatasupport' }],
        ],
      }
    );
  }

  return Response.json({ ok: true });
}
