
import { getUser } from '../../../lib/auth';
import { db } from '../../../lib/db';

export const dynamic = 'force-dynamic';

function buildProfile(assessment) {
  const concerns = assessment.concerns || [];
  const goals = assessment.hair_goals || [];
  const observations = assessment.breakage_observations || [];

  const priorities = [];

  if (concerns.includes('breakage')) {
    priorities.push({
      code: 'breakage',
      title: 'Breakage care',
      description:
        'Focus on gentle handling, reducing unnecessary tension and protecting fragile hair.',
    });
  }

  if (
    goals.includes('moisture') ||
    assessment.strand_condition === 'rough'
  ) {
    priorities.push({
      code: 'moisture',
      title: 'Moisture care',
      description:
        'Build a consistent conditioning routine and observe how your hair responds.',
    });
  }

  if (assessment.scalp_condition === 'dry') {
    priorities.push({
      code: 'scalp_comfort',
      title: 'Scalp comfort',
      description:
        'Pay attention to scalp comfort and avoid products that cause irritation.',
    });
  }

  return {
    title: 'Your Personal Hair Profile',
    main_concerns: concerns,
    scalp_observation: assessment.scalp_condition,
    strand_observation: assessment.strand_condition,
    hair_goals: goals,
    breakage_observations: observations,
    priorities,
    notes: assessment.additional_notes || '',
    disclaimer:
      'This profile is educational and is not a medical diagnosis.',
    assessment_date: assessment.submitted_at,
  };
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
    .eq('status', 'completed')
    .order('submitted_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error('PROFILE_LOAD_ERROR:', error.message);

    return Response.json(
      { error: 'Could not load hair profile' },
      { status: 500 }
    );
  }

  if (!assessment) {
    return Response.json({
      profile: null,
      message: 'Complete your hair assessment first.',
    });
  }

  return Response.json({
    profile: buildProfile(assessment),
  });
}

