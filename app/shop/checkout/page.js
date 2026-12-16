
'use client';

import { useEffect, useMemo, useState } from 'react';

const headers = () => ({
  'x-init-data': window.Telegram?.WebApp?.initData || '',
  'content-type': 'application/json',
});

export default function Checkout() {
  const [cart, setCart] = useState({});
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    customer_name: '',
    phone: '',
    delivery_address: '',
  });
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    window.Telegram?.WebApp?.ready();

    try {
      setCart(JSON.parse(sessionStorage.getItem('eva_cart') || '{}'));
    } catch {
      setCart({});
    }

    fetch('/api/products', {
      headers: headers(),
      cache: 'no-store',
    })
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || 'Could not load products.');
        setProducts(d.products || []);
      })
      .catch((e) => setMsg(e.message))
      .finally(() => setLoading(false));
  }, []);

  const saveCart = (next) => {
    setCart(next);
    sessionStorage.setItem('eva_cart', JSON.stringify(next));
    setMsg('');
  };

  const items = useMemo(() => {
    return Object.entries(cart)
      .map(([id, quantity]) => ({
        id,
        quantity: Number(quantity),
        product: products.find((p) => p.id === id),
      }))
      .filter((x) => x.quantity > 0 && x.product);
  }, [cart, products]);

  const total = items.reduce(
    (sum, x) => sum + Number(x.product.price_etb) * x.quantity,
    0
  );

  const updateQuantity = (id, change) => {
    const product = products.find((p) => p.id === id);
    if (!product) return;

    const current = Number(cart[id] || 0);
    const nextQuantity = Math.max(
      0,
      Math.min(Number(product.stock), current + change)
    );

    const next = { ...cart };

    if (nextQuantity === 0) {
      delete next[id];
    } else {
      next[id] = nextQuantity;
    }

    saveCart(next);
  };

  const removeItem = (id) => {
    const next = { ...cart };
    delete next[id];
    saveCart(next);
  };

  const submit = async () => {
    if (!items.length) {
      setMsg('Your cart is empty.');
      return;
    }

    if (!form.customer_name.trim() || !form.phone.trim() || !form.delivery_address.trim()) {
      setMsg('Please complete all delivery details.');
      return;
    }

    for (const item of items) {
      if (item.quantity > Number(item.product.stock)) {
        setMsg(`${item.product.name} does not have enough stock.`);
        return;
      }
    }

    setSending(true);
    setMsg('Placing your order…');

    try {
      const r = await fetch('/api/orders', {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify({
          ...form,
          items: items.map(({ id, quantity }) => ({ id, quantity })),
        }),
      });

      const d = await r.json();

      if (!r.ok) throw new Error(d.error || 'Order failed.');

      sessionStorage.removeItem('eva_cart');
      setCart({});
      setMsg(
        `Order placed! Reference: ${d.order_id}. Total: ${Number(d.total_etb).toLocaleString()} ETB. Payment: cash on delivery.`
      );
    } catch (e) {
      setMsg(e.message);
    } finally {
      setSending(false);
    }
  };

  if (loading) return <main><p>Loading your cart…</p></main>;

  return (
    <main className="checkoutpage">
      <button className="detailback" onClick={() => window.location.href = '/shop'}>
        ← Continue shopping
      </button>

      <h1>Your Shopping Cart</h1>
      <p className="muted">Review your items before placing your order.</p>

      <section className="card">
        <h2>Cart items ({items.length})</h2>

        {!items.length && (
          <p>Your cart is empty. Visit the shop to add products.</p>
        )}

        {items.map(({ id, quantity, product }) => (
          <div className="cartitem" key={id}>
            <div className="cartimage">
              {product.image_url ? (
                <img src={product.image_url} alt={product.name} />
              ) : (
                <span>Eva Organic</span>
              )}
            </div>

            <div className="cartinfo">
              <strong>{product.name}</strong>
              <p>{Number(product.price_etb).toLocaleString()} ETB each</p>

              <div className="cartquantity">
                <button
                  onClick={() => updateQuantity(id, -1)}
                  disabled={quantity <= 1}
                >−</button>

                <strong>{quantity}</strong>

                <button
                  onClick={() => updateQuantity(id, 1)}
                  disabled={quantity >= Number(product.stock)}
                >+</button>
              </div>

              <button className="cartremove" onClick={() => removeItem(id)}>
                Remove
              </button>
            </div>

            <strong className="cartsubtotal">
              {(Number(product.price_etb) * quantity).toLocaleString()} ETB
            </strong>
          </div>
        ))}

        <div className="carttotal">
          <span>Order total</span>
          <strong>{total.toLocaleString()} ETB</strong>
        </div>
      </section>

      <section className="card">
        <h2>Delivery details</h2>

        <input
          placeholder="Full name"
          value={form.customer_name}
          onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
        />

        <input
          placeholder="Phone number"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />

        <textarea
          placeholder="Delivery address / area"
          rows="3"
          value={form.delivery_address}
          onChange={(e) => setForm({ ...form, delivery_address: e.target.value })}
        />

        <p className="muted">
          Payment method: Cash on delivery. Online payment is not connected yet.
        </p>

        <button
          onClick={submit}
          disabled={!items.length || sending}
        >
          {sending ? 'Placing order…' : `Place order · ${total.toLocaleString()} ETB`}
        </button>

        {msg && <p className="card">{msg}</p>}
      </section>
    </main>
  );
}
