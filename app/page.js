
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
    description: 'Understand your hair profile and care needs.',
    features: [
      'Hair profile questionnaire',
      'Hair and scalp observations',
      'Automated initial assessment',
      'Basic feedback and recommendations',
    ],
    style: 'free',
  },
  {
    number: '02',
    name: 'Personal Hair Manual',
    price: '500',
    description: 'A personalized hair-care guide for your needs.',
    features: [
      'Detailed assessment review',
      'Personalized wash routine',
      'Product recommendations',
      'Moisturizing and styling guidance',
      '4-week starter plan',
    ],
    style: 'cream',
  },
  {
    number: '03',
    name: 'Complete Hair Journey',
    price: '1,000',
    description: 'Structured guidance throughout your hair-care journey.',
    features: [
      'Everything in Personal Hair Manual',
      'Personalized 12-week plan',
      'Weekly check-ins',
      'Progress tracking',
      'Routine adjustments',
      'Final progress review',
    ],
    style: 'green',
  },
  {
    number: '04',
    name: 'Premium Hair Consultation',
    price: '1,500',
    description: 'A guided journey with additional one-to-one support.',
    features: [
      'Everything in Complete Hair Journey',
      'One-to-one consultation',
      'Individual routine review',
      'Additional personalized follow-up',
    ],
    style: 'premium',
  },
];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    tg?.ready();
    tg?.expand();

    // Public homepage: authentication is optional.
    fetch('/api/me', { headers: headers() })
      .then((r) => r.json())
      .then((data) => {
        if (!data.error && !data.unauthorized) {
          setProfile(data);
        }
      })
      .catch(() => {});

    // Featured products remain connected to Supabase.
    fetch('/api/products', { headers: headers() })
      .then((r) => r.json())
      .then((data) => setProducts(data.products || []))
      .catch(() => {});
  }, []);

  return (
    <main className="eva-home">

      {/* HEADER */}
      <header className="eva-header">
        <a href="/" className="eva-brand">
          <img
            src="/eva-organic-logo.jpg"
            alt="Eva Organic"
            className="eva-logo"
          />
          <span>
            <b>Eva Organic</b>
            <small>Nature's Touch for Hair &amp; Skin</small>
          </span>
        </a>

        <a href="/profile" className="eva-account" aria-label="My account">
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
      </header>

      {/* HERO */}
      <section className="eva-hero">
        <div className="eva-hero-content">
          <span className="eva-eyebrow">NATURAL CARE · PERSONALIZED GUIDANCE</span>

          <h1>
            Healthy Hair Starts With Understanding.
          </h1>

          <p>
            Discover your hair's needs and build a care routine
            guided by knowledge, consistency and nature.
          </p>

          <a href="/assessment" className="eva-primary-button">
            Start Free Hair Assessment
            <span>→</span>
          </a>

          <div className="eva-free-note">
            <span>✦</span> Free assessment · 0 ETB
          </div>
        </div>

        <div className="eva-hero-decoration">
          <span>✿</span>
          <small>Care begins with understanding</small>
        </div>
      </section>

      {/* BRAND INTRO */}
      <section className="eva-intro">
        <span className="eva-eyebrow">WELCOME TO EVA ORGANIC</span>
        <h2>Your hair is unique. Your care should be too.</h2>
        <p>
          We believe that understanding your hair is the first
          step toward building a thoughtful and consistent
          hair-care routine.
        </p>
      </section>

      {/* SERVICES */}
      <section className="eva-section" id="services">
        <div className="eva-heading">
          <span className="eva-eyebrow">PERSONALIZED HAIR CARE</span>
          <h2>Explore Our Services</h2>
          <p>
            Start with a free assessment and choose the level
            of guidance that suits your hair-care journey.
          </p>
        </div>

        <div className="eva-services">
          {services.map((service) => (
            <article
              className={`eva-service ${service.style}`}
              key={service.number}
            >
              <div className="eva-service-top">
                <span className="eva-number">{service.number}</span>
                {service.style === 'free' && (
                  <span className="eva-tag">FREE</span>
                )}
              </div>

              <h3>{service.name}</h3>
              <div className="eva-price">
                {Number(service.price).toLocaleString()} 
                <small> ETB</small>
              </div>

              <p className="eva-service-description">
                {service.description}
              </p>

              <div className="eva-service-divider" />

              <ul>
                {service.features.map((feature) => (
                  <li key={feature}>
                    <span>✓</span>
                    {feature}
                  </li>
                ))}
              </ul>

              <a
                href="/assessment"
                className="eva-service-button"
              >
                {service.style === 'free'
                  ? 'Start Free Assessment'
                  : 'Get Started'}
                <span>→</span>
              </a>

              {service.style !== 'free' && (
                <small className="eva-payment-note">
                  One-time payment
                </small>
              )}
            </article>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="eva-process">
        <div className="eva-heading">
          <span className="eva-eyebrow">YOUR HAIR-CARE JOURNEY</span>
          <h2>How It Works</h2>
          <p>
            A simple process designed to help you understand
            your hair and receive thoughtful guidance.
          </p>
        </div>

        <div className="eva-steps">
          <div className="eva-step">
            <span className="eva-step-number">01</span>
            <div>
              <h3>Complete Your Assessment</h3>
              <p>
                Answer questions about your hair, scalp,
                current routine and hair-care goals.
              </p>
            </div>
          </div>

          <div className="eva-step">
            <span className="eva-step-number">02</span>
            <div>
              <h3>Automatic Assessment</h3>
              <p>
                Your answers are processed by our assessment
                system to prepare an initial result.
              </p>
            </div>
          </div>

          <div className="eva-step">
            <span className="eva-step-number">03</span>
            <div>
              <h3>Human Review</h3>
              <p>
                Personalized plans are checked by a human
                reviewer before they are approved and shared.
              </p>
            </div>
          </div>

          <div className="eva-step">
            <span className="eva-step-number">04</span>
            <div>
              <h3>Follow Your Routine</h3>
              <p>
                Access your personal plan and, where included,
                follow check-ins and track your progress privately.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="eva-testimonials">
        <div className="eva-heading">
          <span className="eva-eyebrow">COMMUNITY &amp; TRUST</span>
          <h2>Customer Experiences</h2>
          <p>
            Every hair journey is personal. We look forward
            to sharing genuine experiences from our customers.
          </p>
        </div>

        <div className="eva-testimonial-placeholder">
          <span>❝</span>
          <h3>Your experience matters.</h3>
          <p>
            Customer stories will appear here as customers
            share their experiences and give permission
            for us to publish them.
          </p>
        </div>
      </section>

      {/* PRODUCTS */}
      <section className="eva-section">
        <div className="eva-heading eva-heading-row">
          <div>
            <span className="eva-eyebrow">SHOP THE COLLECTION</span>
            <h2>Featured Products</h2>
          </div>
          <a href="/shop" className="eva-see-all">View all →</a>
        </div>

        {products.length > 0 ? (
          <div className="eva-products">
            {products.slice(0, 4).map((product) => (
              <article className="eva-product" key={product.id}>
                {product.image_url ? (
                  <img
                    src={product.image_url}
                    alt={product.name}
                  />
                ) : (
                  <div className="eva-product-placeholder">
                    ❧
                    <small>Eva Organic</small>
                  </div>
                )}

                <div className="eva-product-info">
                  <small>{product.category || 'Hair Care'}</small>
                  <h3>{product.name}</h3>
                  <b>
                    {Number(product.price_etb).toLocaleString()} ETB
                  </b>
                  <a href="/shop">Explore product →</a>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <a href="/shop" className="eva-empty-shop">
            <span>❧</span>
            <div>
              <b>Explore Our Collection</b>
              <p>Discover our hair-care products.</p>
            </div>
            <span>→</span>
          </a>
        )}
      </section>

      {/* BRAND PHILOSOPHY */}
      <section className="eva-philosophy">
        <span className="eva-eyebrow">OUR PHILOSOPHY</span>
        <h2>Nature, knowledge and consistent care.</h2>
        <p>
          At Eva Organic, we bring together natural hair-care
          inspiration and educational guidance to help people
          make more informed choices about their routines.
        </p>
        <a href="/assessment">
          Begin with your free assessment →
        </a>
      </section>

      {/* STAFF WORKSPACE */}
      {(profile?.isOwner || profile?.isAdvisor) && (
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

      {/* FOOTER */}
      <footer className="eva-footer">
        <img src="/eva-organic-logo.jpg" alt="Eva Organic" />
        <b>Eva Organic</b>
        <p>Nature's Touch for Hair &amp; Skin</p>
        <div>
          <a href="/assessment">Free Assessment</a>
          <a href="/shop">Shop</a>
          <a href="/profile">My Account</a>
        </div>
        <small>© {new Date().getFullYear()} Eva Organic</small>
      </footer>

      {/* BOTTOM NAV */}
      <nav className="eva-bottom-nav">
        <a href="/" className="active">
          <span>⌂</span>
          <small>Home</small>
        </a>

        <a href="/plan">
          <span>▥</span>
          <small>My Journey</small>
        </a>

        <a href="/profile">
          <span>♡</span>
          <small>Account</small>
        </a>

        <a href="/shop">
          <span>♧</span>
          <small>Shop</small>
        </a>
      </nav>

      <style jsx>{`
        .eva-home {
          --forest: #234b35;
          --green: #557b59;
          --sage: #e8efe4;
          --cream: #fbf9f2;
          --gold: #b18b50;
          --ink: #263b2d;
          --muted: #778276;
          background: var(--cream);
          color: var(--ink);
          max-width: 680px;
          min-height: 100vh;
          margin: 0 auto;
          padding: 14px 16px 110px;
          overflow: hidden;
        }

        .eva-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 5px 0 18px;
        }

        .eva-brand {
          display: flex;
          align-items: center;
          gap: 11px;
          color: var(--forest);
          text-decoration: none;
        }

        .eva-logo {
          width: 57px;
          height: 57px;
          border-radius: 50%;
          object-fit: cover;
        }

        .eva-brand span {
          display: grid;
          gap: 4px;
        }

        .eva-brand b {
          font-size: 19px;
          font-weight: 800;
        }

        .eva-brand small {
          font-size: 10px;
          color: var(--muted);
        }

        .eva-account {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: var(--sage);
          color: var(--forest);
        }

        .eva-hero {
          position: relative;
          overflow: hidden;
          min-height: 340px;
          padding: 28px 22px;
          display: flex;
          align-items: center;
          border-radius: 23px;
          background:
            radial-gradient(circle at 90% 85%, rgba(177,139,80,.19), transparent 35%),
            linear-gradient(135deg, #e6eddf, #f5f0e3);
        }

        .eva-hero-content {
          position: relative;
          z-index: 2;
          max-width: 390px;
        }

        .eva-eyebrow {
          display: block;
          color: #71866c;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.2px;
          line-height: 1.5;
          margin-bottom: 9px;
        }

        .eva-hero h1 {
          max-width: 350px;
          color: #254832;
          font-family: Georgia, serif;
          font-size: clamp(31px, 8vw, 43px);
          line-height: 1.12;
          margin: 0 0 13px;
          letter-spacing: -.8px;
        }

        .eva-hero p {
          max-width: 330px;
          color: #637365;
          font-size: 13px;
          line-height: 1.7;
          margin: 0 0 21px;
        }

        .eva-primary-button {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 18px;
          width: fit-content;
          max-width: 100%;
          padding: 14px 17px;
          border-radius: 12px;
          background: var(--forest);
          color: white;
          font-size: 12px;
          font-weight: 800;
          text-decoration: none;
          box-shadow: 0 7px 16px rgba(35,75,53,.15);
        }

        .eva-primary-button span {
          font-size: 18px;
        }

        .eva-free-note {
          margin-top: 12px;
          font-size: 11px;
          color: #63765e;
        }

        .eva-free-note span {
          color: var(--gold);
        }

        .eva-hero-decoration {
          position: absolute;
          right: -22px;
          bottom: -25px;
          width: 150px;
          height: 150px;
          display: grid;
          place-content: center;
          text-align: center;
          border-radius: 50%;
          background: rgba(255,255,255,.35);
          color: #849878;
        }

        .eva-hero-decoration span {
          font-size: 95px;
          line-height: 1;
        }

        .eva-hero-decoration small {
          font-size: 8px;
          color: #63765e;
        }

        .eva-intro {
          padding: 35px 10px 15px;
          text-align: center;
        }

        .eva-intro h2,
        .eva-heading h2,
        .eva-philosophy h2 {
          font-family: Georgia, serif;
          color: var(--forest);
          font-size: 25px;
          line-height: 1.25;
          margin: 0 0 10px;
        }

        .eva-intro p,
        .eva-heading > p {
          max-width: 480px;
          margin: 0 auto;
          color: var(--muted);
          font-size: 12px;
          line-height: 1.7;
        }

        .eva-section {
          margin: 32px 0;
        }

        .eva-heading {
          margin-bottom: 17px;
        }

        .eva-heading h2 {
          font-size: 24px;
        }

        .eva-heading > p {
          margin: 0;
        }

        .eva-heading-row {
          display: flex;
          align-items: end;
          justify-content: space-between;
          gap: 10px;
        }

        .eva-see-all {
          flex-shrink: 0;
          color: var(--green);
          font-size: 11px;
          font-weight: 800;
          text-decoration: none;
          padding-bottom: 5px;
        }

        .eva-services {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
        }

        .eva-service {
          min-width: 0;
          padding: 15px 13px;
          border-radius: 17px;
          background: white;
          border: 1px solid #e8e9df;
        }

        .eva-service.free,
        .eva-service.green {
          background: #edf2e8;
          border-color: #e2eadc;
        }

        .eva-service.premium {
          background: #f4eee2;
          border-color: #ece2d1;
        }

        .eva-service-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }

        .eva-number {
          color: #91a087;
          font-family: Georgia, serif;
          font-size: 20px;
        }

        .eva-tag {
          padding: 5px 8px;
          border-radius: 20px;
          background: var(--forest);
          color: white;
          font-size: 9px;
          font-weight: 800;
        }

        .eva-service h3 {
          min-height: 35px;
          color: var(--forest);
          font-family: Georgia, serif;
          font-size: 16px;
          line-height: 1.25;
          margin: 0 0 8px;
        }

        .eva-price {
          color: var(--forest);
          font-size: 22px;
          font-weight: 800;
        }

        .eva-price small {
          font-size: 10px;
          font-weight: 600;
        }

        .eva-service-description {
          min-height: 43px;
          color: var(--muted);
          font-size: 10px;
          line-height: 1.5;
          margin: 7px 0 12px;
        }

        .eva-service-divider {
          height: 1px;
          background: rgba(80,100,70,.14);
          margin-bottom: 12px;
        }

        .eva-service ul {
          list-style: none;
          display: grid;
          gap: 9px;
          padding: 0;
          margin: 0 0 16px;
        }

        .eva-service li {
          display: flex;
          gap: 6px;
          color: #637064;
          font-size: 10px;
          line-height: 1.4;
        }

        .eva-service li span {
          color: var(--green);
          font-weight: 900;
        }

        .eva-service-button {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 5px;
          padding: 11px 9px;
          border-radius: 9px;
          background: var(--forest);
          color: white;
          font-size: 10px;
          font-weight: 800;
          text-decoration: none;
        }

        .eva-service-button span {
          font-size: 15px;
        }

        .eva-payment-note {
          display: block;
          margin-top: 8px;
          color: var(--muted);
          text-align: center;
          font-size: 9px;
        }

        .eva-process {
          margin: 34px -16px;
          padding: 27px 20px;
          background: #edf1e8;
        }

        .eva-steps {
          display: grid;
          gap: 18px;
          margin-top: 23px;
        }

        .eva-step {
          display: flex;
          gap: 15px;
          align-items: flex-start;
        }

        .eva-step-number {
          flex-shrink: 0;
          width: 38px;
          height: 38px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: white;
          color: var(--forest);
          font-family: Georgia, serif;
          font-size: 15px;
        }

        .eva-step h3 {
          margin: 1px 0 5px;
          color: var(--forest);
          font-size: 13px;
        }

        .eva-step p {
          margin: 0;
          color: var(--muted);
          font-size: 11px;
          line-height: 1.6;
        }

        .eva-testimonials {
          margin: 34px 0;
        }

        .eva-testimonial-placeholder {
          padding: 25px 18px;
          text-align: center;
          border: 1px dashed #cbd5c3;
          border-radius: 17px;
          background: #f4f5ed;
        }

        .eva-testimonial-placeholder > span {
          color: #a18a5d;
          font-family: Georgia, serif;
          font-size: 38px;
        }

        .eva-testimonial-placeholder h3 {
          margin: 5px 0 8px;
          color: var(--forest);
          font-family: Georgia, serif;
          font-size: 19px;
        }

        .eva-testimonial-placeholder p {
          max-width: 380px;
          margin: auto;
          color: var(--muted);
          font-size: 11px;
          line-height: 1.6;
        }

        .eva-products {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
        }

        .eva-product {
          overflow: hidden;
          border: 1px solid #e8e9df;
          border-radius: 15px;
          background: white;
        }

        .eva-product img,
        .eva-product-placeholder {
          display: grid;
          place-items: center;
          width: 100%;
          height: 140px;
          object-fit: cover;
          background: #eaf0e5;
        }

        .eva-product-placeholder {
          color: var(--green);
          font-size: 34px;
        }

        .eva-product-placeholder small {
          font-size: 10px;
        }

        .eva-product-info {
          padding: 11px;
        }

        .eva-product-info small {
          color: var(--muted);
          font-size: 9px;
        }

        .eva-product-info h3 {
          min-height: 32px;
          margin: 5px 0;
          color: var(--ink);
          font-size: 12px;
          line-height: 1.4;
        }

        .eva-product-info b {
          display: block;
          color: var(--forest);
          font-size: 12px;
        }

        .eva-product-info a {
          display: inline-block;
          margin-top: 9px;
          color: var(--green);
          font-size: 10px;
          font-weight: 800;
          text-decoration: none;
        }

        .eva-empty-shop {
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 17px;
          border-radius: 15px;
          background: white;
          color: var(--ink);
          text-decoration: none;
        }

        .eva-empty-shop > span:first-child {
          color: var(--green);
          font-size: 30px;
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
          font-size: 10px;
        }

        .eva-philosophy {
          padding: 27px 20px;
          border-radius: 19px;
          background: #e8efe3;
          text-align: center;
        }

        .eva-philosophy h2 {
          font-size: 24px;
        }

        .eva-philosophy p {
          color: #6e7c6d;
          font-size: 11px;
          line-height: 1.7;
        }

        .eva-philosophy a {
          display: inline-block;
          margin-top: 10px;
          color: var(--forest);
          font-size: 11px;
          font-weight: 800;
          text-decoration: none;
        }

        .eva-staff {
          display: grid;
          gap: 10px;
          margin-top: 25px;
          padding: 15px;
          border-radius: 14px;
          background: #eaf1e5;
          font-size: 12px;
        }

        .eva-staff a {
          color: var(--forest);
          text-decoration: none;
        }

        .eva-footer {
          display: grid;
          justify-items: center;
          gap: 7px;
          padding: 30px 0 15px;
          text-align: center;
        }

        .eva-footer img {
          width: 55px;
          height: 55px;
          border-radius: 50%;
          object-fit: cover;
        }

        .eva-footer b {
          color: var(--forest);
          font-family: Georgia, serif;
          font-size: 17px;
        }

        .eva-footer p {
          margin: 0;
          color: var(--muted);
          font-size: 10px;
        }

        .eva-footer div {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 17px;
          margin: 12px 0;
        }

        .eva-footer a {
          color: var(--green);
          font-size: 10px;
          font-weight: 700;
          text-decoration: none;
        }

        .eva-footer > small {
          color: var(--muted);
          font-size: 9px;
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

          .eva-hero {
            padding: 23px 17px;
          }

          .eva-service {
            padding: 12px 10px;
          }

          .eva-service h3 {
            font-size: 14px;
          }

          .eva-service li {
            font-size: 9px;
          }

          .eva-process {
            margin-left: -12px;
            margin-right: -12px;
          }
        }
      `}</style>
    </main>
  );
}
