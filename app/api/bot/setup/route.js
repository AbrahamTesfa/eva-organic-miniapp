

import { tg } from '../../../../lib/telegram';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const { searchParams } = new URL(req.url);

  // Protect the setup endpoint
  if (
    !process.env.SETUP_KEY ||
    searchParams.get('key') !== process.env.SETUP_KEY
  ) {
    return new Response('Not found', { status: 404 });
  }

  if (!process.env.APP_URL || !process.env.WEBHOOK_SECRET) {
    return Response.json(
      { ok: false, message: 'Missing environment variables' },
      { status: 500 }
    );
  }

  const appUrl = process.env.APP_URL.replace(/\/+$/, '');

  const result = await tg('setWebhook', {
    url: `${appUrl}/api/bot`,
    secret_token: process.env.WEBHOOK_SECRET,
    allowed_updates: ['message'],
  });

  if (!result.ok) {
    return Response.json(
      { ok: false, message: result.description },
      { status: 502 }
    );
  }

  return Response.json({
    ok: true,
    message: 'Telegram webhook registered successfully',
  });
}
