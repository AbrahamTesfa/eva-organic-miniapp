'use client';
import { useEffect, useState } from 'react';

const headers = () => ({ 'x-init-data': window.Telegram?.WebApp?.initData || '' });

export default function Home() {
  const [profile, setProfile] = useState(null);
  const [products, setProducts] = useState([]);
  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    tg?.ready();
    tg?.expand();
    fetch('/api/me', { headers: headers() }).then((r) => r.json()).then(setProfile).catch(() => setProfile({ error: true }));
    fetch('/api/products', { headers: headers() }).then((r) => r.json()).then((d) => setProducts(d.products || [])).catch(() => {});
  }, []);

  if (!profile) return <main><p>በመጫን ላይ…</p></main>;
  if (profile.error || profile.unauthorized) return <main><div className="card">ይህን መተግበሪያ በTelegram ውስጥ ይክፈቱ።</div></main>;

  return (
    <main>
      <header className="homehero">
        <p className="eyebrow">WELCOME TO</p>
        <h1>Eva Organic</h1>
        <p>Natural hair care, guided with care.</p>
      </header>
      <section className="welcome card">
        <span className="eyebrow">YOUR HAIR-CARE SPACE</span>
        <h2>ሰላም{profile.user?.name ? `, ${profile.user.name}` : ''}!</h2>
        <p>የፀጉር እንክብካቤዎን በአንድ አካባቢ ይከታተሉ።</p>
        <a className="primarylink" href="/plan">View my hair plan <span>→</span></a>
      </section>
      
      <section className="card assessmenthome">
        <span className="eyebrow">YOUR HAIR JOURNEY STARTS HERE</span>
        <h2>Discover Your Hair Profile</h2>
        <p>
          Understand your hair concerns, scalp condition and current
          hair-care habits. Get started with your free hair assessment.
        </p>
        <div className="assessmenttags">
          <span>6 sections</span>
          <span>Multiple selections</span>
          <span>Free</span>
        </div>
        <a className="primarylink" href="/assessment">
          Start Free Hair Assessment <span>→</span>
        </a>
      </section>
      <section className="card assessmenthome">
  <span className="eyebrow">YOUR PERSONALIZED JOURNEY</span>
  <h2>My Hair Profile</h2>
  <p>
    Explore your hair observations, care priorities
    and personalized guidance.
  </p>
  <a className="primarylink" href="/hair-profile">
    View My Hair Profile <span>→</span>
  </a>
</section>
      <div className="sectionheading">
        <div><span className="eyebrow">YOUR ROUTINE</span><h2>My hair-care plan</h2></div>
        <a href="/plan">View all</a>
      </div>
      {profile.plan ? (
        <div className="card planpreview">
          <div><b>{profile.plan.client_name || 'Your personal plan'}</b><span className="weekpill">Week {profile.week} / 12</span></div>
          <p>Your personalized routine is ready. Continue your weekly checklist and track your progress.</p>
          <a href="/plan">Continue plan →</a>
        </div>
      ) : (
        <div className="card"><b>Your personal plan</b><p className="muted">Your hair-care plan will appear here when your advisor shares it with you.</p></div>
      )}

      <div className="sectionheading">
        <div><span className="eyebrow">SHOP THE COLLECTION</span><h2>Featured products</h2></div>
        <a href="/shop">See all</a>
      </div>
      {products.length ? (
        <section className="products">
          {products.slice(0, 4).map((p) => (
            <article className="product" key={p.id}>
              {p.image_url ? <img src={p.image_url} alt={p.name} /> : <div className="productplaceholder">Eva Organic</div>}
              <small>{p.category}</small><h3>{p.name}</h3><b>{Number(p.price_etb).toLocaleString()} ETB</b>
              <a className="productlink" href="/shop">View product →</a>
            </article>
          ))}
        </section>
      ) : <div className="card"><p className="muted">New products will appear here soon.</p><a href="/shop">Visit the shop →</a></div>}
      <div className="quicklinks">
        <a href="/orders"><span>▣</span><b>My orders</b><small>Track your purchases</small></a>
        <a href="/profile"><span>○</span><b>My profile</b><small>Account and support</small></a>
      </div>
      {(profile.isOwner || profile.isAdvisor) && <div className="card stafflinks"><b>Workspace</b>{profile.isOwner && <a href="/admin">Shop administration →</a>}{profile.isAdvisor && <a href="/advisor">Advisor dashboard →</a>}</div>}
    </main>
  );
}
