import crypto from 'crypto';
import { getUser, isAdvisor } from '../../../lib/auth';
import { db } from '../../../lib/db';
export const dynamic = 'force-dynamic';

export async function POST(req) {
  const user = getUser(req);
  if (!isAdvisor(user)) return Response.json({ error: 'forbidden' }, { status: 403 });
  const b = await req.json();
  const problems = (b.problems || []).filter((p) => ['dry', 'scalp', 'stress', 'thin'].includes(p));
  if (!b.client_name || !problems.length) return Response.json({ error: 'missing fields' }, { status: 400 });
  const code = crypto.randomBytes(6).toString('hex');
  const { error } = await db.from('plans').insert({
    code,
    advisor_tg_id: user.id,
    client_name: String(b.client_name).slice(0, 80),
    problems,
    method: b.method === 'LCO' ? 'LCO' : 'LOC',
    wash_every_days: [7, 10].includes(Number(b.wash_every_days)) ? Number(b.wash_every_days) : 7,
    note: b.note ? String(b.note).slice(0, 500) : null,
  });
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ code, link: `https://t.me/${process.env.NEXT_PUBLIC_BOT_USERNAME}?start=${code}` });
}

export async function GET(req) {
  const user = getUser(req);
  if (!isAdvisor(user)) return Response.json({ error: 'forbidden' }, { status: 403 });
  const { data } = await db.from('plans').select('code,client_name,problems,client_tg_id,created_at')
    .eq('advisor_tg_id', user.id).order('created_at', { ascending: false }).limit(50);
  return Response.json({ plans: data || [] });
}
