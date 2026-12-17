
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

  const [paymentMethod, setPaymentMethod] = useState('cash_on_delivery');
  const [pendingPayment, setPendingPayment] = useState(null);
  const [proofFile, setProofFile] = useState(null);

  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    window.Telegram?.WebApp?.ready();

    try {
      setCart(JSON.parse(sessionStorage.getItem('eva_cart') || '{}'));

      const savedPayment = sessionStorage.getItem('eva_pending_payment');

      if (savedPayment) {
        setPendingPayment(JSON.parse(savedPayment));
      }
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
    if (pendingPayment) {
      setMsg('Please complete the existing payment first.');
      return;
    }

    if (!items.length) {
      setMsg('Your cart is empty.');
      return;
    }

    if (
      !form.customer_name.trim() ||
      !form.phone.trim() ||
      !form.delivery_address.trim()
    ) {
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
          payment_method: paymentMethod,
          items: items.map(({ id, quantity }) => ({ id, quantity })),
        }),
      });

      const d = await r.json();

      if (!r.ok) {
        throw new Error(d.error || 'Order failed.');
      }

      sessionStorage.removeItem('eva_cart');
      setCart({});

      if (paymentMethod === 'telebirr') {
        const payment = {
          order_id: d.order_id,
          total_etb: Number(d.total_etb),
        };

        sessionStorage.setItem(
          'eva_pending_payment',
          JSON.stringify(payment)
        );

        setPendingPayment(payment);
        setMsg('');
      } else {
        setMsg(
          `Order placed! Reference: ${d.order_id}. Total: ${Number(
            d.total_etb
          ).toLocaleString()} ETB. Payment: Cash on Delivery.`
        );
      }
    } catch (e) {
      setMsg(e.message);
    } finally {
      setSending(false);
    }
  };

  const uploadProof = async () => {
    if (!pendingPayment || !proofFile) {
      setMsg('Please select your payment screenshot.');
      return;
    }

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ];

    if (!allowedTypes.includes(proofFile.type)) {
      setMsg('Only JPG, PNG, and WEBP images are allowed.');
      return;
    }

    if (proofFile.size > 2 * 1024 * 1024) {
      setMsg('Screenshot must be smaller than 2 MB.');
      return;
    }

    setUploading(true);
    setMsg('Uploading payment screenshot…');

    try {
      const data = new FormData();
      data.append('order_id', pendingPayment.order_id);
      data.append('file', proofFile);

      const r = await fetch('/api/orders/payment-proof', {
        method: 'POST',
        headers: {
          'x-init-data': window.Telegram?.WebApp?.initData || '',
        },
        body: data,
      });

      const result = await r.json();

      if (!r.ok) {
        throw new Error(result.error || 'Screenshot upload failed.');
      }

      sessionStorage.removeItem('eva_pending_payment');
      setPendingPayment(null);
      setProofFile(null);

      setMsg(
        `Payment screenshot submitted! Order reference: ${pendingPayment.order_id}. Please wait for payment verification.`
      );
    } catch (e) {
      setMsg(e.message);
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return <main><p>Loading your cart…</p></main>;
  }

  return (
    <main className="checkoutpage">
      <button
        className="detailback"
        onClick={() => window.location.href = '/shop'}
      >
        ← Continue shopping
      </button>

      <h1>Your Shopping Cart</h1>
      <p className="muted">
        Review your items before placing your order.
      </p>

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
                  disabled={quantity <= 1 || !!pendingPayment}
                >
                  −
                </button>

                <strong>{quantity}</strong>

                <button
                  onClick={() => updateQuantity(id, 1)}
                  disabled={
                    quantity >= Number(product.stock) ||
                    !!pendingPayment
                  }
                >
                  +
                </button>
              </div>

              <button
                className="cartremove"
                onClick={() => removeItem(id)}
                disabled={!!pendingPayment}
              >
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

      {!pendingPayment && (
        <section className="card">
          <h2>Delivery details</h2>

          <input
            placeholder="Full name"
            value={form.customer_name}
            onChange={(e) =>
              setForm({ ...form, customer_name: e.target.value })
            }
          />

          <input
            placeholder="Phone number"
            value={form.phone}
            onChange={(e) =>
              setForm({ ...form, phone: e.target.value })
            }
          />

          <textarea
            placeholder="Delivery address / area"
            rows="3"
            value={form.delivery_address}
            onChange={(e) =>
              setForm({ ...form, delivery_address: e.target.value })
            }
          />

          <h2>Payment method</h2>

          <label>
            <input
              type="radio"
              name="payment"
              value="cash_on_delivery"
              checked={paymentMethod === 'cash_on_delivery'}
              onChange={() => setPaymentMethod('cash_on_delivery')}
            />
            Cash on Delivery
          </label>

          <label>
            <input
              type="radio"
              name="payment"
              value="telebirr"
              checked={paymentMethod === 'telebirr'}
              onChange={() => setPaymentMethod('telebirr')}
            />
            Telebirr
          </label>

          <button
            onClick={submit}
            disabled={!items.length || sending}
          >
            {sending
              ? 'Placing order…'
              : `Place order · ${total.toLocaleString()} ETB`}
          </button>
        </section>
      )}

      {pendingPayment && (
        <section className="card">
          <h2>Complete Telebirr payment</h2>

          <p>Your order has been created successfully.</p>

          <p><strong>Order reference:</strong></p>
          <p>{pendingPayment.order_id}</p>

          <p><strong>Amount to pay:</strong></p>
          <h2>
            {pendingPayment.total_etb.toLocaleString()} ETB
          </h2>

          <div className="card">
            <p><strong>Telebirr account name</strong></p>
            <h3>Kelemua Rahmeto</h3>

            <p><strong>Telebirr number</strong></p>
            <h2>0912735222</h2>
          </div>

          <p>
            Transfer the exact order amount to this Telebirr account.
            Then upload your payment screenshot below.
          </p>

          <label>
            Payment screenshot (JPG, PNG or WEBP, max 2 MB)
          </label>

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              setProofFile(e.target.files?.[0] || null);
              setMsg('');
            }}
          />

          <button
            onClick={uploadProof}
            disabled={!proofFile || uploading}
          >
            {uploading ? 'Uploading…' : 'Submit payment screenshot'}
          </button>
        </section>
      )}

      {msg && (
        <section className="card">
          <p>{msg}</p>
        </section>
      )}
    </main>
  );
}
