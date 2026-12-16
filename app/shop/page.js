
'use client';

import { useEffect, useState } from 'react';

export default function Shop() {
  const [result, setResult] = useState(null);
  const [cart, setCart] = useState({});
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.Telegram?.WebApp?.ready();

    const initData = window.Telegram?.WebApp?.initData || '';

    fetch('/api/products', {
      headers: {
        'x-init-data': initData,
        'content-type': 'application/json',
      },
      cache: 'no-store',
    })
      .then(async (r) => {
        const data = await r.json();

        if (!r.ok) {
          throw new Error(data.error || `API error: ${r.status}`);
        }

        setResult(data);
      })
      .catch((e) => setErr(e.message))
      .finally(() => setLoading(false));
  }, []);

  const products = result?.active_products || result?.products || [];

  const add = (id) => {
    setCart((p) => ({ ...p, [id]: (p[id] || 0) + 1 }));
  };

  const count = Object.values(cart).reduce((a, b) => a + b, 0);

  const checkout = () => {
    sessionStorage.setItem('eva_cart', JSON.stringify(cart));
    location.href = '/shop/checkout';
  };

  return (
    <main>
      <header>
        <h1>Eva Organic Shop</h1>
        <p>Hair care essentials, selected with care.</p>
      </header>

      <div className="shophead">
        <h2>Shop products</h2>
        <a className="buttonlink" href="/shop/checkout">
          Cart ({count})
        </a>
      </div>

      {loading && <p>Loading products...</p>}
      {err && <p>SHOP ERROR: {err}</p>}

      {result && (
        <p>
          All products: {result.all_count ?? 'N/A'} |
          Active products: {result.active_count ?? 'N/A'}
        </p>
      )}

      <section className="products">
        {products.map((p) => (
          <article className="product" key={p.id}>
            {p.image_url ? (
              <img src={p.image_url} alt={p.name} />
            ) : (
              <div className="productplaceholder">Eva Organic</div>
            )}

            <small>{p.category}</small>
            <h3>{p.name}</h3>
            <p>{p.description}</p>
            <b>{Number(p.price_etb).toLocaleString()} ETB</b>
            <small>{p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}</small>

            <button disabled={!p.stock} onClick={() => add(p.id)}>
              Add to cart
            </button>
          </article>
        ))}
      </section>

      <button disabled={!count} onClick={checkout}>
        Continue to checkout ({count})
      </button>
    </main>
  );
}
