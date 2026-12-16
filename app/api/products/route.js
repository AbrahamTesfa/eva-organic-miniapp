import { db } from '../../../lib/db';
import { getUser } from '../../../lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const user = getUser(req);

  if (!user) {
    return Response.json({ error: 'unauthorized' }, { status: 401 });
  }

  const all = await db
    .from('products')
    .select('id,name,is_active');

  const active = await db
    .from('products')
    .select('id,name,is_active')
    .eq('is_active', true);

  return Response.json({
    all_count: all.data?.length,
    all_error: all.error?.message || null,
    active_count: active.data?.length,
    active_error: active.error?.message || null,
    all_products: all.data,
    active_products: active.data
  });
}

  const { data, error } = await db
    .from('products')
    .select('id,name,description,category,price_etb,image_url,stock,is_active')
    
    .order('created_at', { ascending: false });

  if (error) {
    console.error('SHOP_PRODUCTS_ERROR:', error);

    return Response.json({
      error: error.message,
      products: []
    }, { status: 500 });
  }

  return Response.json({
    products: data || [],
    count: data?.length || 0
  });
}
