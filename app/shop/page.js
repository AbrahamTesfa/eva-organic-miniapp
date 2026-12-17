
'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';

export default function Shop() {
  const [items, setItems] = useState([]);
  const [cart, setCart] = useState({});
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('newest');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadProducts = useCallback(async (manual = false) => {
    if (manual) setRefreshing(true);
    else setLoading(true);

    setErr('');

    try {
      const initData = window.Telegram?.WebApp?.initData || '';

      const response = await fetch(`/api/products?t=${Date.now()}`, {
        headers: {
          'x-init-data': initData,
          'content-type': 'application/json',
        },
        cache: 'no-store',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Could not load products.');
      }

      setItems(data.products || []);
    } catch (error) {
      setErr(error.message || 'Could not load shop.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    window.Telegram?.WebApp?.ready();

    loadProducts();

    const handleFocus = () => loadProducts(true);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        loadProducts(true);
      }
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [loadProducts]);

  const categories = useMemo(() => [
    'All',
    ...new Set(
      items.map((p) => p.category?.trim()).filter(Boolean)
    ),
  ], [items]);

  const filteredItems = useMemo(() => {
    let result = [...items];

    if (category !== 'All') {
      result = result.filter(
        (p) => p.category?.trim() === category
      );
    }

    if (search.trim()) {
      const term = search.trim().toLowerCase();

      result = result.filter((p) =>
        `${p.name || ''} ${p.description || ''} ${p.category || ''}`
          .toLowerCase()
          .includes(term)
      );
    }

    if (sort === 'price-low') {
      result.sort((a, b) => Number(a.price_etb) - Number(b.price_etb));
    }

    if (sort === 'price-high') {
      result.sort((a, b) => Number(b.price_etb) - Number(a.price_etb));
    }

    if (sort === 'name') {
      result.sort((a, b) =>
        (a.name || '').localeCompare(b.name || '')
      );
    }

    return result;
  }, [items, category, search, sort]);

  const add = (id) => {
    setCart((p) => ({
      ...p,
      [id]: (p[id] || 0) + 1,
    }));
  };

  const count = Object.values(cart).reduce((a, b) => a + b, 0);

  const checkout = () => {
    sessionStorage.setItem('eva_cart', JSON.stringify(cart));
    location.href = '/shop/checkout';
  };

  return (
    <main className="storefront">
      <header className="storeheader">
        <span className="storeeyebrow">EVA ORGANIC COLLECTION</span>
        <h1>Find your hair essentials.</h1>
        <p>Thoughtfully selected care for your hair.</p>
      </header>

      <div className="shophead">
        <div>
          <h2>Shop products</h2>
          <small>{items.length} products available</small>
  <small>
  Debug stock: {
    items.find(p => p.id === 'e4cd5489-e522-4a7f-b1c0-187e2838d046')?.stock
    ?? 'Product not found'
  }
</small>
        </div>

        <div>
          <button
            type="button"
            className="secondary"
            onClick={() => loadProducts(true)}
            disabled={refreshing}
          >
            {refreshing ? 'Refreshing...' : '↻ Refresh'}
          </button>

          <a className="buttonlink" href="/shop/checkout">
            Cart ({count})
          </a>
        </div>
      </div>

      <div className="storesearch">
        <span aria-hidden="true">⌕</span>
        <input
          type="search"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search products"
        />
        {search && (
          <button
            type="button"
            className="clearsearch"
            onClick={() => setSearch('')}
          >
            ×
          </button>
        )}
      </div>

      <div className="storetools">
        <div className="categorylist">
          {categories.map((item) => (
            <button
              type="button"
              key={item}
              className={`categorychip ${category === item ? 'selected' : ''}`}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="sortrow">
          <span>{filteredItems.length} results</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort products"
          >
            <option value="newest">Newest</option>
            <option value="price-low">Price: Low to high</option>
            <option value="price-high">Price: High to low</option>
            <option value="name">Name: A to Z</option>
          </select>
        </div>
      </div>

      {loading && <p className="storemessage">Loading products...</p>}
      {err && <p className="storemessage storeerror">{err}</p>}

      {!loading && !err && filteredItems.length === 0 && (
        <div className="storeempty">
          <span>⌕</span>
          <h3>No products found</h3>
          <p>Try another search or category.</p>
          <button
            type="button"
            className="secondary"
            onClick={() => {
              setSearch('');
              setCategory('All');
            }}
          >
            Clear filters
          </button>
        </div>
      )}

      <section className="products">
        {filteredItems.map((p) => (
          <article className="product" key={p.id}>
            {p.image_url ? (
              <img src={p.image_url} alt={p.name} loading="lazy" />
            ) : (
              <div className="productplaceholder">Eva Organic</div>
            )}

            <small>{p.category}</small>
            <h3>{p.name}</h3>
            <a className="productlink" href={`/shop/product/${p.id}`}>
              View details →
            </a>
            <p>{p.description}</p>
            <b>{Number(p.price_etb).toLocaleString()} ETB</b>

            <small>
              {p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}
            </small>

            <button
              disabled={!p.stock}
              onClick={() => add(p.id)}
            >
              {cart[p.id] ? `Add more (${cart[p.id]})` : 'Add to cart'}
            </button>
          </article>
        ))}
      </section>

      {count > 0 && (
        <button className="storecheckout" onClick={checkout}>
          View cart · {count} items
        </button>
      )}
    </main>
  );
}
