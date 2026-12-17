
import { db } from '../../../lib/db';
import { getUser } from '../../../lib/auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(req) {
  const user = getUser(req);

  if (!user) {
    return Response.json({ error: 'unauthorized' }, { status: 401 });
  }

  const { data, error } = await db
    .from('orders')
    .select(`
      id,
      status,
      total_etb,
      customer_name,
      phone,
      delivery_address,
      payment_method,
      payment_status,
      created_at,
      order_items(
        id,
        product_name,
        quantity,
        unit_price_etb
      )
    `)
    .eq('telegram_user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('ORDERS_GET_ERROR:', error);
    return Response.json(
      { error: 'Could not load orders.' },
      { status: 500 }
    );
  }

  return Response.json({ orders: data || [] });
}

export async function POST(req) {
  const user = getUser(req);

  if (!user) {
    return Response.json({ error: 'unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();

    const name = String(body.customer_name || '').trim().slice(0, 100);
    const phone = String(body.phone || '').trim().slice(0, 40);
    const address = String(body.delivery_address || '').trim().slice(0, 500);

    const paymentMethod = body.payment_method || 'cash_on_delivery';

    if (!['telebirr', 'cash_on_delivery'].includes(paymentMethod)) {
      return Response.json(
        { error: 'Invalid payment method.' },
        { status: 400 }
      );
    }

    const items = Array.isArray(body.items)
      ? body.items.slice(0, 30)
      : [];

    if (!name || !phone || !address || !items.length) {
      return Response.json(
        { error: 'Please complete delivery details and add items.' },
        { status: 400 }
      );
    }

    const ids = [...new Set(items.map(x => String(x.id)))];

    const { data: products, error } = await db
      .from('products')
      .select('id,name,price_etb,stock,is_active')
      .in('id', ids);

    if (error || !products || products.length !== ids.length) {
      return Response.json(
        { error: 'Some products are unavailable.' },
        { status: 400 }
      );
    }

    const normalized = [];

    for (const item of items) {
      const product = products.find(
        p => p.id === String(item.id)
      );

      const quantity = Math.max(
        0,
        Math.min(50, Math.floor(Number(item.quantity) || 0))
      );

      if (
        !product ||
        !product.is_active ||
        quantity < 1 ||
        product.stock < quantity
      ) {
        return Response.json(
          { error: `Insufficient stock for ${product?.name || 'an item'}.` },
          { status: 400 }
        );
      }

      const previous = normalized.find(
        x => x.product_id === product.id
      );

      if (previous) {
        previous.quantity += quantity;
      } else {
        normalized.push({
          product_id: product.id,
          product_name: product.name,
          quantity,
          unit_price_etb: Number(product.price_etb),
        });
      }
    }

    for (const item of normalized) {
      const product = products.find(
        p => p.id === item.product_id
      );

      if (product.stock < item.quantity) {
        return Response.json(
          { error: `Insufficient stock for ${product.name}.` },
          { status: 409 }
        );
      }
    }

    const total = normalized.reduce(
      (sum, item) => sum + item.quantity * item.unit_price_etb,
      0
    );

    const paymentStatus =
      paymentMethod === 'telebirr'
        ? 'awaiting_payment'
        : 'not_required';

    const { data: order, error: orderError } = await db
      .from('orders')
      .insert({
        telegram_user_id: user.id,
        customer_name: name,
        phone,
        delivery_address: address,
        payment_method: paymentMethod,
        payment_status: paymentStatus,
        total_etb: total,
        status: 'pending',
      })
      .select('id')
      .single();

    if (orderError) {
      console.error('ORDER_CREATE_ERROR:', orderError);
      return Response.json(
        { error: 'Could not place order.' },
        { status: 500 }
      );
    }

    const rows = normalized.map(item => ({
      ...item,
      order_id: order.id,
    }));

    const { error: itemsError } = await db
      .from('order_items')
      .insert(rows);

    if (itemsError) {
      await db.from('orders').delete().eq('id', order.id);

      return Response.json(
        { error: 'Could not save order items.' },
        { status: 500 }
      );
    }

    for (const item of normalized) {
      const product = products.find(
        p => p.id === item.product_id
      );

      const { data: updated, error: stockError } = await db
        .from('products')
        .update({
          stock: product.stock - item.quantity,
        })
        .eq('id', product.id)
        .gte('stock', item.quantity)
        .select('id');

      if (stockError || !updated?.length) {
        console.error('STOCK_UPDATE_ERROR:', stockError);

        return Response.json(
          {
            error: 'Stock could not be reserved. Please contact the shop.',
            order_id: order.id,
          },
          { status: 409 }
        );
      }
    }

    return Response.json({
      ok: true,
      order_id: order.id,
      total_etb: total,
      payment_method: paymentMethod,
      payment_status: paymentStatus,
    });

  } catch (error) {
    console.error('ORDER_POST_ERROR:', error);

    return Response.json(
      { error: 'Something went wrong while placing your order.' },
      { status: 500 }
    );
  }
}
