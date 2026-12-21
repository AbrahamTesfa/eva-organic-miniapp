
import { db } from '../../../../lib/db';
import { getUser, isOwner } from '../../../../lib/auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const allowedStatuses = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
];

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

  const orders = await Promise.all(
    (data || []).map(async (order) => {
      if (
        order.payment_method !== 'telebirr' ||
        !order.payment_proof_path
      ) {
        return {
          ...order,
          payment_proof_url: null,
        };
      }

      const { data: signed, error: signedError } =
        await db.storage
          .from('payment-proofs')
          .createSignedUrl(order.payment_proof_path, 600);

      if (signedError) {
        console.error(
          'PAYMENT_PROOF_SIGN_ERROR:',
          signedError
        );
      }

      return {
        ...order,
        payment_proof_url:
          signed?.signedUrl || null,
      };
    })
  );

  return Response.json(
    { orders },
    {
      headers: {
        'Cache-Control':
          'no-store, no-cache, must-revalidate',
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

    // PAYMENT VERIFICATION
    if (body.payment_action) {
      const actions = ['verify', 'reject'];

      if (
        !body.id ||
        !actions.includes(body.payment_action)
      ) {
        return Response.json(
          { error: 'Invalid payment action' },
          { status: 400 }
        );
      }

      const update =
        body.payment_action === 'verify'
          ? {
              payment_status: 'verified',
              payment_verified_at: new Date().toISOString(),
            }
          : {
              payment_status: 'rejected',
              payment_verified_at: null,
            };

      const { data, error } = await db
        .from('orders')
        .update(update)
        .eq('id', body.id)
        .eq('payment_method', 'telebirr')
        .eq('payment_status', 'submitted')
        .select('id, payment_status, payment_verified_at')
        .maybeSingle();

      if (error) {
        console.error(
          'PAYMENT_VERIFICATION_ERROR:',
          error
        );

        return Response.json(
          { error: 'Payment update failed' },
          { status: 500 }
        );
      }

      if (!data) {
        return Response.json(
          {
            error:
              'Payment is no longer awaiting verification.',
          },
          { status: 409 }
        );
      }

      return Response.json({
        ok: true,
        order: data,
      });
    }

    // EXISTING ORDER STATUS UPDATE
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
      { error: 'Could not update order' },
      { status: 500 }
    );
  }
}
