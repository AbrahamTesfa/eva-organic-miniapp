
'use client';

import { useEffect, useState } from 'react';

const authHeaders = () => ({
  'x-init-data': window.Telegram?.WebApp?.initData || '',
});

const jsonHeaders = () => ({
  ...authHeaders(),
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
  const [saving, setSaving] = useState(false);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');

  const load = async () => {
    setLoading(true);
    setErr('');

    try {
      const response = await fetch('/api/admin/products', {
        headers: authHeaders(),
        cache: 'no-store',
      });

      const data = await response.json();

      if (!response.ok || data.error) {
        setProducts([]);
        setErr(
          `${data.error || 'Product loading failed'}: ${
            data.details || 'No details'
          } (${data.code || response.status})`
        );
      } else {
        setProducts(data.products || []);
      }

      const orderResponse = await fetch('/api/admin/orders', {
        headers: authHeaders(),
        cache: 'no-store',
      });

      const orderData = await orderResponse.json();

      if (orderResponse.ok) {
        setOrders(orderData.orders || []);
      }
    } catch (error) {
      setErr(error.message || 'Network error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    window.Telegram?.WebApp?.ready();
    load();
  }, []);

  const chooseImage = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setErr('Choose a JPG, PNG or WEBP image.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErr('Image must be smaller than 5 MB.');
      return;
    }

    setImage(file);
    setPreview(URL.createObjectURL(file));
    setErr('');
  };

  const uploadImage = async () => {
    if (!image) return form.image_url;

    const data = new FormData();
    data.append('file', image);

    const response = await fetch('/api/admin/upload', {
      method: 'POST',
      headers: authHeaders(),
      body: data,
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Image upload failed');
    }

    return result.image_url;
  };

  const save = async () => {
    setSaving(true);
    setErr('');

    try {
      const imageUrl = await uploadImage();

      const response = await fetch('/api/admin/products', {
        method: 'POST',
        headers: jsonHeaders(),
        body: JSON.stringify({
          ...form,
          image_url: imageUrl,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.details || data.error || 'Could not save product');
      }

      setForm(blank);
      setImage(null);
      setPreview('');
      setErr('Product saved successfully.');

      await load();
    } catch (error) {
      setErr(error.message || 'Something went wrong');
    } finally {
      setSaving(false);
    }
  };

  const clearForm = () => {
    setForm(blank);
    setImage(null);
    setPreview('');
    setErr('');
  };

  const updateStatus = async (id, value) => {
    try {
      await fetch('/api/admin/orders', {
        method: 'PATCH',
        headers: jsonHeaders(),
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

        <h3>Product image</h3>

        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={chooseImage}
        />

        {(preview || form.image_url) && (
          <div style={{ marginTop: 12 }}>
            <img
              src={preview || form.image_url}
              alt="Product preview"
              style={{
                width: '180px',
                height: '180px',
                objectFit: 'cover',
                borderRadius: '14px',
              }}
            />
          </div>
        )}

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

        <button onClick={save} disabled={saving}>
          {saving ? 'Saving...' : 'Save product'}
        </button>

        <button
          className="secondary"
          onClick={clearForm}
          disabled={saving}
        >
          Clear form
        </button>
      </div>

      <h2>Inventory</h2>

      {loading && <p>Loading products...</p>}

      {products.map((product) => (
        <div className="card" key={product.id}>
          {product.image_url && (
            <img
              src={product.image_url}
              alt={product.name}
              style={{
                width: '70px',
                height: '70px',
                objectFit: 'cover',
                borderRadius: '10px',
              }}
            />
          )}

          <b>{product.name}</b>
          {' — '}
          {product.price_etb} ETB · Stock {product.stock}
          {' · '}
          {product.is_active ? 'Active' : 'Hidden'}

          <button
            className="secondary"
            onClick={() => {
              setForm({ ...product });
              setImage(null);
              setPreview('');
            }}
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
