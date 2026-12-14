
'use client';

import { useEffect, useState } from 'react';

const emptyAnswers = {
  concerns: [],
  scalp_condition: '',
  strand_condition: '',
  breakage_observations: [],
  haircare_habits: [],
  hair_goals: [],
  additional_notes: '',
};

const sections = [
  {
    title: '01. Main hair concerns',
    description: 'Select every concern you currently experience.',
    key: 'concerns',
    multi: true,
    options: [
      ['dryness', 'Dryness / lack of moisture'],
      ['breakage', 'Hair breakage'],
      ['shedding', 'Excessive shedding'],
      ['thinning', 'Thinning hair'],
      ['edges', 'Edge or hairline concerns'],
      ['scalp', 'Scalp discomfort'],
      ['dandruff', 'Visible flakes'],
      ['tangling', 'Frequent tangling / knots'],
      ['growth', 'Length retention concerns'],
      ['other', 'Other hair concerns'],
    ],
  },
  {
    title: '02. Scalp condition',
    description: 'How does your scalp usually feel?',
    key: 'scalp_condition',
    multi: false,
    options: [
      ['comfortable', 'Comfortable / balanced'],
      ['dry', 'Dry or tight'],
      ['oily', 'Oily'],
      ['itchy', 'Itchy'],
      ['flakes', 'Flaky'],
      ['sensitive', 'Sensitive'],
      ['unsure', 'Not sure'],
    ],
  },
  {
    title: '03. Hair strand condition',
    description: 'How would you describe your hair when you touch it?',
    key: 'strand_condition',
    multi: false,
    options: [
      ['soft', 'Soft and flexible'],
      ['rough', 'Dry or rough'],
      ['weak', 'Feels weak or fragile'],
      ['stiff', 'Stiff or difficult to manage'],
      ['mixed', 'Different conditions in different areas'],
      ['unsure', 'Not sure'],
    ],
  },
  {
    title: '04. Breakage and ends',
    description: 'What have you noticed? Select all that apply.',
    key: 'breakage_observations',
    multi: true,
    options: [
      ['ends', 'Breakage around the ends'],
      ['middle', 'Breakage along the hair strands'],
      ['short', 'Many short broken strands'],
      ['split', 'Split ends'],
      ['knots', 'Single-strand knots'],
      ['none', 'Little or no noticeable breakage'],
      ['unsure', 'Not sure'],
    ],
  },
  {
    title: '05. Current hair-care habits',
    description: 'Which habits are part of your current routine?',
    key: 'haircare_habits',
    multi: true,
    options: [
      ['shampoo', 'Regular shampoo washing'],
      ['conditioner', 'Using conditioner'],
      ['deep', 'Deep conditioning'],
      ['oils', 'Using oils or hair butters'],
      ['protective', 'Protective styling'],
      ['heat', 'Using heat styling tools'],
      ['chemical', 'Chemical treatments or relaxers'],
      ['detangle', 'Regular detangling'],
      ['inconsistent', 'No consistent routine yet'],
    ],
  },
  {
    title: '06. Hair-care goals',
    description: 'What would you most like to achieve?',
    key: 'hair_goals',
    multi: true,
    options: [
      ['moisture', 'Improve moisture retention'],
      ['strength', 'Reduce breakage'],
      ['length', 'Retain hair length'],
      ['scalp', 'Improve scalp comfort'],
      ['routine', 'Build a consistent routine'],
      ['manageability', 'Improve manageability'],
      ['definition', 'Improve curl definition'],
      ['knowledge', 'Understand my hair better'],
    ],
  },
];

const tgData = () =>
  typeof window !== 'undefined'
    ? window.Telegram?.WebApp?.initData || ''
    : '';

