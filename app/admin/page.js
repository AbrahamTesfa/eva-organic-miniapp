
'use client';

import { useEffect, useMemo, useState } from 'react';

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

const statuses = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
];

const money = (value) =>
  Number(value || 0).toLocaleString('en-US');

const dateText = (value) =>
  value
    ? new Date(value).toLocaleString()
    : 'Date unavailable';

export default function Admin() {
  const [form, setForm] = useState(blank);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [updating, setUpdating] = useState('');
  const [paymentUpdating, setPaymentUpdating] = useState('');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const loadProducts = async () => {
    setLoading(true);

    try {
      const response = await fetch('/api/admin/products', {
        headers: authHeaders(),
        cache: 'no-store',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Could not load products.');
      }

      setProducts(data.products || []);
    } catch (error) {
      setErr(error.message);
    } finally {
      setLoading(false);
    }
  };

  const loadOrders = async () => {
    setOrdersLoading(true);

    try {
      const response = await fetch('/api/admin/orders', {
        headers: authHeaders(),
        cache: 'no-store',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Could not load orders.');
      }

      setOrders(data.orders || []);
    } catch (error) {
      setErr(error.message);
    } finally {
      setOrdersLoading(false);
    }
  };

  const load = async () => {
    setErr('');
    await Promise.all([loadProducts(), loadOrders()]);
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
      throw new Error(result.error || 'Image upload failed.');
    }

    return result.image_url;
  };

  const save = async () => {
    if (
      !form.name.trim() ||
      Number(form.price_etb) < 0 ||
      Number(form.stock) < 0
    ) {
      setErr('Enter a product name, valid price and stock.');
      return;
    }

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
        throw new Error(data.details || data.error || 'Could not save product.');
      }

      setForm(blank);
      setImage(null);
      setPreview('');
      setErr('Product saved successfully.');

      await loadProducts();
    } catch (error) {
      setErr(error.message);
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

  const updateStatus = async (id, status) => {
    setUpdating(id);
    setErr('');

    try {
      const response = await fetch('/api/admin/orders', {
        method: 'PATCH',
        headers: jsonHeaders(),
        body: JSON.stringify({ id, status }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Could not update order.');
      }

      await loadOrders();
    } catch (error) {
      setErr(error.message);
    } finally {
      setUpdating('');
    }
  };

  // PAYMENT VERIFICATION
  const updatePaymentStatus = async (id, payment_action) => {
    const actionText =
      payment_action === 'verify' ? 'approve' : 'reject';

    if (
      !window.confirm(
        `Are you sure you want to ${actionText} this payment?`
      )
    ) {
      return;
    }

    setPaymentUpdating(id);
    setErr('');

    try {
      const response = await fetch('/api/admin/orders', {
        method: 'PATCH',
        headers: jsonHeaders(),
        body: JSON.stringify({ id, payment_action }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Payment update failed.');
      }

      await loadOrders();

      setErr(
        payment_action === 'verify'
          ? 'Payment verified successfully.'
          : 'Payment rejected successfully.'
      );
    } catch (error) {
      setErr(error.message);
    } finally {
      setPaymentUpdating('');
    }
  };

  const filteredOrders = useMemo(() => {
    const query = search.toLowerCase().trim();

    return orders.filter((order) => {
      const matchesStatus =
        filter === 'all' || order.status === filter;

      const matchesSearch =
        !query ||
        [
          order.customer_name,
          order.phone,
          order.id,
        ].some((value) =>
          String(value || '').toLowerCase().includes(query)
        );

      return matchesStatus && matchesSearch;
    });
  }, [orders, search, filter]);

  const statusCounts = useMemo(() => {
    const counts = { all: orders.length };

    statuses.forEach((status) => {
      counts[status] = orders.filter(
        (order) => order.status === status
      ).length;
    });

    return counts;
  }, [orders]);

  const salesStats = useMemo(() => {
    const deliveredOrders = orders.filter(
      (order) => order.status === 'delivered'
    );

    return {
      totalOrders: orders.length,
      revenue: deliveredOrders.reduce(
        (sum, order) => sum + Number(order.total_etb || 0),
        0
      ),
      pending: orders.filter(
        (order) => order.status === 'pending'
      ).length,
      delivered: deliveredOrders.length,
    };
  }, [orders]);

  const paymentStats = useMemo(() => ({
    submitted: orders.filter(
      (order) => order.payment_status === 'submitted'
    ).length,
    verified: orders.filter(
      (order) => order.payment_status === 'verified'
    ).length,
    rejected: orders.filter(
      (order) => order.payment_status === 'rejected'
    ).length,
  }), [orders]);

  return (
    <main className="eva-admin">

      <header className="adminheader">
        <div>
          <small>EVA ORGANIC MANAGEMENT</small>
          <h1>Admin Dashboard</h1>
          <p>Manage your shop and customer orders.</p>
        </div>

        <button className="secondary" onClick={load}>
          Refresh all
        </button>
      </header>

      {err && <div className="adminmessage">{err}</div>}

      {/* SALES DASHBOARD */}

      <section className="salesdashboard">
        <div className="salescard">
          <small>TOTAL ORDERS</small>
          <h2>{salesStats.totalOrders}</h2>
          <span>All orders</span>
        </div>

        <div className="salescard">
          <small>DELIVERED REVENUE</small>
          <h2>{money(salesStats.revenue)} Br</h2>
          <span>Completed deliveries</span>
        </div>

        <div className="salescard">
          <small>PENDING ORDERS</small>
          <h2>{salesStats.pending}</h2>
          <span>Awaiting confirmation</span>
        </div>

        <div className="salescard">
          <small>DELIVERED ORDERS</small>
          <h2>{salesStats.delivered}</h2>
          <span>Successfully delivered</span>
        </div>
      </section>

      {/* PAYMENT SUMMARY */}

      <section className="adminsection">
        <h2>Payment Overview</h2>

        <div className="salesdashboard">
          <div className="salescard">
            <small>AWAITING VERIFICATION</small>
            <h2>{paymentStats.submitted}</h2>
            <span>Submitted payments</span>
          </div>

          <div className="salescard">
            <small>VERIFIED PAYMENTS</small>
            <h2>{paymentStats.verified}</h2>
            <span>Approved payments</span>
          </div>

          <div className="salescard">
            <small>REJECTED PAYMENTS</small>
            <h2>{paymentStats.rejected}</h2>
            <span>Requires attention</span>
          </div>
        </div>
      </section>

      {/* PRODUCT MANAGEMENT */}

      <section className="adminsection">
        <h2>{form.id ? 'Edit product' : 'Add product'}</h2>

        <div className="card">
          <input
            placeholder="Product name"
            value={form.name}
            onChange={(e) =>
              setForm({ ...form, name: e.target.value })
            }
          />

          <textarea
            placeholder="Description"
            value={form.description || ''}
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
            <img
              src={preview || form.image_url}
              alt="Product preview"
              className="adminpreview"
            />
          )}

          <label className="adminactive">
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

        <h2>Inventory ({products.length})</h2>

        {loading && <p>Loading products...</p>}

        {products.map((product) => (
          <div className="card adminproduct" key={product.id}>
            {product.image_url && (
              <img src={product.image_url} alt={product.name} />
            )}

            <div>
              <b>{product.name}</b>
              <p>
                {money(product.price_etb)} ETB · Stock {product.stock}
              </p>
              <small>
                {product.is_active ? 'Active' : 'Hidden'}
              </small>
            </div>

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
      </section>

      {/* ORDER MANAGEMENT */}

      <section className="adminsection">
        <div className="orderheading">
          <div>
            <small>SALES MANAGEMENT</small>
            <h2>Customer Orders</h2>
            <p>{orders.length} total orders</p>
          </div>

          <button
            className="secondary"
            onClick={loadOrders}
            disabled={ordersLoading}
          >
            {ordersLoading ? 'Refreshing...' : '↻ Refresh orders'}
          </button>
        </div>

        <input
          className="ordersearch"
          placeholder="Search name, phone or order reference..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="orderfilters">
          {['all', ...statuses].map((status) => (
            <button
              key={status}
              className={
                filter === status ? 'filteractive' : 'filterbutton'
              }
              onClick={() => setFilter(status)}
            >
              {status === 'all' ? 'All' : status}
              <span>{statusCounts[status]}</span>
            </button>
          ))}
        </div>

        <p className="muted">
          Showing {filteredOrders.length} of {orders.length} orders
        </p>

        {ordersLoading && <p>Loading orders...</p>}

        {!ordersLoading && filteredOrders.length === 0 && (
          <div className="card orderempty">
            No orders found.
          </div>
        )}

        {filteredOrders.map((order) => (
          <article className="card ordercard" key={order.id}>
            <div className="ordercardtop">
              <div>
                <small>ORDER REFERENCE</small>
                <strong className="orderreference">
                  {order.id}
                </strong>
              </div>

              <span className={`statusbadge status-${order.status}`}>
                {order.status}
              </span>
            </div>

            <p className="orderdate">
              {dateText(order.created_at)}
            </p>

            <div className="ordercustomer">
              <strong>{order.customer_name}</strong>
              <a href={`tel:${order.phone}`}>{order.phone}</a>
              <p>{order.delivery_address}</p>
            </div>

            <div className="orderitems">
              <strong>Ordered products</strong>

              {(order.order_items || []).map((item) => (
                <div className="orderitem" key={item.id}>
                  <span>
                    {item.product_name} × {item.quantity}
                  </span>
                  <b>
                    {money(
                      Number(item.unit_price_etb) * item.quantity
                    )} ETB
                  </b>
                </div>
              ))}
            </div>

            <div className="ordertotal">
              <span>
                {String(order.payment_method || '').replaceAll('_', ' ')}
              </span>
              <strong>{money(order.total_etb)} ETB</strong>
            </div>

            {/* TELEBIRR PAYMENT VERIFICATION */}

            {order.payment_method === 'telebirr' && (
              <div className="paymentverification">
                <h3>Telebirr Payment</h3>

                <p>
                  Payment status:{' '}
                  <strong>
                    {order.payment_status || 'unknown'}
                  </strong>
                </p>

                {order.payment_proof_url ? (
                  <a
                    href={order.payment_proof_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View payment screenshot
                  </a>
                ) : (
                  <p>Payment screenshot unavailable.</p>
                )}

                {order.payment_status === 'submitted' && (
                  <div className="paymentactions">
                    <button
                      onClick={() =>
                        updatePaymentStatus(order.id, 'verify')
                      }
                      disabled={paymentUpdating === order.id}
                    >
                      {paymentUpdating === order.id
                        ? 'Updating...'
                        : 'Approve Payment'}
                    </button>

                    <button
                      className="secondary"
                      onClick={() =>
                        updatePaymentStatus(order.id, 'reject')
                      }
                      disabled={paymentUpdating === order.id}
                    >
                      {paymentUpdating === order.id
                        ? 'Updating...'
                        : 'Reject Payment'}
                    </button>
                  </div>
                )}

                {order.payment_status === 'verified' && (
                  <p>Payment successfully verified.</p>
                )}

                {order.payment_status === 'rejected' && (
                  <p>
                    Payment rejected. Customer replacement upload
                    is not yet enabled.
                  </p>
                )}
              </div>
            )}

            <label className="statuslabel">
              Update order status
            </label>

            <select
              value={order.status}
              disabled={updating === order.id}
              onChange={(e) =>
                updateStatus(order.id, e.target.value)
              }
            >
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </option>
              ))}
            </select>

            {updating === order.id && (
              <small>Updating order...</small>
            )}
          </article>
        ))}
      </section>
    </main>
  );
}
