
'use client';

import { useEffect, useState } from 'react';

const headers = () => ({
  'x-init-data': window.Telegram?.WebApp?.initData || '',
  'content-type': 'application/json',
});

const blank = {
  name: '',
  description: '',
  category: 'Hair care',
  price_etb: '',
  stock: '',
  image_url: '',
  is_active: true,
};

export default function Admin() {
  const [form, setForm] = useState(blank);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    setErr('');

    try {
      const response = await fetch('/api/admin/products', {
        headers: headers(),
        cache: 'no-store',
      });

      const data = await response.json();

      if (!response.ok || data.error) {
        setProducts([]);
        setErr(
          `${data.error || 'Product loading failed'}: ${
            data.details || 'No details provided'
          } (${data.code || response.status})`
        );
      } else {
        setProducts(data.products || []);
      }

      const orderResponse = await fetch('/api/admin/orders', {
        headers: headers(),
        cache: 'no-store',
      });

      const orderData = await orderResponse.json();

      if (orderResponse.ok) {
        setOrders(orderData.orders || []);
      }
    } catch (error) {
      setErr(error.message || 'Network error while loading products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    window.Telegram?.WebApp?.ready();
    load();
  }, []);

  const save = async () => {
    setErr('');

    try {
      const response = await fetch('/api/admin/products', {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        setErr(data.details || data.error || 'Could not save product');
        return;
      }

      setForm(blank);
      setErr('Product saved successfully.');
      await load();
    } catch (error) {
      setErr(error.message || 'Network error while saving');
    }
  };

  const updateStatus = async (id, value) => {
    try {
      await fetch('/api/admin/orders', {
        method: 'PATCH',
        headers: headers(),
        body: JSON.stringify({ id, status: value }),
      });

      await load();
    } catch (error) {
      setErr(error.message || 'Could not update order');
    }
  };

  return (
    <main>
      <h1>Eva Organic Admin</h1>

      {err && <p>{err}</p>}

      <div className="card">
        <h2>{form.id ? 'Edit product' : 'Add product'}</h2>

        <input
          placeholder="Product name"
          value={form.name}
          onChange={(e) =>
            setForm({ ...form, name: e.target.value })
          }
        />

        <textarea
          placeholder="Description"
          value={form.description}
          onChange={(e) =>
            setForm({ ...form, description: e.target.value })
          }
        />

        <input
          placeholder="Category"
          value={form.category}
          onChange={(e) =>
            setForm({ ...form, category: e.target.value })
          }
        />

        <input
          type="number"
          min="0"
          placeholder="Price (ETB)"
          value={form.price_etb}
          onChange={(e) =>
            setForm({ ...form, price_etb: e.target.value })
          }
        />

        <input
          type="number"
          min="0"
          placeholder="Stock quantity"
          value={form.stock}
          onChange={(e) =>
            setForm({ ...form, stock: e.target.value })
          }
        />

        <input
          placeholder="Image URL (optional)"
          value={form.image_url}
          onChange={(e) =>
            setForm({ ...form, image_url: e.target.value })
          }
        />

        <label>
          <input
            type="checkbox"
            checked={form.is_active}
            onChange={(e) =>
              setForm({ ...form, is_active: e.target.checked })
            }
          />
          Active in shop
        </label>

        <button onClick={save}>Save product</button>

        <button
          className="secondary"
          onClick={() => setForm(blank)}
        >
          Clear form
        </button>
      </div>

      <h2>Inventory</h2>

      {loading && <p>Loading products...</p>}

      {!loading && products.length === 0 && (
        <p>No products found yet.</p>
      )}

      {products.map((product) => (
        <div className="card" key={product.id}>
          <b>{product.name}</b>
          {' — '}
          {product.price_etb} ETB · Stock {product.stock}
          {' · '}
          {product.is_active ? 'Active' : 'Hidden'}

          <button
            className="secondary"
            onClick={() => setForm({ ...product })}
          >
            Edit
          </button>
        </div>
      ))}

      <h2>Orders</h2>

      {orders.map((order) => (
        <div className="card" key={order.id}>
          <b>{order.customer_name}</b> · {order.phone}

          <p>{order.delivery_address}</p>
          <p>
            {order.total_etb} ETB · {order.payment_method}
          </p>

          {(order.order_items || []).map((item) => (
            <small key={item.id}>
              {item.product_name} × {item.quantity}
              <br />
            </small>
          ))}

          <select
            value={order.status}
            onChange={(e) =>
              updateStatus(order.id, e.target.value)
            }
          >
            {[
              'pending',
              'confirmed',
              'processing',
              'shipped',
              'delivered',
              'cancelled',
            ].map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      ))}
    </main>
  );
}
