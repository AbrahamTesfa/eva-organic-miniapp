import { tg, openAppButton } from '../../../lib/telegram';
export const dynamic = 'force-dynamic';

export async function POST(req) {
  if (req.headers.get('x-telegram-bot-api-secret-token') !== process.env.WEBHOOK_SECRET) {
    return new Response('forbidden', { status: 403 });
  }
  const update = await req.json();
  const msg = update.message;
  if (msg?.text?.startsWith('/start')) {
    const code = msg.text.split(' ')[1]; // /start <code> from the advisor's link
    await tg('sendMessage', {
      chat_id: msg.chat.id,
      text: code
        ? 'እንኳን ደህና መጡ! የእርስዎ የፀጉር እንክብካቤ እቅድ ተዘጋጅቷል።'
        : 'እንኳን ወደ Eva Organic በደህና መጡ።',
      reply_markup: openAppButton(code),
    });
  }
  return Response.json({ ok: true });
}
