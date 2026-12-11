import { getUser, isAdvisor, isOwner } from '../../../lib/auth';
import { db } from '../../../lib/db';
import { currentWeek } from '../../../lib/week';
export const dynamic = 'force-dynamic';

export async function GET(req) {
  const user = getUser(req);
  if (!user) return Response.json({ error: 'unauthorized' }, { status: 401 });

  // Claim a plan via ?code= (only if it has no owner yet)
  const code = new URL(req.url).searchParams.get('code');
  if (code) {
    await db.from('plans').update({ client_tg_id: user.id }).eq('code', code).is('client_tg_id', null);
  }
  const { data: plan } = await db
    .from('plans').select('*').eq('client_tg_id', user.id)
    .order('created_at', { ascending: false }).limit(1).maybeSingle();

  let checkins = [];
  if (plan) {
    const r = await db.from('checkins').select('*').eq('plan_id', plan.id);
    checkins = r.data || [];
  }
  return Response.json({
    user: { id: user.id, name: user.first_name },
    isAdvisor: isAdvisor(user),
    isOwner: isOwner(user),
    plan: plan ? { ...plan, advisor_tg_id: undefined } : null,
    week: plan ? currentWeek(plan.created_at) : null,
    checkins,
  });
}
