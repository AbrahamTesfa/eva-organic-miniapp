
import { getUser } from '../../../lib/auth';
import { db } from '../../../lib/db';

export const dynamic = 'force-dynamic';

const isStringArray = (value) =>
  Array.isArray(value) &&
  value.length <= 20 &&
  value.every((item) =>
    typeof item === 'string' && item.length <= 150
  );

const cleanText = (value, max = 500) =>
  typeof value === 'string' ? value.trim().slice(0, max) : null;

export async function GET(req) {
  const user = getUser(req);

  if (!user) {
    return Response.json({ error: 'unauthorized' }, { status: 401 });
  }

  const { data: assessment, error } = await db
    .from('hair_assessments')
    .select('*')
    .eq('telegram_user_id', user.id)
    .eq('status', 'draft')
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error('ASSESSMENT_LOAD_ERROR:', error.message);
    return Response.json({ error: 'Could not load assessment' }, { status: 500 });
  }

  return Response.json({ assessment });
}

export async function POST(req) {
  const user = getUser(req);

  if (!user) {
    return Response.json({ error: 'unauthorized' }, { status: 401 });
  }

  let body;

  try {
    body = await req.json();
  } catch {
    return Response.json({ error: 'Invalid request' }, { status: 400 });
  }

  const {
    id,
    concerns = [],
    scalp_condition,
    strand_condition,
    breakage_observations = [],
    haircare_habits = [],
    hair_goals = [],
    additional_notes,
    status = 'draft',
  } = body;

  if (
    !isStringArray(concerns) ||
    !isStringArray(breakage_observations) ||
    !isStringArray(haircare_habits) ||
    !isStringArray(hair_goals) ||
    !['draft', 'completed'].includes(status)
  ) {
    return Response.json({ error: 'Invalid assessment answers' }, { status: 400 });
  }

  if (status === 'completed' &&
      (!concerns.length || !scalp_condition ||
       !strand_condition || !breakage_observations.length ||
       !haircare_habits.length || !hair_goals.length)) {
    return Response.json({ error: 'Please complete all assessment sections' }, { status: 400 });
  }

  const answers = {
    concerns,
    scalp_condition: cleanText(scalp_condition, 100),
    strand_condition: cleanText(strand_condition, 100),
    breakage_observations,
    haircare_habits,
    hair_goals,
    additional_notes: cleanText(additional_notes),
    status,
    updated_at: new Date().toISOString(),
    submitted_at: status === 'completed' ? new Date().toISOString() : null,
  };

  let result;

  if (id) {
    result = await db
      .from('hair_assessments')
      .update(answers)
      .eq('id', id)
      .eq('telegram_user_id', user.id)
      .eq('status', 'draft')
      .select()
      .maybeSingle();
  } else {
    result = await db
      .from('hair_assessments')
      .insert({
        telegram_user_id: user.id,
        ...answers,
      })
      .select()
      .single();
  }

  if (result.error) {
    console.error('ASSESSMENT_SAVE_ERROR:', result.error.message);
    return Response.json({ error: 'Could not save assessment' }, { status: 500 });
  }

  if (!result.data) {
    return Response.json({ error: 'Draft not found or already submitted' }, { status: 404 });
  }

  return Response.json({
    ok: true,
    assessment: result.data,
  });
}
