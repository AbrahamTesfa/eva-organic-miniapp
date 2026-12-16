
import { db } from '../../../lib/db';
import { getUser } from '../../../lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const user = getUser(req);

  if (!user) {
    return Response.json(
      { error: 'unauthorized', products: [] },
      { status: 401 }
    );
  }

  const { data, error } = await db
    .from('products')
    .select('id,name,description,category,price_etb,image_url,stock,is_active')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('SHOP_PRODUCTS_ERROR:', error);

    return Response.json(
      { error: error.message, products: [] },
      { status: 500 }
    );
  }

  const activeProducts = (data || []).filter(
    (product) => product.is_active === true
  );

  return Response.json({
    products: activeProducts,
    count: activeProducts.length
  });
}
