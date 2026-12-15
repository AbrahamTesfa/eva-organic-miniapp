
import { db } from '../../../../lib/db';
import { getUser, isOwner } from '../../../../lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const u = getUser(req);

  if (!isOwner(u)) {
    return Response.json({ error: 'forbidden' }, { status: 403 });
  }

  const { data, error } = await db
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('PRODUCT_LOAD_ERROR:', error);

    return Response.json({
      error: 'load failed',
      details: error.message,
      code: error.code
    }, { status: 500 });
  }

  return Response.json({ products: data || [] });
}

export async function POST(req) {
  const u = getUser(req);

  if (!isOwner(u)) {
    return Response.json({ error: 'forbidden' }, { status: 403 });
  }

  const b = await req.json();

  const name = String(b.name || '').trim().slice(0, 120);
  const price = Number(b.price_etb);
  const stock = Math.floor(Number(b.stock));

  if (!name || !Number.isFinite(price) || price < 0 ||
      !Number.isInteger(stock) || stock < 0) {
    return Response.json({
      error: 'Enter a name, valid price and stock.'
    }, { status: 400 });
  }

  const row = {
    name,
    description: String(b.description || '').slice(0, 1500),
    category: String(b.category || 'General').slice(0, 60),
    price_etb: price,
    stock,
    image_url: String(b.image_url || '').slice(0, 1000) || null,
    is_active: b.is_active !== false
  };

  if (b.id) {
    const { error } = await db
      .from('products')
      .update(row)
      .eq('id', b.id);

    if (error) {
      console.error('PRODUCT_UPDATE_ERROR:', error);
      return Response.json({ error: 'update failed' }, { status: 500 });
    }
  } else {
    const { error } = await db.from('products').insert(row);

    if (error) {
      console.error('PRODUCT_CREATE_ERROR:', error);
      return Response.json({ error: 'create failed' }, { status: 500 });
    }
  }

  return Response.json({ ok: true });
}
