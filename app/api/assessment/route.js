
import crypto from 'crypto';
import { getUser } from '../../../lib/auth';
import { db } from '../../../lib/db';

export const dynamic = 'force-dynamic';

const isStringArray = (value) =>
  Array.isArray(value) &&
  value.length <= 20 &&
  value.every(
    (item) => typeof item === 'string' && item.length <= 150
  );

const cleanText = (value, max = 500) =>
  typeof value === 'string' ? value.trim().slice(0, max) : null;

// Select educational priorities from the customer's actual answers.
// These are observations, not medical diagnoses.
function getPlanPriorities(assessment) {
  const concerns = assessment.concerns || [];
  const scalp = assessment.scalp_condition;
  const strand = assessment.strand_condition;

  const priorities = ['routine'];

  if (
    concerns.includes('dryness') ||
    concerns.includes('breakage') ||
    strand === 'rough' ||
    strand === 'weak' ||
    strand === 'stiff'
  ) {
    priorities.push('dry');
  }

  if (
    concerns.includes('scalp') ||
    concerns.includes('dandruff') ||
    scalp === 'itchy' ||
    scalp === 'flakes'
  ) {
    priorities.push('scalp');
  }

  if (
    concerns.includes('thinning') ||
    concerns.includes('edges')
  ) {
    priorities.push('thin');
  }

  return priorities;
}

// Create one free plan for each completed assessment.
async function ensureFreePlan(assessment, user) {
  const { data: existing, error: lookupError } = await db
    .from('plans')
    .select('id, code')
    .eq('assessment_id', assessment.id)
    .maybeSingle();

  if (lookupError) {
    throw new Error(lookupError.message);
  }

  if (existing) return existing;

  const plan = {
    code: crypto.randomBytes(6).toString('hex'),
    assessment_id: assessment.id,
    client_tg_id: user.id,
    advisor_tg_id: null,
    client_name: String(user.first_name || 'Eva Organic customer').slice(0, 80),
    problems: getPlanPriorities(assessment),
    method: 'LOC',
    wash_every_days: 7,
    note: 'ይህ ከፀጉር ግምገማዎ መልሶች የተዘጋጀ ነፃ የ12 ሳምንት መመሪያ ነው። ፍላጎትዎና የፀጉርዎ ሁኔታ ሲቀየር ያስተካክሉ።',
    plan_type: 'free',
  };

  const { data: created, error: createError } = await db
    .from('plans')
    .insert(plan)
    .select('id, code')
    .single();

  if (!createError) return created;

  // If another request created the same plan at the same time,
  // return that plan instead of creating a duplicate.
  const { data: saved, error: retryError } = await db
    .from('plans')
    .select('id, code')
    .eq('assessment_id', assessment.id)
    .maybeSingle();

  if (saved) return saved;

  throw new Error(
    retryError?.message || createError.message
  );
}

export async function GET(req) {
  const user = getUser(req);

  if (!user) {
    return Response.json(
      { error: 'unauthorized' },
      { status: 401 }
    );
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

    return Response.json(
      { error: 'Could not load assessment' },
      { status: 500 }
    );
  }

  return Response.json({ assessment });
}

export async function POST(req) {
  const user = getUser(req);

  if (!user) {
    return Response.json(
      { error: 'unauthorized' },
      { status: 401 }
    );
  }

  let body;

  try {
    body = await req.json();
  } catch {
    return Response.json(
      { error: 'Invalid request' },
      { status: 400 }
    );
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
    return Response.json(
      { error: 'Invalid assessment answers' },
      { status: 400 }
    );
  }

  if (
    status === 'completed' &&
    (
      !concerns.length ||
      !scalp_condition ||
      !strand_condition ||
      !breakage_observations.length ||
      !haircare_habits.length ||
      !hair_goals.length
    )
  ) {
    return Response.json(
      { error: 'Please complete all assessment sections' },
      { status: 400 }
    );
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
    submitted_at:
      status === 'completed'
        ? new Date().toISOString()
        : null,
  };

  let assessment;
  let saveError;

  if (id) {
    const result = await db
      .from('hair_assessments')
      .update(answers)
      .eq('id', id)
      .eq('telegram_user_id', user.id)
      .eq('status', 'draft')
      .select()
      .maybeSingle();

    assessment = result.data;
    saveError = result.error;

    // A completed assessment cannot be edited again,
    // but it can safely retry plan creation.
    if (!assessment && !saveError && status === 'completed') {
      const previous = await db
        .from('hair_assessments')
        .select('*')
        .eq('id', id)
        .eq('telegram_user_id', user.id)
        .eq('status', 'completed')
        .maybeSingle();

      assessment = previous.data;
      saveError = previous.error;
    }
  } else {
    const result = await db
      .from('hair_assessments')
      .insert({
        telegram_user_id: user.id,
        ...answers,
      })
      .select()
      .single();

    assessment = result.data;
    saveError = result.error;
  }

  if (saveError) {
    console.error('ASSESSMENT_SAVE_ERROR:', saveError.message);

    return Response.json(
      { error: 'Could not save assessment' },
      { status: 500 }
    );
  }

  if (!assessment) {
    return Response.json(
      { error: 'Draft not found or already submitted' },
      { status: 404 }
    );
  }

  let plan = null;

  if (assessment.status === 'completed') {
    try {
      plan = await ensureFreePlan(assessment, user);
    } catch (error) {
      console.error('FREE_PLAN_CREATE_ERROR:', error.message);

      return Response.json(
        {
          error: 'Assessment saved, but plan creation failed. Please retry.',
        },
        { status: 500 }
      );
    }
  }

  return Response.json({
    ok: true,
    assessment,
    planCreated: !!plan,
  });
}
