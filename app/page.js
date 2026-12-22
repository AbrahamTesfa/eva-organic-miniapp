
'use client';

import { useEffect, useState } from 'react';

const headers = () => ({
  'x-init-data':
    typeof window !== 'undefined'
      ? window.Telegram?.WebApp?.initData || ''
      : '',
});

const services = [
  {
    number: '01',
    name: 'Free Hair Assessment',
    price: '0',
    label: 'FREE',
    features: ['Hair profile', 'Hair assessment', 'Basic recommendations'],
    style: 'free',
    action: 'Start assessment',
  },
  {
    number: '02',
    name: 'Personal Hair Manual',
    price: '500',
    features: ['Detailed review', 'Personal wash routine', 'Product guide', '4-week plan'],
    style: 'manual',
    action: 'Explore manual',
  },
  {
    number: '03',
    name: 'Complete Hair Journey',
    price: '1,000',
    label: '12 WEEKS',
    features: ['Personalized 12-week plan', 'Weekly check-ins', 'Progress tracking', 'Routine updates'],
    style: 'journey',
    action: 'Explore journey',
  },
  {
    number: '04',
    name: 'Premium Consultation',
    price: '1,500',
    features: ['Everything in Complete Journey', 'One-to-one consultation', 'Personal follow-up'],
    style: 'premium',
    action: 'Explore premium',
  },
];