export default function Assessment() {
  const [answers, setAnswers] = useState(emptyAnswers);
  const [assessmentId, setAssessmentId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState('');
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const w = window.Telegram?.WebApp;
    w?.ready();
    w?.expand();

    async function loadDraft() {
      try {
        const response = await fetch('/api/assessment', {
          headers: { 'x-init-data': tgData() },
        });

        if (!response.ok) throw new Error('Could not load assessment');

        const data = await response.json();

        if (data.assessment) {
          const a = data.assessment;
          setAssessmentId(a.id);
          setAnswers({
            ...emptyAnswers,
            concerns: a.concerns || [],
            scalp_condition: a.scalp_condition || '',
            strand_condition: a.strand_condition || '',
            breakage_observations: a.breakage_observations || [],
            haircare_habits: a.haircare_habits || [],
            hair_goals: a.hair_goals || [],
            additional_notes: a.additional_notes || '',
          });
        }
      } catch (error) {
        console.error(error);
        setLoadError(true);
      } finally {
        setLoading(false);
      }
    }

    loadDraft();
  }, []);

  async function saveAnswers(currentAnswers, status = 'draft') {
    const response = await fetch('/api/assessment', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-init-data': tgData(),
      },
      body: JSON.stringify({
        id: assessmentId,
        ...currentAnswers,
        status,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Could not save assessment');
    }

    if (data.assessment?.id) {
      setAssessmentId(data.assessment.id);
    }

    return data;
  }

  useEffect(() => {
    if (loading || loadError || submitting) return;

    const timer = setTimeout(async () => {
      try {
        setSaving(true);
        await saveAnswers(answers);
        setNotice('Your answers are saved.');
      } catch (error) {
        setNotice(error.message);
      } finally {
        setSaving(false);
      }
    }, 900);

    return () => clearTimeout(timer);
  }, [answers, loading, loadError, submitting]);

  function updateSingle(key, value) {
    setAnswers((previous) => ({
      ...previous,
      [key]: previous[key] === value ? '' : value,
    }));
  }

  function updateMultiple(key, value) {
    setAnswers((previous) => {
      const current = previous[key] || [];
      const next = current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current.filter((item) => item !== 'none'), value];

      return { ...previous, [key]: next };
    });
  }

  const completedSections = sections.filter((section) => {
    const value = answers[section.key];
    return Array.isArray(value) ? value.length > 0 : !!value;
  }).length;

  const progress = Math.round((completedSections / 6) * 100);

  async function submitAssessment() {
    const missing = sections.filter((section) => {
      const value = answers[section.key];
      return Array.isArray(value) ? value.length === 0 : !value;
    });

    if (missing.length) {
      setNotice('Please complete all six sections before submitting.');
      document.getElementById(missing[0].key)?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
      return;
    }

    try {
      setSubmitting(true);
      setSaving(true);
      await saveAnswers(answers, 'completed');
      setNotice('Your assessment has been submitted successfully.');
    } catch (error) {
      setNotice(error.message);
      setSubmitting(false);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <main><div className="card">በመጫን ላይ…</div></main>;
  }

  if (loadError) {
    return (
      <main>
        <div className="card">
          Could not load your assessment. Please open Eva Organic inside Telegram and try again.
        </div>
      </main>
    );
  }

  if (notice === 'Your assessment has been submitted successfully.') {
    return (
      <main>
        <header>
          <span className="eyebrow">EVA ORGANIC · FREE CONSULTATION</span>
          <h1>Assessment completed</h1>
          <p>Thank you for sharing your hair-care information.</p>
        </header>
        <div className="card success">
          <div className="successicon">✓</div>
          <h2>Your assessment is submitted.</h2>
          <p>
            Your answers have been saved. They can be used to prepare
            your personalized hair-care guidance.
          </p>
          <a className="primarylink" href="/">Return to Home →</a>
        </div>
      </main>
    );
  }

  return (
    <main className="assessment">
      <header>
        <span className="eyebrow">EVA ORGANIC · YOUR HAIR JOURNEY</span>
        <h1>Discover Your Hair Profile</h1>
        <p>
          A thoughtful assessment to help us understand your hair,
          scalp, current habits and goals.
        </p>
      </header>

      <div className="card progresscard">
        <div className="progresshead">
          <strong>Your assessment progress</strong>
          <span>{completedSections}/6 sections</span>
        </div>
        <div className="progresstrack">
          <div style={{ width: `${progress}%` }} />
        </div>
        <small>{progress}% completed</small>
      </div>

      <div className="card intro">
        <span className="eyebrow">BEFORE YOU BEGIN</span>
        <h2>Let's understand your hair.</h2>
        <p>
          Answer based on your usual experience. There are no right
          or wrong answers. You can save your progress and return later.
        </p>
      </div>

      {sections.map((section) => (
        <section className="assessmentsection" key={section.key} id={section.key}>
          <div className="sectionheading">
            <div>
              <h2>{section.title}</h2>
              <p>{section.description}</p>
            </div>
            <span className="sectioncheck">
              {Array.isArray(answers[section.key])
                ? answers[section.key].length > 0 ? '✓' : '○'
                : answers[section.key] ? '✓' : '○'}
            </span>
          </div>

          <div className="optionlist">
            {section.options.map(([value, label]) => {
              const selected = section.multi
                ? answers[section.key].includes(value)
                : answers[section.key] === value;

              return (
                <button
                  type="button"
                  key={value}
                  className={`option ${selected ? 'selected' : ''}`}
                  aria-pressed={selected}
                  onClick={() =>
                    section.multi
                      ? updateMultiple(section.key, value)
                      : updateSingle(section.key, value)
                  }
                >
                  <span className="optionmark">
                    {selected ? '✓' : section.multi ? '+' : '○'}
                  </span>
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
          {section.multi && (
            <small className="hint">You can select more than one answer.</small>
          )}
        </section>
      ))}

      <section className="assessmentsection">
        <div className="sectionheading">
          <div>
            <h2>Additional notes</h2>
            <p>Anything else you would like us to know? (Optional)</p>
          </div>
        </div>
        <textarea
          className="notes"
          rows={4}
          maxLength={500}
          placeholder="Share any additional details about your hair-care journey..."
          value={answers.additional_notes}
          onChange={(event) =>
            setAnswers((previous) => ({
              ...previous,
              additional_notes: event.target.value,
            }))
          }
        />
        <small>{answers.additional_notes.length}/500 characters</small>
      </section>

      <div className="card submitcard">
        <strong>Your answers</strong>
        <p>
          Please review your selections before submitting.
          Once submitted, this assessment becomes your completed record.
        </p>

        {notice && (
          <p className="notice" role="status">{notice}</p>
        )}

        <small className="savestatus">
          {saving ? 'Saving your answers…' : '✓ Draft saving is automatic'}
        </small>

        <button
          type="button"
          className="submitbutton"
          disabled={saving || submitting}
          onClick={submitAssessment}
        >
          {submitting ? 'Submitting…' : 'Complete my assessment →'}
        </button>

        <a href="/" className="backlink">Return to Home</a>
      </div>

      <p className="disclaimer">
        This assessment is for hair-care education and routine guidance.
        It does not diagnose medical or scalp conditions.
      </p>

      <style jsx>{`
        .assessment header { padding-top: 20px; }
        .progresscard { padding: 16px; }
        .progresshead { display:flex; justify-content:space-between; gap:8px; font-size:12px; }
        .progresshead span { color:var(--green); font-weight:700; }
        .progresstrack { height:7px; background:#e9ece7; border-radius:20px; overflow:hidden; margin:12px 0 7px; }
        .progresstrack div { height:100%; background:var(--green); border-radius:20px; transition:width .25s; }
        .intro { background:linear-gradient(135deg,#edf3eb,#fff); padding:18px; }
        .intro h2 { margin:6px 0; }
        .assessmentsection { margin:24px 0; scroll-margin-top:20px; }
        .sectionheading { display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:11px; }
        .sectionheading h2 { margin:0; }
        .sectionheading p { color:var(--muted); font-size:12px; margin:4px 0 0; }
        .sectioncheck { display:grid; place-items:center; flex-shrink:0; width:28px; height:28px; border-radius:50%; background:#e8eee7; color:var(--green); font-weight:700; }
        .optionlist { display:grid; grid-template-columns:1fr; gap:8px; }
        .option { display:flex; align-items:center; gap:11px; width:100%; margin:0; padding:12px; border:1px solid #e3e7df; border-radius:12px; background:#fff; color:var(--ink); text-align:left; font-weight:400; font-size:13px; }
        .option.selected { border:1.5px solid var(--green); background:#edf3eb; color:var(--deep); font-weight:700; }
        .optionmark { display:grid; place-items:center; width:22px; height:22px; flex-shrink:0; border:1px solid #cbd5ca; border-radius:7px; color:var(--green); font-size:13px; }
        .option.selected .optionmark { background:var(--green); color:white; border-color:var(--green); }
        .hint { margin-top:8px; }
        .notes { width:100%; padding:13px; border:1px solid #d8ded5; border-radius:12px; background:#fff; color:var(--ink); font:inherit; resize:vertical; }
        .submitcard { margin-top:28px; padding:18px; }
        .notice { padding:10px; border-radius:9px; background:#edf3eb; color:var(--green); font-weight:700; }
        .savestatus { margin:12px 0; }
        .submitbutton { margin-top:10px; padding:14px; }
        .backlink { display:block; text-align:center; margin-top:14px; color:var(--green); font-weight:700; text-decoration:none; }
        .disclaimer { color:var(--muted); font-size:11px; text-align:center; padding:10px 8px; }
        .success { text-align:center; padding:24px; }
        .successicon { display:grid; place-items:center; width:52px; height:52px; margin:auto; border-radius:50%; background:#e8eee7; color:var(--green); font-size:26px; font-weight:700; }
        .success .primarylink { justify-content:center; }
      `}</style>
    </main>
  );
}
