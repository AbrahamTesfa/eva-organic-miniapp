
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
    description: 'Discover your hair profile and understand your care needs.',
    features: [
      'Hair profile questionnaire',
      'Hair and scalp observations',
      'Automated initial assessment',
      'Basic feedback and recommendations',
    ],
    style: 'free',
    action: 'Start Free Assessment',
  },
  {
    number: '02',
    name: 'Personal Hair Manual',
    price: '500',
    description: 'A personalized guide to help you build your routine.',
    features: [
      'Detailed assessment review',
      'Personalized wash routine',
      'Product recommendations',
      'Moisturizing and styling guidance',
      '4-week starter plan',
    ],
    style: 'manual',
    action: 'Explore Manual',
  },
  {
    number: '03',
    name: 'Complete Hair Journey',
    price: '1,000',
    description: 'Structured guidance throughout a 12-week journey.',
    features: [
      'Everything in Personal Hair Manual',
      'Personalized 12-week plan',
      'Weekly check-ins',
      'Progress tracking',
      'Routine adjustments',
      'Final progress review',
    ],
    style: 'journey',
    action: 'Explore Journey',
  },
  {
    number: '04',
    name: 'Premium Hair Consultation',
    price: '1,500',
    description: 'Your hair-care journey with additional one-to-one support.',
    features: [
      'Everything in Complete Hair Journey',
      'One-to-one consultation',
      'Individual routine review',
      'Additional personalized follow-up',
    ],
    style: 'premium',
    action: 'Explore Premium',
  },
];

