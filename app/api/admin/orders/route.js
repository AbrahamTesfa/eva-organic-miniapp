
import { db } from '../../../../lib/db';
import { getUser, isOwner } from '../../../../lib/auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(req) {
  const user = getUser(req);

  if (!isOwner(user)) {
    return Response.json(
      { error: 'forbidden' },
      { status: 403 }
    );
  }

  const { data, error } = await db
    .from('orders')
    .select('*, order_items(*)')
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) {
    console.error('ADMIN_ORDERS_GET_ERROR:', error);

    return Response.json(
      { error: error.message || 'Order loading failed' },
      { status: 500 }
    );
  }

  return Response.json(
    { orders: data || [] },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      },
    }
  );
}

export async function PATCH(req) {
  const user = getUser(req);

  if (!isOwner(user)) {
    return Response.json(
      { error: 'forbidden' },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();

    const allowedStatuses = [
      'pending',
      'confirmed',
      'processing',
      'shipped',
      'delivered',
      'cancelled',
    ];

    if (!body.id || !body.status) {
      return Response.json(
        { error: 'Order ID and status are required' },
        { status: 400 }
      );
    }

    if (!allowedStatuses.includes(body.status)) {
      return Response.json(
        { error: 'Invalid order status' },
        { status: 400 }
      );
    }

    const { data, error } = await db.rpc(
      'admin_update_order_status',
      {
        p_order_id: body.id,
        p_status: body.status,
      }
    );

    if (error) {
      console.error('ORDER_STATUS_UPDATE_ERROR:', error);

      return Response.json(
        { error: error.message },
        { status: 500 }
      );
    }

    if (!data?.ok) {
      return Response.json(
        { error: data?.error || 'Could not update order' },
        { status: 400 }
      );
    }

    return Response.json(data);
  } catch (error) {
    console.error('ORDER_STATUS_PATCH_ERROR:', error);

    return Response.json(
      { error: 'Could not update order status' },
      { status: 500 }
    );
  }
}
