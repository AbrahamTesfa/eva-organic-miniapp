
'use client';

import { useEffect, useState } from 'react';

const headers = () => ({
  'x-init-data':
    typeof window !== 'undefined'
      ? window.Telegram?.WebApp?.initData || ''
      : '',
});

export default function Home() {
  const [profile, setProfile] = useState(null);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    tg?.ready();
    tg?.expand();

    fetch('/api/me', { headers: headers() })
      .then((r) => r.json())
      .then(setProfile)
      .catch(() => setProfile({ error: true }));

    fetch('/api/products', { headers: headers() })
      .then((r) => r.json())
      .then((d) => setProducts(d.products || []))
      .catch(() => {});
  }, []);

  if (!profile) {
    return (
      <main className="eva-home-loading">
        <div className="eva-loading-leaf">✿</div>
        <p>በመጫን ላይ…</p>
      </main>
    );
  }

  if (profile.error || profile.unauthorized) {
    return (
      <main className="eva-home">
        <div className="eva-card">
          ይህን መተግበሪያ በTelegram ውስጥ ይክፈቱ።
        </div>
      </main>
    );
  }

  const name = profile.user?.name || '';
  const hasPlan = !!profile.plan;

  const week = hasPlan
    ? Math.min(12, Math.max(0, Number(profile.week) || 0))
    : 0;

  const progress = Math.round((week / 12) * 100);

  const shortcuts = [
    {
      icon: '▦',
      title: 'My Hair Plan',
      description: 'Your personal routine',
      href: '/plan',
      color: 'green',
    },
    {
      icon: '◉',
      title: 'Hair Profile',
      description: 'Your hair priorities',
      href: '/hair-profile',
      color: 'gold',
    },
    {
      icon: '▥',
      title: 'My Progress',
      description: 'Your weekly journey',
      href: '/plan',
      color: 'green',
    },
    {
      icon: '♧',
      title: 'Products',
      description: 'Explore our collection',
      href: '/shop',
      color: 'gold',
    },
  ];

  return (
    <main className="eva-home">

      {/* BRAND HEADER */}
 
<div className="eva-topbar">
  <a href="/" className="eva-brand">
    <img
      src="/eva-organic-logo.jpg"
      alt="Eva Organic"
      className="eva-brand-logo"
    />

    <span className="eva-brand-copy">
      <b>Eva Organic</b>
      <small>Nature's Touch for Hair &amp; Skin</small>
    </span>
  </a>

  <a
    href="/profile"
    className="eva-account"
    aria-label="My account"
  >
    <svg
      width="23"
      height="23"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </svg>
  </a>
</div>
 {/*HOME SECTION */}
      <section className="eva-welcome">
        <div className="eva-welcome-copy">
          <span className="eva-eyebrow">YOUR HAIR-CARE SPACE</span>

          <h1>
            Hello{name ? `, ${name}` : ''}!
          </h1>

          <p>
            Your hair journey starts with care,
            consistency and confidence.
          </p>

          <span className="eva-heart">♥</span>
        </div>

        <div className="eva-welcome-decoration">
          <span>✿</span>
          <small>Natural care</small>
        </div>
      </section>

      {/* JOURNEY PROGRESS */}
      <section className="eva-progress-card">
        <div className="eva-progress-top">
          <div>
            <span className="eva-progress-label">
              YOUR 12-WEEK JOURNEY
            </span>

            <h2>
              {hasPlan ? `Week ${week} / 12` : 'Your journey awaits'}
            </h2>
          </div>

          <span className="eva-progress-leaf">❧</span>
        </div>

        <div className="eva-progress-track">
          <div
            className="eva-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="eva-progress-bottom">
          <span>
            {hasPlan
              ? 'Keep building your routine!'
              : 'Start with your free hair assessment.'}
          </span>

          <b>{progress}%</b>
        </div>
      </section>

      {/* QUICK ACCESS */}
      <section className="eva-section">
        <div className="eva-section-heading">
          <div>
            <span className="eva-eyebrow">YOUR PERSONAL SPACE</span>
            <h2>Quick Access</h2>
          </div>
        </div>

        <div className="eva-shortcuts">
          {shortcuts.map((item) => (
            <a
              href={item.href}
              className={`eva-shortcut ${item.color}`}
              key={item.title}
            >
              <span className="eva-shortcut-icon">{item.icon}</span>

              <span className="eva-shortcut-text">
                <b>{item.title}</b>
                <small>{item.description}</small>
              </span>

              <span className="eva-arrow">→</span>
            </a>
          ))}
        </div>
      </section>

      {/* ASSESSMENT */}
      <section className="eva-assessment">
        <div>
          <span className="eva-eyebrow">KNOW YOUR HAIR</span>

          <h2>
            {hasPlan
              ? 'Update your hair observations'
              : 'Discover Your Hair Profile'}
          </h2>

          <p>
            Understand your hair concerns, scalp condition
            and care habits.
          </p>

          <a href="/assessment" className="eva-text-link">
            {hasPlan ? 'Update Assessment' : 'Start Free Assessment'}
            <span>→</span>
          </a>
        </div>

        <div className="eva-assessment-icon">✿</div>
      </section>

      {/* PLAN PREVIEW */}
      <section className="eva-section">
        <div className="eva-section-heading">
          <div>
            <span className="eva-eyebrow">YOUR ROUTINE</span>
            <h2>My Hair Plan</h2>
          </div>

          <a href="/plan" className="eva-see-all">View all →</a>
        </div>

        {hasPlan ? (
          <a href="/plan" className="eva-plan-preview">
            <div className="eva-plan-icon">✿</div>

            <div className="eva-plan-content">
              <b>
                {profile.plan.client_name || 'Your personal plan'}
              </b>

              <p>
                Your personalized routine is ready.
                Continue your weekly checklist.
              </p>

              <span>Continue plan →</span>
            </div>

            <span className="eva-week-pill">
              Week {week}/12
            </span>
          </a>
        ) : (
          <div className="eva-empty-plan">
            <b>Your personal plan</b>
            <p>
              Complete your hair assessment to begin your
              personalized hair-care journey.
            </p>
            <a href="/assessment">Get started →</a>
          </div>
        )}
      </section>

      {/* HAIR CARE TIP */}
      <section className="eva-tip">
        <div className="eva-tip-icon">✦</div>

        <div>
          <span className="eva-eyebrow">A LITTLE REMINDER</span>
          <h3>Healthy routines take consistency.</h3>
          <p>
            Be gentle with your hair and give your routine
            time to become a habit.
          </p>
        </div>

        <span className="eva-tip-leaf">❧</span>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="eva-section">
        <div className="eva-section-heading">
          <div>
            <span className="eva-eyebrow">SHOP THE COLLECTION</span>
            <h2>Featured Products</h2>
          </div>

          <a href="/shop" className="eva-see-all">See all →</a>
        </div>

        {products.length ? (
          <div className="eva-products">
            {products.slice(0, 4).map((p) => (
              <article className="eva-product" key={p.id}>
                {p.image_url ? (
                  <img src={p.image_url} alt={p.name} />
                ) : (
                  <div className="eva-product-placeholder">
                    ❧
                    <small>Eva Organic</small>
                  </div>
                )}

                <div className="eva-product-info">
                  <small>{p.category}</small>
                  <h3>{p.name}</h3>
                  <b>
                    {Number(p.price_etb).toLocaleString()} ETB
                  </b>
                  <a href="/shop">View product →</a>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <a href="/shop" className="eva-empty-shop">
            <span>❧</span>
            <div>
              <b>Explore Eva Organic</b>
              <p>Discover our hair-care collection.</p>
            </div>
            <span>→</span>
          </a>
        )}
      </section>

      {/* ACCOUNT LINKS */}
      <section className="eva-account-links">
        <a href="/orders">
          <span>▣</span>
          <div>
            <b>My Orders</b>
            <small>Track your purchases</small>
          </div>
          <span>→</span>
        </a>

        <a href="/profile">
          <span>◉</span>
          <div>
            <b>My Account</b>
            <small>Account and support</small>
          </div>
          <span>→</span>
        </a>
      </section>

      {/* STAFF WORKSPACE */}
      {(profile.isOwner || profile.isAdvisor) && (
        <section className="eva-staff">
          <b>Workspace</b>

          {profile.isOwner && (
            <a href="/admin">Shop administration →</a>
          )}

          {profile.isAdvisor && (
            <a href="/advisor">Advisor dashboard →</a>
          )}
        </section>
      )}

      {/* BOTTOM NAVIGATION */}
      <nav className="eva-bottom-nav">
        <a href="/" className="active">
          <span>⌂</span>
          <small>Home</small>
        </a>

        <a href="/plan">
          <span>▥</span>
          <small>Progress</small>
        </a>

        <a href="/hair-profile">
          <span>♡</span>
          <small>Profile</small>
        </a>

        <a href="/shop">
          <span>♧</span>
          <small>Shop</small>
        </a>
      </nav>

      <style jsx>{`
        .eva-home {
          --forest: #14532d;
          --green: #247a43;
          --light-green: #eaf4dc;
          --cream: #fbf8ef;
          --gold: #f7e7c2;
          --ink: #183522;
          --muted: #758274;
          color: var(--ink);
          max-width: 680px;
          margin: 0 auto;
          padding: 18px 16px 105px;
          background: var(--cream);
          min-height: 100vh;
        }

        .eva-home-loading {
          min-height: 70vh;
          display: grid;
          place-content: center;
          text-align: center;
          color: var(--forest);
        }

        .eva-loading-leaf {
          font-size: 42px;
        }

        .eva-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 24px;
        }

        .eva-brand {
          display: flex;
          align-items: center;
          gap: 9px;
          text-decoration: none;
          color: var(--forest);
        }

        .eva-brand-icon {
          display: grid;
          place-items: center;
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: #dcebc9;
          font-size: 26px;
        }

        .eva-brand b,
        .eva-brand small {
          display: block;
          line-height: 1.05;
        }

        .eva-brand b {
          font-size: 17px;
        }

        .eva-brand small {
          font-size: 12px;
          font-weight: 600;
        }

        .eva-account {
          display: grid;
          place-items: center;
          width: 38px;
          height: 38px;
          border: 1px solid #b8cbb1;
          border-radius: 50%;
          color: var(--forest);
          font-size: 23px;
          text-decoration: none;
        }

        .eva-welcome {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: space-between;
          overflow: hidden;
          min-height: 155px;
          padding: 22px;
          border-radius: 22px;
          background: linear-gradient(120deg, #f0f5df, #e0edce);
          margin-bottom: 16px;
        }

        .eva-welcome-copy {
          max-width: 72%;
          position: relative;
          z-index: 1;
        }

        .eva-eyebrow {
          display: block;
          color: #63805b;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.1px;
          margin-bottom: 7px;
        }

        .eva-welcome h1 {
          font-size: 27px;
          line-height: 1.15;
          margin: 0 0 8px;
          color: #173d25;
        }

        .eva-welcome p {
          margin: 0;
          font-size: 13px;
          line-height: 1.5;
          max-width: 230px;
        }

        .eva-heart {
          display: inline-block;
          color: #39834a;
          margin-top: 8px;
        }

        .eva-welcome-decoration {
          position: absolute;
          right: 15px;
          bottom: 15px;
          display: grid;
          place-items: center;
          width: 86px;
          height: 86px;
          border-radius: 50%;
          background: rgba(255,255,255,.55);
          color: #43804a;
        }

        .eva-welcome-decoration span {
          font-size: 53px;
          line-height: 1;
        }

        .eva-welcome-decoration small {
          font-size: 9px;
          font-weight: 700;
        }

        .eva-progress-card {
          padding: 19px;
          border-radius: 20px;
          background: linear-gradient(125deg, #14532d, #1e6938);
          color: white;
          margin-bottom: 27px;
          box-shadow: 0 8px 20px rgba(20,83,45,.13);
        }

        .eva-progress-top,
        .eva-progress-bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }

        .eva-progress-label {
          font-size: 10px;
          letter-spacing: 1px;
          opacity: .8;
          font-weight: 700;
        }

        .eva-progress-card h2 {
          font-size: 23px;
          margin: 5px 0 14px;
        }

        .eva-progress-leaf {
          font-size: 43px;
          color: #b8d98d;
        }

        .eva-progress-track {
          height: 12px;
          overflow: hidden;
          border-radius: 20px;
          background: rgba(255,255,255,.25);
        }

        .eva-progress-fill {
          height: 100%;
          border-radius: 20px;
          background: #c5df5c;
          transition: width .4s ease;
        }

        .eva-progress-bottom {
          margin-top: 9px;
          font-size: 12px;
          opacity: .95;
        }

        .eva-progress-bottom b {
          font-size: 14px;
        }

        .eva-section {
          margin: 25px 0;
        }

        .eva-section-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 13px;
        }

        .eva-section-heading h2 {
          margin: 0;
          font-size: 20px;
          color: var(--ink);
        }

        .eva-section-heading .eva-eyebrow {
          margin-bottom: 4px;
        }

        .eva-see-all {
          color: var(--green);
          font-size: 12px;
          font-weight: 700;
          text-decoration: none;
        }

        .eva-shortcuts {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
        }

        .eva-shortcut {
          min-width: 0;
          min-height: 91px;
          padding: 13px 11px;
          display: flex;
          align-items: center;
          gap: 9px;
          border-radius: 17px;
          text-decoration: none;
          color: var(--ink);
          border: 1px solid rgba(40,80,40,.06);
        }

        .eva-shortcut.green {
          background: #e8f2d9;
        }

        .eva-shortcut.gold {
          background: #f8edda;
        }

        .eva-shortcut-icon {
          flex: 0 0 38px;
          width: 38px;
          height: 38px;
          border-radius: 50%;
          display: grid;
          place-items: center;
          background: rgba(255,255,255,.72);
          color: var(--green);
          font-size: 23px;
        }

        .eva-shortcut-text {
          display: grid;
          gap: 4px;
          min-width: 0;
        }

        .eva-shortcut-text b {
          font-size: 13px;
          line-height: 1.2;
        }

        .eva-shortcut-text small {
          color: #71806e;
          font-size: 10px;
          line-height: 1.3;
        }

        .eva-arrow {
          margin-left: auto;
          color: var(--green);
          font-size: 18px;
        }

        .eva-assessment {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 19px;
          border-radius: 19px;
          background: #fff0d1;
          margin: 23px 0;
        }

        .eva-assessment h2 {
          font-size: 18px;
          margin: 0 0 7px;
        }

        .eva-assessment p {
          color: #6c725e;
          font-size: 12px;
          line-height: 1.5;
          margin: 0 0 12px;
        }

        .eva-text-link {
          display: inline-flex;
          gap: 8px;
          color: var(--forest);
          font-size: 12px;
          font-weight: 800;
          text-decoration: none;
        }

        .eva-assessment-icon {
          flex: 0 0 55px;
          width: 55px;
          height: 55px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: rgba(255,255,255,.7);
          color: #8b9c4c;
          font-size: 37px;
        }

        .eva-plan-preview {
          position: relative;
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 17px;
          border: 1px solid #e5ebdc;
          border-radius: 18px;
          background: white;
          color: var(--ink);
          text-decoration: none;
        }

        .eva-plan-icon {
          flex: 0 0 43px;
          height: 43px;
          display: grid;
          place-items: center;
          border-radius: 14px;
          background: #e8f2d9;
          color: var(--green);
          font-size: 27px;
        }

        .eva-plan-content {
          min-width: 0;
        }

        .eva-plan-content b {
          font-size: 14px;
        }

        .eva-plan-content p {
          color: var(--muted);
          font-size: 11px;
          line-height: 1.45;
          margin: 5px 0;
        }

        .eva-plan-content span {
          color: var(--green);
          font-size: 11px;
          font-weight: 800;
        }

        .eva-week-pill {
          position: absolute;
          top: 12px;
          right: 12px;
          border-radius: 20px;
          padding: 5px 8px;
          background: #edf4e5;
          color: var(--forest);
          font-size: 10px;
          font-weight: 800;
        }

        .eva-empty-plan {
          padding: 19px;
          background: white;
          border: 1px solid #e5ebdc;
          border-radius: 18px;
        }

        .eva-empty-plan p {
          font-size: 12px;
          color: var(--muted);
          line-height: 1.5;
        }

        .eva-empty-plan a {
          color: var(--green);
          font-weight: 800;
          font-size: 12px;
          text-decoration: none;
        }

        .eva-tip {
          position: relative;
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 18px;
          overflow: hidden;
          border-radius: 18px;
          background: #f8edda;
          margin: 25px 0;
        }

        .eva-tip-icon {
          flex: 0 0 39px;
          width: 39px;
          height: 39px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: #fff8e9;
          color: #b18429;
          font-size: 22px;
        }

        .eva-tip h3 {
          margin: 0 0 5px;
          font-size: 14px;
        }

        .eva-tip p {
          margin: 0;
          color: #77745f;
          font-size: 11px;
          line-height: 1.45;
        }

        .eva-tip-leaf {
          position: absolute;
          right: 8px;
          bottom: -12px;
          font-size: 52px;
          color: rgba(72,120,66,.15);
        }

        .eva-products {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
        }

        .eva-product {
          overflow: hidden;
          border-radius: 17px;
          background: white;
          border: 1px solid #e9ecdf;
        }

        .eva-product img,
        .eva-product-placeholder {
          width: 100%;
          height: 125px;
          object-fit: cover;
          display: grid;
          place-items: center;
          background: #edf3e4;
          color: var(--green);
          font-size: 36px;
        }

        .eva-product-placeholder small {
          font-size: 10px;
        }

        .eva-product-info {
          padding: 11px;
        }

        .eva-product-info small {
          color: var(--muted);
          font-size: 10px;
        }

        .eva-product-info h3 {
          font-size: 13px;
          margin: 5px 0;
        }

        .eva-product-info b {
          display: block;
          font-size: 12px;
          color: var(--forest);
        }

        .eva-product-info a {
          display: inline-block;
          margin-top: 9px;
          color: var(--green);
          font-size: 11px;
          font-weight: 800;
          text-decoration: none;
        }

        .eva-empty-shop {
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 16px;
          border-radius: 17px;
          background: white;
          color: var(--ink);
          text-decoration: none;
        }

        .eva-empty-shop > span:first-child {
          font-size: 30px;
          color: var(--green);
        }

        .eva-empty-shop > span:last-child {
          margin-left: auto;
        }

        .eva-empty-shop b {
          font-size: 13px;
        }

        .eva-empty-shop p {
          margin: 4px 0 0;
          color: var(--muted);
          font-size: 11px;
        }

        .eva-account-links {
          display: grid;
          gap: 9px;
          margin: 25px 0;
        }

        .eva-account-links a {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 13px;
          border-radius: 15px;
          background: white;
          text-decoration: none;
          color: var(--ink);
        }

        .eva-account-links a > span:first-child {
          font-size: 22px;
          color: var(--green);
        }

        .eva-account-links a > span:last-child {
          margin-left: auto;
        }

        .eva-account-links b,
        .eva-account-links small {
          display: block;
        }

        .eva-account-links b {
          font-size: 12px;
        }

        .eva-account-links small {
          margin-top: 3px;
          color: var(--muted);
          font-size: 10px;
        }

        .eva-staff {
          display: grid;
          gap: 10px;
          padding: 15px;
          border-radius: 15px;
          background: #eaf1e5;
          font-size: 12px;
        }

        .eva-staff a {
          color: var(--forest);
          text-decoration: none;
        }

        .eva-bottom-nav {
          position: fixed;
          z-index: 20;
          left: 50%;
          bottom: 0;
          transform: translateX(-50%);
          display: flex;
          justify-content: space-around;
          width: min(100%, 680px);
          padding: 10px 8px calc(10px + env(safe-area-inset-bottom));
          background: rgba(255,255,255,.97);
          border-top: 1px solid #e7ebdf;
          backdrop-filter: blur(12px);
        }

        .eva-bottom-nav a {
          display: grid;
          justify-items: center;
          gap: 3px;
          min-width: 55px;
          color: #7c897b;
          text-decoration: none;
        }

        .eva-bottom-nav a span {
          font-size: 21px;
          line-height: 1.1;
        }

        .eva-bottom-nav a small {
          font-size: 10px;
          font-weight: 600;
        }

        .eva-bottom-nav a.active {
          color: var(--forest);
        }

        @media (max-width: 360px) {
          .eva-home {
            padding-left: 12px;
            padding-right: 12px;
          }

          .eva-shortcut {
            gap: 6px;
            padding: 10px 8px;
          }

          .eva-shortcut-icon {
            flex-basis: 32px;
            width: 32px;
            height: 32px;
          }

          .eva-shortcut-text b {
            font-size: 12px;
          }
        }
      `}</style>
    </main>
  );
}
