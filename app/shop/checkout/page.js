
'use client';

import { useEffect, useMemo, useState } from 'react';

const authHeaders = () => ({
  'x-init-data': window.Telegram?.WebApp?.initData || '',
});

const jsonHeaders = () => ({
  ...authHeaders(),
  'content-type': 'application/json',
});

async function readApiResponse(response) {
  const text = await response.text();
  const contentType = response.headers.get('content-type') || '';

  try {
    return {
      data: JSON.parse(text),
      text,
      contentType,
      status: response.status,
    };
  } catch {
    throw new Error(
      `Server returned invalid JSON. HTTP ${response.status}. Content-Type: ${contentType}. Response: ${text.slice(0, 250)}`
    );
  }
}

export default function Checkout() {
  const [cart, setCart] = useState({});
  const [products, setProducts] = useState([]);

  const [form, setForm] = useState({
    customer_name: '',
    phone: '',
    delivery_address: '',
  });

  const [paymentMethod, setPaymentMethod] = useState('cash_on_delivery');

  // New checkout screenshot state
  const [proofFile, setProofFile] = useState(null);
  const [proofPath, setProofPath] = useState('');
  const [proofUploaded, setProofUploaded] = useState(false);

  // Keep support for customers with an older pending order
  const [pendingPayment, setPendingPayment] = useState(null);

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
    } catch (error) {
      console.error('[CHECKOUT] Session storage error:', error);
      setCart({});
    }

    fetch('/api/products', {
      headers: authHeaders(),
      cache: 'no-store',
    })
      .then(async (response) => {
        const { data } = await readApiResponse(response);

        if (!response.ok) {
          throw new Error(data.error || 'Could not load products.');
        }

        setProducts(data.products || []);
      })
      .catch((error) => {
        console.error('[CHECKOUT] Product loading error:', error);
        setMsg(error.message);
      })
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

    // A changed cart requires a fresh payment screenshot.
    setProofPath('');
    setProofUploaded(false);
  };

  const removeItem = (id) => {
    const next = { ...cart };
    delete next[id];

    saveCart(next);

    setProofPath('');
    setProofUploaded(false);
  };

  // Upload screenshot before creating a new order.
  const uploadProof = async () => {
    if (uploading || sending) return;

    if (!proofFile) {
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

    if (proofFile.size === 0 || proofFile.size > 2 * 1024 * 1024) {
      setMsg('Screenshot must be larger than 0 and no more than 2 MB.');
      return;
    }

    setUploading(true);
    setMsg('Uploading payment screenshot…');

    try {
      const data = new FormData();

      data.append('file', proofFile);

      // Existing orders from the previous checkout flow
      if (pendingPayment?.order_id) {
        data.append('order_id', pendingPayment.order_id);
      }

      const response = await fetch('/api/orders/payment-proof', {
        method: 'POST',
        headers: authHeaders(),
        body: data,
        cache: 'no-store',
      });

      const responseInfo = await readApiResponse(response);

      if (!response.ok) {
        throw new Error(
          responseInfo.data.error || 'Screenshot upload failed.'
        );
      }

      if (!responseInfo.data.ok) {
        throw new Error('Server did not confirm screenshot upload.');
      }

      // Complete an older pending order
      if (pendingPayment?.order_id) {
        sessionStorage.removeItem('eva_pending_payment');
        setPendingPayment(null);
        setProofFile(null);

        setMsg(
          `Payment screenshot submitted for order ${pendingPayment.order_id}. Please wait for verification.`
        );

        return;
      }

      // Save the temporary path for the new checkout flow
      if (!responseInfo.data.proof_path) {
        throw new Error('Server did not return the uploaded screenshot path.');
      }

      setProofPath(responseInfo.data.proof_path);
      setProofUploaded(true);

      setMsg('Screenshot uploaded successfully. You can now place your order.');

    } catch (error) {
      console.error('[PAYMENT PROOF] Upload failed:', error);
      setMsg(error.message);
    } finally {
      setUploading(false);
    }
  };

  const submit = async () => {
    if (sending || uploading) return;

    if (pendingPayment) {
      setMsg('Please complete your existing payment first.');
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

    if (paymentMethod === 'telebirr' && !proofPath) {
      setMsg('Please upload your Telebirr screenshot before placing your order.');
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
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: jsonHeaders(),
        body: JSON.stringify({
          ...form,
          payment_method: paymentMethod,
          proof_path: paymentMethod === 'telebirr' ? proofPath : null,
          items: items.map(({ id, quantity }) => ({
            id,
            quantity,
          })),
        }),
        cache: 'no-store',
      });

      const { data } = await readApiResponse(response);

      if (!response.ok) {
        throw new Error(data.error || `Order failed. HTTP ${response.status}`);
      }

      if (!data.order_id || !Number.isFinite(Number(data.total_etb))) {
        throw new Error('Order API returned incomplete order information.');
      }

      sessionStorage.removeItem('eva_cart');
      sessionStorage.removeItem('eva_pending_payment');

      setCart({});
      setProofPath('');
      setProofUploaded(false);
      setProofFile(null);

      if (paymentMethod === 'telebirr') {
        setMsg(
          `Order placed successfully! Reference: ${data.order_id}. Total: ${Number(
            data.total_etb
          ).toLocaleString()} ETB. Your payment screenshot has been submitted and is awaiting verification.`
        );
      } else {
        setMsg(
          `Order placed! Reference: ${data.order_id}. Total: ${Number(
            data.total_etb
          ).toLocaleString()} ETB. Payment: Cash on Delivery.`
        );
      }

    } catch (error) {
      console.error('[CHECKOUT] Order error:', error);
      setMsg(error.message);
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <main>
        <p>Loading your cart…</p>
      </main>
    );
  }

  return (
    <main className="checkoutpage">
      <button
        className="detailback"
        onClick={() => {
          window.location.href = '/shop';
        }}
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

              <p>
                {Number(product.price_etb).toLocaleString()} ETB each
              </p>

              <div className="cartquantity">
                <button
                  onClick={() => updateQuantity(id, -1)}
                  disabled={quantity <= 1}
                >
                  −
                </button>

                <strong>{quantity}</strong>

                <button
                  onClick={() => updateQuantity(id, 1)}
                  disabled={quantity >= Number(product.stock)}
                >
                  +
                </button>
              </div>

              <button
                className="cartremove"
                onClick={() => removeItem(id)}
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

      {pendingPayment ? (
        <section className="card">
          <h2>Complete previous Telebirr payment</h2>

          <p>
            You have an existing order awaiting its payment screenshot.
          </p>

          <p><strong>Order reference:</strong></p>
          <p>{pendingPayment.order_id}</p>

          <h2>
            {Number(pendingPayment.total_etb).toLocaleString()} ETB
          </h2>

          <p><strong>Telebirr account name:</strong></p>
          <h3>Kelemua Rahmeto</h3>

          <p><strong>Telebirr number:</strong></p>
          <h2>0912735222</h2>

          <p>Upload the screenshot for this existing order.</p>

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
      ) : (
        <section className="card">
          <h2>Delivery details</h2>

          <input
            placeholder="Full name"
            value={form.customer_name}
            onChange={(e) =>
              setForm({
                ...form,
                customer_name: e.target.value,
              })
            }
          />

          <input
            placeholder="Phone number"
            value={form.phone}
            onChange={(e) =>
              setForm({
                ...form,
                phone: e.target.value,
              })
            }
          />

          <textarea
            placeholder="Delivery address / area"
            rows="3"
            value={form.delivery_address}
            onChange={(e) =>
              setForm({
                ...form,
                delivery_address: e.target.value,
              })
            }
          />

          <h2>Payment method</h2>

          <label>
            <input
              type="radio"
              name="payment"
              value="cash_on_delivery"
              checked={paymentMethod === 'cash_on_delivery'}
              onChange={() => {
                setPaymentMethod('cash_on_delivery');
                setMsg('');
              }}
            />
            Cash on Delivery
          </label>

          <label>
            <input
              type="radio"
              name="payment"
              value="telebirr"
              checked={paymentMethod === 'telebirr'}
              onChange={() => {
                setPaymentMethod('telebirr');
                setMsg('');
              }}
            />
            Telebirr
          </label>

          {paymentMethod === 'telebirr' && (
            <div className="card">
              <h2>Telebirr payment</h2>

              <p>
                Transfer the exact amount below before placing your order.
              </p>

              <p><strong>Amount to pay:</strong></p>
              <h2>{total.toLocaleString()} ETB</h2>

              <p><strong>Telebirr account name:</strong></p>
              <h3>Kelemua Rahmeto</h3>

              <p><strong>Telebirr number:</strong></p>
              <h2>0912735222</h2>

              <p>
                After transferring, upload your payment screenshot below.
                Your order will only be created after the screenshot uploads
                successfully.
              </p>

              <label>
                Payment screenshot (JPG, PNG or WEBP, max 2 MB)
              </label>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  setProofFile(e.target.files?.[0] || null);
                  setProofPath('');
                  setProofUploaded(false);
                  setMsg('');
                }}
              />

              <button
                type="button"
                onClick={uploadProof}
                disabled={!proofFile || uploading || proofUploaded}
              >
                {uploading
                  ? 'Uploading…'
                  : proofUploaded
                    ? 'Screenshot uploaded ✓'
                    : 'Upload payment screenshot'}
              </button>

              {proofUploaded && (
                <p>
                  ✓ Screenshot uploaded successfully. You can now place
                  your order.
                </p>
              )}
            </div>
          )}

          <button
            onClick={submit}
            disabled={
              !items.length ||
              sending ||
              uploading ||
              (paymentMethod === 'telebirr' && !proofPath)
            }
          >
            {sending
              ? 'Placing order…'
              : `Place order · ${total.toLocaleString()} ETB`}
          </button>

          {paymentMethod === 'telebirr' && !proofUploaded && (
            <p className="muted">
              Upload your payment screenshot to enable order placement.
            </p>
          )}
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
