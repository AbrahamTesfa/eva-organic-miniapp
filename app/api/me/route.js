
import { getUser, isAdvisor, isOwner } from '../../../lib/auth';
import { db } from '../../../lib/db';
import { currentWeek } from '../../../lib/week';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const user = getUser(req);

  if (!user) {
    return Response.json(
      { error: 'unauthorized' },
      { status: 401 }
    );
  }

  const code = new URL(req.url).searchParams.get('code');

  // Claim an unassigned plan if a code is provided
  if (code) {
    const { error: claimError } = await db
      .from('plans')
      .update({ client_tg_id: user.id })
      .eq('code', code)
      .is('client_tg_id', null);

    if (claimError) {
      console.error('PLAN_CLAIM_ERROR:', claimError);
      return Response.json(
        { error: 'plan_claim_failed' },
        { status: 500 }
      );
    }
  }

  // Count plans belonging to this Telegram account
  const { count: planCount, error: countError } = await db
    .from('plans')
    .select('id', { count: 'exact', head: true })
    .eq('client_tg_id', user.id);

  if (countError) {
    console.error('PLAN_COUNT_ERROR:', countError);
    return Response.json(
      { error: 'plan_count_failed' },
      { status: 500 }
    );
  }

  // Retrieve the latest matching plan
  const { data: plans, error: planError } = await db
  .from('plans')
  .select(`
    id,
    code,
    client_tg_id,
    advisor_tg_id,
    client_name,
    problems,
    method,
    wash_every_days,
    note,
    plan_type,
    assessment_id,
    created_at
  `)
  .eq('client_tg_id', user.id)
  .order('created_at', { ascending: false })
  .limit(5);

  if (planError) {
    console.error('PLAN_LOOKUP_ERROR:', planError);
    return Response.json(
      { error: 'plan_lookup_failed' },
      { status: 500 }
    );
  }

  const plan = plans?.[0] || null;

  console.log('PLAN DEBUG:', {
    planCount,
    retrievedRows: plans?.length ?? 0,
    planFound: !!plan,
  });

  // Retrieve check-ins for the selected plan
  let checkins = [];

  if (plan) {
    const { data, error } = await db
      .from('checkins')
      .select('*')
      .eq('plan_id', plan.id);

    if (error) {
      console.error('CHECKIN_LOOKUP_ERROR:', error);
      return Response.json(
        { error: 'checkin_lookup_failed' },
        { status: 500 }
      );
    }

    checkins = data || [];
  }

  // Verify customer record
  const { count: customerCount, error: customerError } = await db
    .from('customers')
    .select('telegram_user_id', { count: 'exact', head: true })
    .eq('telegram_user_id', user.id);

  if (customerError) {
    console.error('CUSTOMER_LOOKUP_ERROR:', customerError);
    return Response.json(
      { error: 'customer_lookup_failed' },
      { status: 500 }
    );
  }

  return Response.json({
    user: {
      name: user.first_name,
    },
    isAdvisor: isAdvisor(user),
    isOwner: isOwner(user),
    plan: plan
      ? { ...plan, advisor_tg_id: undefined }
      : null,
    week: plan ? currentWeek(plan.created_at) : null,
    checkins,
    diagnostic: {
      authentication: 'success',
      customerMatch: (customerCount || 0) > 0,
      planCount: planCount ?? 0,
      retrievedRows: plans?.length ?? 0,
      planFound: !!plan,
    },
  });
}
