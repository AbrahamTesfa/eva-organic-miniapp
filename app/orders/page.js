
'use client';

import { useEffect, useState } from 'react';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    window.Telegram?.WebApp?.ready();

    fetch('/api/orders', {
      headers: {
        'x-init-data':
          window.Telegram?.WebApp?.initData || '',
      },
      cache: 'no-store',
    })
      .then(async (res) => {
        const data = await res.json();

        if (!res.ok) {
          throw new Error(
            data.error || 'Could not load orders'
          );
        }

        setOrders(data.orders || []);
      })
      .catch((err) => {
        console.error('ORDERS_LOAD_ERROR:', err);
        setError('Could not load your orders. Please try again.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <main>
      <h1>My Orders</h1>

      {loading && (
        <div className="card">
          Loading orders...
        </div>
      )}

      {error && (
        <div className="card">
          {error}
        </div>
      )}

      {!loading && !error && orders.length === 0 && (
        <div className="card">
          No orders yet.
        </div>
      )}

      {!loading && orders.map((order) => {
        const rejected =
          order.payment_method === 'telebirr' &&
          order.payment_status === 'rejected';

        const verified =
          order.payment_method === 'telebirr' &&
          order.payment_status === 'verified';

        return (
          <div className="card" key={order.id}>
            <b>
              Order {order.id.slice(0, 8)}
            </b>

            <p>
              Order status:{' '}
              <strong>{order.status}</strong>
            </p>

            {rejected && (
              <div
                style={{
                  margin: '12px 0',
                  padding: '12px',
                  border: '1px solid #dc7777',
                  borderRadius: '10px',
                  background: 'rgba(220, 80, 80, 0.08)',
                }}
              >
                <strong style={{ color: '#d9534f' }}>
                  Payment rejected
                </strong>

                <p>
                  Your Telebirr payment screenshot
                  could not be verified. This order
                  has been cancelled.
                </p>

                <small>
                  You can place a new order if you
                  still want these products.
                </small>
              </div>
            )}

            {verified && (
              <p style={{ color: 'green' }}>
                Payment verified successfully.
              </p>
            )}

            {order.payment_method === 'telebirr' &&
              order.payment_status === 'submitted' && (
                <p>
                  Payment screenshot submitted.
                  Awaiting verification.
                </p>
              )}

            {(order.order_items || []).map((item) => (
              <p key={item.id}>
                {item.product_name} × {item.quantity}
              </p>
            ))}

            <b>
              {Number(order.total_etb).toLocaleString()} ETB
            </b>

            <br />

            <small>
              {new Date(order.created_at).toLocaleString()}
            </small>
          </div>
        );
      })}
    </main>
  );
}