const categories = [
  { icon: '✿', title: 'Assessment', subtitle: 'Know your hair', href: '/assessment', style: 'sage' },
  { icon: '✧', title: 'Hair Manuals', subtitle: 'Personal guidance', href: '#services', style: 'sand' },
  { icon: '♧', title: 'Shop', subtitle: 'Hair-care products', href: '/shop', style: 'sand' },
  { icon: '❧', title: 'Learn', subtitle: 'Hair education', href: '#philosophy', style: 'sage' },
];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    tg?.ready();
    tg?.expand();

    fetch('/api/me', { headers: headers() })
      .then((response) => response.json())
      .then((data) => {
        if (!data.error && !data.unauthorized) setProfile(data);
      })
      .catch(() => {});

    fetch('/api/products', { headers: headers() })
      .then((response) => response.json())
      .then((data) => setProducts(data.products || []))
      .catch(() => {});
  }, []);

  return (
    <main className="eva-home">

      {/* HEADER */}
      <header className="eva-header">
        <a href="/" className="eva-brand">
          <img src="/eva-organic-logo.jpg" alt="Eva Organic" />
          <span>
            <b>Eva Organic</b>
            <small>Nature's Touch for Hair &amp; Skin</small>
          </span>
        </a>

        <a href="/profile" className="eva-account" aria-label="My account">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="12" cy="8" r="3.5" />
            <path d="M5 20a7 7 0 0 1 14 0" />
          </svg>
        </a>
      </header>

      {/* HERO */}
      <section className="eva-hero">
        <img
          src="/eva-organic-hero.png"
          alt="Eva Organic hair-care campaign"
          className="eva-hero-image"
          onError={(event) => {
            event.currentTarget.style.display = 'none';
          }}
        />

        <div className="eva-hero-overlay" />

        <div className="eva-hero-content">
          <span>YOUR HAIR. YOUR JOURNEY.</span>
          <h1>Healthy Hair Starts With Understanding.</h1>
          <a href="/assessment" className="eva-primary-button">
            Free Hair Assessment <span>→</span>
          </a>
        </div>
      </section>

      {/* QUICK LINKS */}
      <section className="eva-discovery">
        <div className="section-heading">
          <span className="eyebrow">EXPLORE</span>
          <h2>Discover Eva Organic</h2>
        </div>

        <div className="eva-category-grid">
          {categories.map((item) => (
            <a href={item.href} className={`eva-category ${item.style}`} key={item.title}>
              <span className="category-icon">{item.icon}</span>
              <b>{item.title}</b>
              <small>{item.subtitle}</small>
              <span className="category-arrow">↗</span>
            </a>
          ))}
        </div>
      </section>

      {/* SERVICES */}
      <section className="eva-section" id="services">
        <div className="section-heading">
          <span className="eyebrow">PERSONALIZED CARE</span>
          <h2>Choose Your Journey</h2>
        </div>

        <div className="eva-services">
          {services.map((service) => (
            <article className={`eva-service ${service.style}`} key={service.number}>
              <div className="service-top">
                <span className="service-number">{service.number}</span>
                {service.label && <span className="service-tag">{service.label}</span>}
              </div>

              <h3>{service.name}</h3>

              <div className="service-price">
                {Number(service.price).toLocaleString()}
                <small> ETB</small>
              </div>

              <ul>
                {service.features.map((feature) => (
                  <li key={feature}>
                    <span>✓</span> {feature}
                  </li>
                ))}
              </ul>

              <a href="/assessment" className="service-button">
                {service.action} <span>→</span>
              </a>

              {service.price !== '0' && (
                <small className="payment-note">One-time payment</small>
              )}
            </article>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="eva-process">
        <div className="section-heading">
          <span className="eyebrow">SIMPLE PROCESS</span>
          <h2>How It Works</h2>
        </div>

        <div className="eva-steps">
          {[
            ['01', 'Take assessment'],
            ['02', 'Get initial results'],
            ['03', 'Human review'],
            ['04', 'Follow your plan'],
          ].map(([number, title]) => (
            <div className="eva-step" key={number}>
              <span>{number}</span>
              <b>{title}</b>
            </div>
          ))}
        </div>
      </section>

      {/* CUSTOMER STORIES */}
      <section className="eva-section">
        <div className="section-heading">
          <span className="eyebrow">OUR COMMUNITY</span>
          <h2>Customer Stories</h2>
        </div>

        <div className="eva-testimonial">
          <span>“</span>
          <h3>Your hair story matters.</h3>
          <p>Real customer experiences coming soon.</p>
        </div>
      </section>

      {/* PRODUCTS */}
      <section className="eva-section" id="products">
        <div className="section-heading heading-row">
          <div>
            <span className="eyebrow">THE COLLECTION</span>
            <h2>Featured Products</h2>
          </div>
          <a href="/shop" className="see-all">View all →</a>
        </div>

        {products.length > 0 ? (
          <div className="eva-products">
            {products.slice(0, 4).map((product) => (
              <article className="eva-product" key={product.id}>
                <a href="/shop" className="product-image">
                  {product.image_url ? (
                    <img src={product.image_url} alt={product.name} />
                  ) : (
                    <div className="product-placeholder">❧</div>
                  )}
                </a>

                <div className="product-info">
                  <small>{product.category || 'Hair Care'}</small>
                  <h3>{product.name}</h3>
                  <b>{Number(product.price_etb).toLocaleString()} ETB</b>
                  <a href="/shop">Explore →</a>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <a href="/shop" className="empty-shop">
            <span>❧</span>
            <b>Explore our collection</b>
            <span>→</span>
          </a>
        )}
      </section>

      {/* BRAND MESSAGE */}
      <section className="eva-philosophy" id="philosophy">
        <span className="eyebrow">EVA ORGANIC</span>
        <h2>Nature. Knowledge. Care.</h2>
        <a href="/assessment">Start your journey →</a>
      </section>

      {/* STAFF */}
      {(profile?.isOwner || profile?.isAdvisor) && (
        <section className="eva-staff">
          <b>Workspace</b>
          {profile.isOwner && <a href="/admin">Shop administration →</a>}
          {profile.isAdvisor && <a href="/advisor">Advisor dashboard →</a>}
        </section>
      )}

      {/* FOOTER */}
      <footer className="eva-footer">
        <img src="/eva-organic-logo.jpg" alt="Eva Organic" />
        <b>Eva Organic</b>
        <small>Nature's Touch for Hair &amp; Skin</small>

        <div>
          <a href="/assessment">Assessment</a>
          <a href="/shop">Shop</a>
          <a href="/profile">Account</a>
        </div>

        <small>© {new Date().getFullYear()} Eva Organic</small>
      </footer>

      {/* BOTTOM NAV */}
      <nav className="eva-bottom-nav">
        <a href="/" className="active"><span>⌂</span><small>Home</small></a>
        <a href="/plan"><span>▤</span><small>Plan</small></a>
        <a href="/shop"><span>♧</span><small>Shop</small></a>
        <a href="/orders"><span>▣</span><small>Orders</small></a>
        <a href="/profile"><span>◉</span><small>Profile</small></a>
      </nav>

      <style jsx>{`
        .eva-home {
          --forest: #193b2b;
          --green: #52765a;
          --sage: #e7eee3;
          --cream: #faf8f1;
          --sand: #f1e9da;
          --muted: #788276;
          max-width: 680px;
          min-height: 100vh;
          margin: 0 auto;
          padding: 12px 16px 105px;
          overflow: hidden;
          background: var(--cream);
          color: var(--forest);
        }

        a {
          -webkit-tap-highlight-color: transparent;
          text-decoration: none;
        }

        /* HEADER */

        .eva-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 5px 0 17px;
        }

        .eva-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          color: var(--forest);
        }

        .eva-brand img {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          object-fit: cover;
        }

        .eva-brand span {
          display: grid;
          gap: 3px;
        }

        .eva-brand b {
          font-family: Georgia, serif;
          font-size: 19px;
        }

        .eva-brand small {
          color: var(--muted);
          font-size: 9px;
        }

        .eva-account {
          display: grid;
          place-items: center;
          width: 42px;
          height: 42px;
          border-radius: 50%;
          background: var(--sage);
          color: var(--forest);
        }

        .eva-account svg {
          width: 22px;
          height: 22px;
          stroke: currentColor;
        }

        /* HERO */

        .eva-hero {
          position: relative;
          display: flex;
          align-items: flex-end;
          aspect-ratio: 16 / 9;
          min-height: 220px;
          overflow: hidden;
          border-radius: 18px;
          isolation: isolate;
          background: #254b35;
          color: white;
        }

        .eva-hero-image {
          position: absolute;
          z-index: -2;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
        }

        .eva-hero-overlay {
          position: absolute;
          z-index: -1;
          inset: 0;
          background: linear-gradient(
            0deg,
            rgba(12, 39, 26, .88),
            rgba(12, 39, 26, .03) 90%
          );
        }

        .eva-hero-content {
          padding: 20px;
        }

        .eva-hero-content > span {
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1.3px;
          color: #e1eadb;
        }

        .eva-hero h1 {
          max-width: 350px;
          margin: 9px 0 15px;
          color: white;
          font-family: Georgia, serif;
          font-size: clamp(25px, 6.5vw, 34px);
          line-height: 1.13;
        }

        .eva-primary-button {
          display: inline-flex;
          align-items: center;
          gap: 15px;
          padding: 12px 15px;
          border-radius: 9px;
          background: #faf8f1;
          color: var(--forest);
          font-size: 10px;
          font-weight: 800;
        }

        .eva-primary-button span {
          font-size: 17px;
        }

        /* HEADINGS */

        .section-heading {
          margin-bottom: 15px;
        }

        .eyebrow {
          display: block;
          margin-bottom: 7px;
          color: #819176;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1.3px;
        }

        .section-heading h2,
        .eva-philosophy h2 {
          margin: 0;
          color: var(--forest);
          font-family: Georgia, serif;
          font-size: 23px;
          line-height: 1.2;
        }

        .eva-section,
        .eva-discovery {
          margin: 29px 0;
        }

        /* CATEGORY CARDS */

        .eva-category-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
        }

        .eva-category {
          position: relative;
          display: flex;
          min-height: 112px;
          flex-direction: column;
          justify-content: center;
          padding: 13px;
          border-radius: 14px;
          color: var(--forest);
        }

        .eva-category.sage {
          background: var(--sage);
        }

        .eva-category.sand {
          background: var(--sand);
        }

        .category-icon {
          margin-bottom: 7px;
          color: var(--green);
          font-size: 22px;
        }

        .eva-category b {
          font-size: 12px;
        }

        .eva-category small {
          margin-top: 4px;
          color: var(--muted);
          font-size: 9px;
        }

        .category-arrow {
          position: absolute;
          top: 12px;
          right: 13px;
          color: var(--green);
        }

        /* SERVICES */

        .eva-services {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
        }

        .eva-service {
          display: flex;
          min-width: 0;
          flex-direction: column;
          padding: 13px 11px;
          border: 1px solid #e8e9df;
          border-radius: 15px;
          background: white;
        }

        .eva-service.free,
        .eva-service.journey {
          border-color: #dfe8d9;
          background: #eaf0e5;
        }

        .eva-service.premium {
          border-color: #e9dfcd;
          background: #f2ecdf;
        }

        .service-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 10px;
        }

        .service-number {
          color: #8a9a80;
          font-family: Georgia, serif;
          font-size: 18px;
        }

        .service-tag {
          padding: 5px 7px;
          border-radius: 20px;
          background: var(--forest);
          color: white;
          font-size: 8px;
          font-weight: 800;
        }

        .eva-service h3 {
          min-height: 36px;
          margin: 0 0 8px;
          font-family: Georgia, serif;
          font-size: 14px;
          line-height: 1.25;
        }

        .service-price {
          margin-bottom: 13px;
          font-size: 21px;
          font-weight: 800;
        }

        .service-price small {
          font-size: 9px;
        }

        .eva-service ul {
          display: grid;
          gap: 9px;
          padding: 0;
          margin: 0 0 15px;
          list-style: none;
        }

        .eva-service li {
          display: flex;
          gap: 6px;
          color: #647064;
          font-size: 9px;
          line-height: 1.4;
        }

        .eva-service li span {
          color: var(--green);
          font-weight: 900;
        }

        .service-button {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 4px;
          margin-top: auto;
          padding: 11px 9px;
          border-radius: 9px;
          background: var(--forest);
          color: white;
          font-size: 9px;
          font-weight: 800;
        }

        .service-button span {
          font-size: 15px;
        }

        .payment-note {
          margin-top: 7px;
          color: var(--muted);
          text-align: center;
          font-size: 8px;
        }

        /* PROCESS */

        .eva-process {
          margin: 32px -16px;
          padding: 25px 19px;
          background: #eaf0e6;
        }

        .eva-steps {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 17px 12px;
        }

        .eva-step {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .eva-step span {
          display: grid;
          flex-shrink: 0;
          place-items: center;
          width: 34px;
          height: 34px;
          border-radius: 50%;
          background: white;
          color: var(--forest);
          font-family: Georgia, serif;
          font-size: 12px;
        }

        .eva-step b {
          font-size: 10px;
          line-height: 1.4;
        }

        /* TESTIMONIAL */

        .eva-testimonial {
          padding: 19px;
          border: 1px dashed #cbd5c3;
          border-radius: 15px;
          background: #f1f2e9;
          text-align: center;
        }

        .eva-testimonial > span {
          color: #a18a5d;
          font-family: Georgia, serif;
          font-size: 35px;
        }

        .eva-testimonial h3 {
          margin: 3px 0 6px;
          font-family: Georgia, serif;
          font-size: 17px;
        }

        .eva-testimonial p {
          margin: 0;
          color: var(--muted);
          font-size: 10px;
        }

        /* PRODUCTS */

        .heading-row {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
        }

        .see-all {
          padding-bottom: 3px;
          color: var(--green);
          font-size: 10px;
          font-weight: 800;
        }

        .eva-products {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
        }

        .eva-product {
          overflow: hidden;
          border: 1px solid #e8e9df;
          border-radius: 14px;
          background: white;
        }

        .product-image {
          display: block;
          height: 145px;
          overflow: hidden;
          background: var(--sage);
        }

        .product-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .product-placeholder {
          display: grid;
          height: 100%;
          place-items: center;
          color: var(--green);
          font-size: 35px;
        }

        .product-info {
          display: grid;
          gap: 6px;
          padding: 10px;
        }

        .product-info small {
          color: var(--muted);
          font-size: 9px;
        }

        .product-info h3 {
          min-height: 30px;
          margin: 0;
          font-size: 11px;
          line-height: 1.4;
        }

        .product-info b {
          font-size: 11px;
        }

        .product-info a {
          color: var(--green);
          font-size: 9px;
          font-weight: 800;
        }

        .empty-shop {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 17px;
          border-radius: 14px;
          background: white;
          color: var(--forest);
          font-size: 12px;
        }

        .empty-shop span:first-child {
          color: var(--green);
          font-size: 27px;
        }

        .empty-shop span:last-child {
          margin-left: auto;
        }

        /* PHILOSOPHY */

        .eva-philosophy {
          padding: 25px 17px;
          border-radius: 17px;
          background: var(--sage);
          text-align: center;
        }

        .eva-philosophy a {
          display: inline-block;
          margin-top: 12px;
          color: var(--forest);
          font-size: 10px;
          font-weight: 800;
        }

        /* STAFF */

        .eva-staff {
          display: grid;
          gap: 9px;
          margin-top: 20px;
          padding: 14px;
          border-radius: 13px;
          background: var(--sage);
          font-size: 11px;
        }

        .eva-staff a {
          color: var(--forest);
        }

        /* FOOTER */

        .eva-footer {
          display: grid;
          justify-items: center;
          gap: 8px;
          padding: 28px 0 12px;
          text-align: center;
        }

        .eva-footer img {
          width: 46px;
          height: 46px;
          border-radius: 50%;
          object-fit: cover;
        }

        .eva-footer b {
          font-family: Georgia, serif;
          font-size: 17px;
        }

        .eva-footer small {
          color: var(--muted);
          font-size: 9px;
        }

        .eva-footer div {
          display: flex;
          gap: 18px;
          margin: 9px 0;
        }

        .eva-footer a {
          color: var(--green);
          font-size: 9px;
          font-weight: 700;
        }

        /* BOTTOM NAV */

        .eva-bottom-nav {
          position: fixed;
          z-index: 20;
          left: 50%;
          bottom: 0;
          display: flex;
          justify-content: space-around;
          width: min(100%, 680px);
          padding: 9px 4px calc(9px + env(safe-area-inset-bottom));
          transform: translateX(-50%);
          border-top: 1px solid #e7ebdf;
          background: rgba(255,255,255,.97);
          backdrop-filter: blur(14px);
        }

        .eva-bottom-nav a {
          display: grid;
          justify-items: center;
          gap: 3px;
          min-width: 48px;
          padding: 5px 8px;
          border-radius: 12px;
          color: #829084;
        }

        .eva-bottom-nav a span {
          font-size: 20px;
          line-height: 1.1;
        }

        .eva-bottom-nav a small {
          font-size: 9px;
          font-weight: 700;
        }

        .eva-bottom-nav a.active {
          background: var(--sage);
          color: var(--forest);
        }

        /* SMALL SCREENS */

        @media (max-width: 360px) {
          .eva-home {
            padding-left: 12px;
            padding-right: 12px;
          }

          .eva-hero-content {
            padding: 15px;
          }

          .eva-hero h1 {
            font-size: 25px;
          }

          .eva-service {
            padding: 11px 9px;
          }

          .eva-service h3 {
            font-size: 13px;
          }

          .eva-service li {
            font-size: 8px;
          }

          .eva-process {
            margin-left: -12px;
            margin-right: -12px;
          }

          .eva-bottom-nav a {
            min-width: 43px;
            padding-left: 6px;
            padding-right: 6px;
          }
        }
      `}</style>
    </main>
  );
}
