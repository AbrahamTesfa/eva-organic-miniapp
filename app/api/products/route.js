
import { db } from '../../../lib/db';
import { getUser } from '../../../lib/auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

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
      {
        status: 500,
        headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' },
      }
    );
  }

  const activeProducts = (data || []).filter(
    (product) => product.is_active === true
  );

  return Response.json(
    {
      products: activeProducts,
      count: activeProducts.length,
    },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
      },
    }
  );
}
