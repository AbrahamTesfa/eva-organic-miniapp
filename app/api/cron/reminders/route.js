import { db } from '../../../../lib/db';
import { tg, openAppButton } from '../../../../lib/telegram';
export const dynamic = 'force-dynamic';

export async function GET(req) {
  if (req.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response('forbidden', { status: 403 });
  }
  const since = new Date(Date.now() - 91 * 86400000).toISOString();
  const { data: plans } = await db.from('plans').select('*').not('client_tg_id', 'is', null).gte('created_at', since);
  let sent = 0;
  for (const p of plans || []) {
    const days = Math.floor((Date.now() - new Date(p.created_at).getTime()) / 86400000);
    let text = null;
    if ([28, 56, 84].includes(days)) text = `ፎቶ ይነሱ! የሳምንት ${days / 7} ንጽጽር ጊዜ ነው (በተመሳሳይ ብርሃን)።`;
    else if (days > 0 && days % p.wash_every_days === 0) text = 'ዛሬ የWash Day ነው። እቅድዎን ይክፈቱ።';
    if (text) { await tg('sendMessage', { chat_id: p.client_tg_id, text, reply_markup: openAppButton() }); sent++; }
  }
  return Response.json({ sent });
}
