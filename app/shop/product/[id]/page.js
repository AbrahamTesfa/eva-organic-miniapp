
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

export default function ProductDetail() {
  const { id } = useParams();
  const router = useRouter();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    window.Telegram?.WebApp?.ready();

    const initData = window.Telegram?.WebApp?.initData || '';

    fetch('/api/products', {
      headers: { 'x-init-data': initData },
      cache: 'no-store',
    })
      .then(async (r) => {
        const data = await r.json();

        if (!r.ok) {
          throw new Error(data.error || 'Could not load product.');
        }

        const found = (data.products || []).find(
          (p) => p.id === id
        );

        if (!found) {
          throw new Error('Product not found.');
        }

        setProduct(found);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  const addToCart = () => {
    try {
      const existing = JSON.parse(
        sessionStorage.getItem('eva_cart') || '{}'
      );

      const current = Number(existing[id] || 0);

      existing[id] = Math.min(
        current + quantity,
        Number(product.stock)
      );

      sessionStorage.setItem('eva_cart', JSON.stringify(existing));
      setAdded(true);
    } catch {
      setError('Could not update your cart.');
    }
  };

  if (loading) return <main><p>Loading product...</p></main>;

  if (error || !product) {
    return (
      <main>
        <p>{error || 'Product not found.'}</p>
        <button onClick={() => router.push('/shop')}>
          Back to Shop
        </button>
      </main>
    );
  }

  return (
    <main className="productdetail">
      <button
        className="detailback"
        onClick={() => router.push('/shop')}
      >
        ← Back to Shop
      </button>

      <div className="detailimage">
        {product.image_url ? (
          <img src={product.image_url} alt={product.name} />
        ) : (
          <div className="productplaceholder">Eva Organic</div>
        )}
      </div>

      <div className="detailinfo">
        <small>{product.category}</small>

        <h1>{product.name}</h1>

        <b className="detailprice">
          {Number(product.price_etb).toLocaleString()} ETB
        </b>

        <p className="detailstock">
          {product.stock > 0
            ? `${product.stock} available`
            : 'Currently out of stock'}
        </p>

        <div className="detaildescription">
          <h3>Product details</h3>
          <p>{product.description || 'No description available.'}</p>
        </div>

        {product.stock > 0 && (
          <>
            <div className="quantitycontrol">
              <span>Quantity</span>

              <div>
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                >
                  −
                </button>

                <strong>{quantity}</strong>

                <button
                  onClick={() =>
                    setQuantity((q) =>
                      Math.min(Number(product.stock), q + 1)
                    )
                  }
                  disabled={quantity >= Number(product.stock)}
                >
                  +
                </button>
              </div>
            </div>

            <button className="detailadd" onClick={addToCart}>
              Add to Cart · {(Number(product.price_etb) * quantity).toLocaleString()} ETB
            </button>

            {added && (
              <button
                className="secondary"
                onClick={() => router.push('/shop/checkout')}
              >
                Proceed to Checkout
              </button>
            )}
          </>
        )}
      </div>
    </main>
  );
}