const categories = [
  {
    icon: '✿',
    title: 'Hair Assessment',
    subtitle: 'Understand your hair',
    href: '/assessment',
    style: 'sage',
  },
  {
    icon: '✧',
    title: 'Hair Manuals',
    subtitle: 'Personalized guidance',
    href: '#services',
    style: 'sand',
  },
  {
    icon: '♧',
    title: 'Hair Products',
    subtitle: 'Explore our collection',
    href: '/shop',
    style: 'sand',
  },
  {
    icon: '❧',
    title: 'Hair Education',
    subtitle: 'Learn about your hair',
    href: '#philosophy',
    style: 'sage',
  },
];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    tg?.ready();
    tg?.expand();

    fetch('/api/me', { headers: headers() })
      .then((r) => r.json())
      .then((data) => {
        if (!data.error && !data.unauthorized) {
          setProfile(data);
        }
      })
      .catch(() => {});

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
          <span className="eva-brand-copy">
            <b>Eva Organic</b>
            <small>Nature's Touch for Hair &amp; Skin</small>
          </span>
        </a>

        <div className="eva-header-actions">
          <a href="/profile" className="eva-account" aria-label="My account">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="8" r="3.5" />
              <path d="M5 20a7 7 0 0 1 14 0" />
            </svg>
          </a>
        </div>
      </header>

      {/* HERO */}
      <section className="eva-hero">
        <img
          src="/eva-organic-hero.jpg"
          alt="Natural hair-care campaign"
          className="eva-hero-image"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />

        <div className="eva-hero-overlay" />

        <div className="eva-hero-content">
          <span className="eva-hero-eyebrow">
            NATURAL HAIR · PERSONALIZED CARE
          </span>

          <h1>
            Understand Your Hair.
            <br />
            Love Your Routine.
          </h1>

          <p>
            Discover your hair's needs and build a thoughtful
            care routine guided by knowledge, consistency and nature.
          </p>

          <a href="/assessment" className="eva-primary-button">
            Start Free Hair Assessment
            <span>→</span>
          </a>

          <span className="eva-free-note">
            ✦ Free assessment · 0 ETB
          </span>
        </div>

        <div className="eva-hero-caption">
          CARE BEGINS WITH UNDERSTANDING
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="eva-intro">
        <span className="eva-eyebrow">WELCOME TO EVA ORGANIC</span>

        <h2>
          Your hair is unique.
          <br />
          Your care should be too.
        </h2>

        <p>
          Understanding your hair is the first step toward
          making informed choices and building a consistent routine.
        </p>
      </section>

      {/* DISCOVERY CARDS */}
      <section className="eva-discovery">
        <div className="eva-section-heading">
          <div>
            <span className="eva-eyebrow">EXPLORE</span>
            <h2>Discover Eva Organic</h2>
          </div>
        </div>

        <div className="eva-category-grid">
          {categories.map((item) => (
            <a
              href={item.href}
              className={`eva-category ${item.style}`}
              key={item.title}
            >
              <span className="eva-category-icon">{item.icon}</span>
              <span className="eva-category-title">{item.title}</span>
              <span className="eva-category-subtitle">{item.subtitle}</span>
              <span className="eva-category-arrow">↗</span>
            </a>
          ))}
        </div>
      </section>

      {/* SERVICES */}
      <section className="eva-section" id="services">
        <div className="eva-section-heading">
          <div>
            <span className="eva-eyebrow">PERSONALIZED HAIR CARE</span>
            <h2>Choose Your Journey</h2>
            <p>
              Begin with a free assessment. Explore the guidance
              that matches your needs.
            </p>
          </div>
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
                {service.style === 'journey' && (
                  <span className="eva-tag popular">12 WEEKS</span>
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

              <a href="/assessment" className="eva-service-button">
                {service.action}
                <span>→</span>
              </a>

              {service.price !== '0' && (
                <small className="eva-payment-note">
                  One-time payment
                </small>
              )}
            </article>
          ))}
        </div>
      </section>

      {/* PROCESS */}
      <section className="eva-process">
        <div className="eva-section-heading">
          <div>
            <span className="eva-eyebrow">OUR APPROACH</span>
            <h2>From Assessment to Guidance</h2>
            <p>
              A thoughtful process combining technology
              and human review.
            </p>
          </div>
        </div>

        <div className="eva-steps">
          <div className="eva-step">
            <span className="eva-step-number">01</span>
            <div>
              <h3>Share Your Hair Profile</h3>
              <p>
                Answer questions about your hair, scalp,
                habits and goals.
              </p>
            </div>
          </div>

          <div className="eva-step">
            <span className="eva-step-number">02</span>
            <div>
              <h3>Receive an Initial Assessment</h3>
              <p>
                Our system processes your answers and prepares
                an initial assessment.
              </p>
            </div>
          </div>

          <div className="eva-step">
            <span className="eva-step-number">03</span>
            <div>
              <h3>Human Review and Approval</h3>
              <p>
                A reviewer checks the proposed personalized
                guidance before it is shared.
              </p>
            </div>
          </div>

          <div className="eva-step">
            <span className="eva-step-number">04</span>
            <div>
              <h3>Follow Your Personal Routine</h3>
              <p>
                Access your plan and, where included,
                receive check-ins and private progress tracking.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="eva-testimonials">
        <div className="eva-section-heading">
          <div>
            <span className="eva-eyebrow">COMMUNITY &amp; TRUST</span>
            <h2>Real Experiences</h2>
            <p>
              Every hair journey is personal. We value the
              experiences our customers choose to share.
            </p>
          </div>
        </div>

        <div className="eva-testimonial-placeholder">
          <span className="eva-quote">“</span>
          <h3>Your story belongs here.</h3>
          <p>
            Genuine customer experiences will appear here
            with permission from the people who shared them.
          </p>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="eva-section" id="products">
        <div className="eva-section-heading eva-heading-row">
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
                <a href="/shop" className="eva-product-image">
                  {product.image_url ? (
                    <img src={product.image_url} alt={product.name} />
                  ) : (
                    <div className="eva-product-placeholder">
                      <span>❧</span>
                      <small>Eva Organic</small>
                    </div>
                  )}
                </a>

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
      <section className="eva-philosophy" id="philosophy">
        <span className="eva-eyebrow">OUR PHILOSOPHY</span>
        <h2>Nature. Knowledge. Consistent Care.</h2>
        <p>
          We bring together natural hair-care inspiration
          and educational guidance to help people make
          informed choices about their routines.
        </p>
        <a href="/assessment">
          Begin with your free assessment →
        </a>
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
        <p>Nature's Touch for Hair &amp; Skin</p>

        <div className="eva-footer-links">
          <a href="/assessment">Free Assessment</a>
          <a href="/shop">Shop</a>
          <a href="/profile">My Account</a>
        </div>

        <small>© {new Date().getFullYear()} Eva Organic</small>
      </footer>

      {/* BOTTOM NAVIGATION */}
      <nav className="eva-bottom-nav">
        <a href="/" className="active">
          <span>⌂</span>
          <small>Home</small>
        </a>
        <a href="/plan">
          <span>▤</span>
          <small>Plan</small>
        </a>
        <a href="/shop">
          <span>♧</span>
          <small>Shop</small>
        </a>
        <a href="/orders">
          <span>▣</span>
          <small>Orders</small>
        </a>
        <a href="/profile">
          <span>◉</span>
          <small>Profile</small>
        </a>
      </nav>

      <style jsx>{`
        .eva-home {
          --forest: #193b2b;
          --green: #52765a;
          --sage: #e7eee3;
          --cream: #faf8f1;
          --sand: #f1e9da;
          --gold: #b38d50;
          --ink: #25392c;
          --muted: #788276;
          max-width: 680px;
          min-height: 100vh;
          margin: 0 auto;
          padding: 12px 16px 105px;
          overflow: hidden;
          background: var(--cream);
          color: var(--ink);
        }

        a {
          -webkit-tap-highlight-color: transparent;
        }

        .eva-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 5px 0 17px;
        }

        .eva-brand {
          display: flex;
          align-items: center;
          gap: 11px;
          color: var(--forest);
          text-decoration: none;
        }

        .eva-logo {
          width: 53px;
          height: 53px;
          border-radius: 50%;
          object-fit: cover;
        }

        .eva-brand-copy {
          display: grid;
          gap: 3px;
        }

        .eva-brand-copy b {
          font-family: Georgia, serif;
          font-size: 20px;
        }

        .eva-brand-copy small {
          color: var(--muted);
          font-size: 9px;
        }

        .eva-account {
          display: grid;
          place-items: center;
          width: 43px;
          height: 43px;
          border-radius: 50%;
          background: var(--sage);
          color: var(--forest);
        }

        .eva-account svg {
          width: 22px;
          height: 22px;
        }

        .eva-hero {
          position: relative;
          isolation: isolate;
          display: flex;
          align-items: flex-end;
          min-height: 480px;
          overflow: hidden;
          border-radius: 22px;
          background:
            radial-gradient(circle at 75% 20%, #718d6c, transparent 42%),
            linear-gradient(145deg, #294c37, #102d21);
          color: white;
        }

        .eva-hero-image {
          position: absolute;
          z-index: -2;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center 30%;
        }

        .eva-hero-overlay {
          position: absolute;
          z-index: -1;
          inset: 0;
          background: linear-gradient(
            180deg,
            rgba(10, 30, 20, .04) 5%,
            rgba(10, 30, 20, .25) 37%,
            rgba(10, 30, 20, .94) 100%
          );
        }

        .eva-hero-content {
          width: 100%;
          padding: 24px 21px 27px;
        }

        .eva-hero-eyebrow {
          display: block;
          margin-bottom: 12px;
          color: #e4d6b5;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1.6px;
        }

        .eva-hero h1 {
          max-width: 390px;
          margin: 0 0 12px;
          font-family: Georgia, serif;
          font-size: clamp(32px, 8vw, 43px);
          line-height: 1.12;
          letter-spacing: -.8px;
          color: white;
        }

        .eva-hero-content p {
          max-width: 340px;
          margin: 0 0 19px;
          color: #e7ece4;
          font-size: 12px;
          line-height: 1.7;
        }

        .eva-primary-button {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 13px;
          width: fit-content;
          max-width: 100%;
          padding: 15px 17px;
          border-radius: 12px;
          background: #e8d8b5;
          color: #203d2b;
          font-size: 12px;
          font-weight: 800;
          text-decoration: none;
          box-shadow: 0 6px 18px rgba(0,0,0,.13);
        }

        .eva-primary-button span {
          font-size: 19px;
        }

        .eva-free-note {
          display: block;
          margin-top: 12px;
          color: #f0e6d2;
          font-size: 10px;
        }

        .eva-hero-caption {
          position: absolute;
          top: 15px;
          right: 14px;
          color: white;
          font-size: 8px;
          letter-spacing: 1px;
          opacity: .8;
        }

        .eva-eyebrow {
          display: block;
          margin-bottom: 8px;
          color: #7b8c70;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1.5px;
          line-height: 1.5;
        }

        .eva-intro {
          padding: 39px 10px 24px;
          text-align: center;
        }

        .eva-intro h2,
        .eva-section-heading h2,
        .eva-philosophy h2 {
          margin: 0 0 10px;
          color: var(--forest);
          font-family: Georgia, serif;
          font-size: 25px;
          line-height: 1.24;
        }

        .eva-intro p,
        .eva-section-heading p {
          max-width: 470px;
          margin: 0;
          color: var(--muted);
          font-size: 11px;
          line-height: 1.7;
        }

        .eva-discovery,
        .eva-section,
        .eva-testimonials {
          margin: 28px 0;
        }

        .eva-section-heading {
          margin-bottom: 15px;
        }

        .eva-section-heading h2 {
          font-size: 23px;
        }

        .eva-section-heading p {
          margin-top: 5px;
        }

        .eva-category-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
        }

        .eva-category {
          position: relative;
          display: flex;
          min-height: 122px;
          flex-direction: column;
          justify-content: center;
          padding: 14px;
          border-radius: 15px;
          text-decoration: none;
          color: var(--forest);
        }

        .eva-category.sage {
          background: #e7eee2;
        }

        .eva-category.sand {
          background: #f1e9da;
        }

        .eva-category-icon {
          margin-bottom: 9px;
          font-size: 23px;
          color: var(--green);
        }

        .eva-category-title {
          font-size: 12px;
          font-weight: 800;
        }

        .eva-category-subtitle {
          margin-top: 4px;
          color: var(--muted);
          font-size: 9px;
        }

        .eva-category-arrow {
          position: absolute;
          top: 13px;
          right: 13px;
          font-size: 15px;
          color: #7b8c70;
        }

        .eva-heading-row {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 8px;
        }

        .eva-see-all {
          flex-shrink: 0;
          padding-bottom: 5px;
          color: var(--green);
          font-size: 10px;
          font-weight: 800;
          text-decoration: none;
        }

        .eva-services {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 11px;
        }

        .eva-service {
          display: flex;
          min-width: 0;
          flex-direction: column;
          padding: 14px 12px;
          border: 1px solid #e8e9df;
          border-radius: 16px;
          background: white;
        }

        .eva-service.free,
        .eva-service.journey {
          background: #eaf0e5;
          border-color: #dfe8d9;
        }

        .eva-service.premium {
          background: #f2ecdf;
          border-color: #e9dfcd;
        }

        .eva-service-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 11px;
        }

        .eva-number {
          color: #8a9a80;
          font-family: Georgia, serif;
          font-size: 19px;
        }

        .eva-tag {
          padding: 5px 7px;
          border-radius: 20px;
          background: var(--forest);
          color: white;
          font-size: 8px;
          font-weight: 800;
        }

        .eva-tag.popular {
          background: #b18b50;
        }

        .eva-service h3 {
          min-height: 37px;
          margin: 0 0 8px;
          color: var(--forest);
          font-family: Georgia, serif;
          font-size: 15px;
          line-height: 1.25;
        }

        .eva-price {
          color: var(--forest);
          font-size: 22px;
          font-weight: 800;
        }

        .eva-price small {
          font-size: 9px;
        }

        .eva-service-description {
          min-height: 46px;
          margin: 7px 0 12px;
          color: var(--muted);
          font-size: 9px;
          line-height: 1.55;
        }

        .eva-service-divider {
          height: 1px;
          margin-bottom: 12px;
          background: rgba(70,90,65,.15);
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
          flex-shrink: 0;
          color: var(--green);
          font-weight: 900;
        }

        .eva-service-button {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 5px;
          margin-top: auto;
          padding: 11px 9px;
          border-radius: 9px;
          background: var(--forest);
          color: white;
          font-size: 9px;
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
          font-size: 8px;
        }

        .eva-process {
          margin: 32px -16px;
          padding: 27px 20px;
          background: #eaf0e6;
        }

        .eva-steps {
          display: grid;
          gap: 19px;
          margin-top: 22px;
        }

        .eva-step {
          display: flex;
          align-items: flex-start;
          gap: 13px;
        }

        .eva-step-number {
          display: grid;
          flex-shrink: 0;
          place-items: center;
          width: 37px;
          height: 37px;
          border-radius: 50%;
          background: white;
          color: var(--forest);
          font-family: Georgia, serif;
          font-size: 14px;
        }

        .eva-step h3 {
          margin: 1px 0 5px;
          color: var(--forest);
          font-size: 12px;
        }

        .eva-step p {
          margin: 0;
          color: var(--muted);
          font-size: 10px;
          line-height: 1.6;
        }

        .eva-testimonial-placeholder {
          padding: 24px 18px;
          border: 1px dashed #cbd5c3;
          border-radius: 16px;
          background: #f1f2e9;
          text-align: center;
        }

        .eva-quote {
          color: #a18a5d;
          font-family: Georgia, serif;
          font-size: 38px;
        }

        .eva-testimonial-placeholder h3 {
          margin: 4px 0 8px;
          color: var(--forest);
          font-family: Georgia, serif;
          font-size: 18px;
        }

        .eva-testimonial-placeholder p {
          max-width: 370px;
          margin: auto;
          color: var(--muted);
          font-size: 10px;
          line-height: 1.6;
        }

        .eva-products {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 11px;
        }

        .eva-product {
          overflow: hidden;
          border: 1px solid #e8e9df;
          border-radius: 15px;
          background: white;
        }

        .eva-product-image {
          display: block;
          height: 145px;
          overflow: hidden;
          background: #eaf0e5;
        }

        .eva-product-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .eva-product-placeholder {
          display: grid;
          width: 100%;
          height: 100%;
          place-content: center;
          text-align: center;
          color: var(--green);
        }

        .eva-product-placeholder span {
          font-size: 32px;
        }

        .eva-product-placeholder small {
          font-size: 9px;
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
          font-size: 11px;
          line-height: 1.4;
        }

        .eva-product-info b {
          display: block;
          color: var(--forest);
          font-size: 11px;
        }

        .eva-product-info a {
          display: inline-block;
          margin-top: 9px;
          color: var(--green);
          font-size: 9px;
          font-weight: 800;
          text-decoration: none;
        }

        .eva-empty-shop {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px;
          border-radius: 15px;
          background: white;
          color: var(--ink);
          text-decoration: none;
        }

        .eva-empty-shop > span:first-child {
          color: var(--green);
          font-size: 28px;
        }

        .eva-empty-shop > span:last-child {
          margin-left: auto;
        }

        .eva-empty-shop b {
          font-size: 12px;
        }

        .eva-empty-shop p {
          margin: 4px 0 0;
          color: var(--muted);
          font-size: 10px;
        }

        .eva-philosophy {
          padding: 27px 19px;
          border-radius: 18px;
          background: #e7eee2;
          text-align: center;
        }

        .eva-philosophy h2 {
          font-size: 24px;
        }

        .eva-philosophy p {
          color: #6e7c6d;
          font-size: 10px;
          line-height: 1.7;
        }

        .eva-philosophy a {
          display: inline-block;
          margin-top: 9px;
          color: var(--forest);
          font-size: 10px;
          font-weight: 800;
          text-decoration: none;
        }

        .eva-staff {
          display: grid;
          gap: 9px;
          margin-top: 20px;
          padding: 14px;
          border-radius: 13px;
          background: #eaf0e5;
          font-size: 11px;
        }

        .eva-staff a {
          color: var(--forest);
          text-decoration: none;
        }

        .eva-footer {
          display: grid;
          justify-items: center;
          gap: 7px;
          padding: 28px 0 12px;
          text-align: center;
        }

        .eva-footer img {
          width: 49px;
          height: 49px;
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
          font-size: 9px;
        }

        .eva-footer-links {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 16px;
          margin: 12px 0;
        }

        .eva-footer a {
          color: var(--green);
          font-size: 9px;
          font-weight: 700;
          text-decoration: none;
        }

        .eva-footer > small {
          color: var(--muted);
          font-size: 8px;
        }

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
          padding: 5px 9px;
          border-radius: 12px;
          color: #829084;
          text-decoration: none;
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
          background: #eaf0e5;
          color: var(--forest);
        }

        @media (max-width: 360px) {
          .eva-home {
            padding-left: 12px;
            padding-right: 12px;
          }

          .eva-hero {
            min-height: 440px;
          }

          .eva-hero-content {
            padding: 20px 16px 23px;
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
