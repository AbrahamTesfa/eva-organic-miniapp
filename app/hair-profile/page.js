'use client';

import { useEffect, useState } from 'react';

export default function HairProfilePage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadProfile() {
      try {
        const initData =
          window.Telegram?.WebApp?.initData || '';

        const response = await fetch('/api/profile', {
          headers: {
            'x-init-data': initData,
          },
          cache: 'no-store',
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || 'Could not load profile');
        }

        setProfile(result.profile);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  if (loading) {
    return <main><p>Preparing your hair profile...</p></main>;
  }

  if (error) {
    return (
      <main>
        <h1>Hair Profile</h1>
        <section className="card">
          <p>{error}</p>
        </section>
      </main>
    );
  }

  if (!profile) {
    return (
      <main>
        <header>
          <span className="eyebrow">EVA ORGANIC</span>
          <h1>Your Hair Journey</h1>
        </header>

        <section className="card">
          <h2>Start with your hair assessment</h2>
          <p>
            Complete your free assessment to build your
            personal hair profile.
          </p>
          <a className="primarylink" href="/assessment">
            Start Assessment →
          </a>
        </section>
      </main>
    );
  }

  return (
    <main>
      <header>
        <span className="eyebrow">EVA ORGANIC · YOUR JOURNEY</span>
        <h1>Your Hair Profile</h1>
        <p>A summary based on the information you shared.</p>
      </header>

      <section className="card welcome">
        <span className="eyebrow">YOUR PERSONAL PROFILE</span>
        <h2>Understand your hair. Care with confidence.</h2>
        <p>
          Your profile helps organize your observations
          and hair-care priorities.
        </p>
      </section>

      <section className="card">
        <h2>Your observations</h2>

        <p><strong>Hair concerns</strong></p>
        <p>{profile.main_concerns?.join(', ') || 'Not specified'}</p>

        <p><strong>Scalp observation</strong></p>
        <p>{profile.scalp_observation || 'Not specified'}</p>

        <p><strong>Strand observation</strong></p>
        <p>{profile.strand_observation || 'Not specified'}</p>

        <p><strong>Hair-care goals</strong></p>
        <p>{profile.hair_goals?.join(', ') || 'Not specified'}</p>
      </section>

      <h2>Your care priorities</h2>

      {profile.priorities?.length ? (
        profile.priorities.map((item) => (
          <section className="card" key={item.code}>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </section>
        ))
      ) : (
        <section className="card">
          <p>
            Your profile is ready. More care priorities
            can be added as you share more information.
          </p>
        </section>
      )}

      <section className="card">
        <h2>Your next step</h2>
        <p>
          Continue your hair-care journey with guidance
          and a routine that you can track over time.
        </p>
        <a className="primarylink" href="/plan">
          View My Hair Plan →
        </a>
      </section>

      <small>{profile.disclaimer}</small>
    </main>
  );
}
