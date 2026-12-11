import { getUser } from '../../../lib/auth';
import { db } from '../../../lib/db';
export const dynamic = 'force-dynamic';

export async function POST(req) {
  const user = getUser(req);
  if (!user) return Response.json({ error: 'unauthorized' }, { status: 401 });
  const b = await req.json();
  const week = Number(b.week);
  if (!(week >= 1 && week <= 12)) return Response.json({ error: 'bad week' }, { status: 400 });
  const { data: plan } = await db.from('plans').select('id').eq('client_tg_id', user.id)
    .order('created_at', { ascending: false }).limit(1).maybeSingle();
  if (!plan) return Response.json({ error: 'no plan' }, { status: 404 });
  const row = {
    plan_id: plan.id, week,
    wash: !!b.wash, loc: !!b.loc, massage: !!b.massage, scalp_ok: !!b.scalp_ok,
    updated_at: new Date().toISOString(),
  };
  const { error } = await db.from('checkins').upsert(row);
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ ok: true });
}
