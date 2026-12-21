
import { db } from '../../../../lib/db';
import { getUser } from '../../../../lib/auth';
import { randomUUID } from 'crypto';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const runtime = 'nodejs';

export async function POST(req) {
  const user = getUser(req);

  if (!user) {
    return Response.json(
      { error: 'unauthorized' },
      { status: 401 }
    );
  }

  let uploadedPath = null;

  try {
    const formData = await req.formData();

    // Optional for the new checkout flow
    const orderId = String(formData.get('order_id') || '');
    const file = formData.get('file');

    if (!file || typeof file.arrayBuffer !== 'function') {
      return Response.json(
        { error: 'Payment screenshot is required.' },
        { status: 400 }
      );
    }

    const allowedTypes = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
    };

    if (!allowedTypes[file.type]) {
      return Response.json(
        { error: 'Only JPG, PNG, and WEBP images are allowed.' },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > 2 * 1024 * 1024) {
      return Response.json(
        { error: 'Screenshot must be larger than 0 and no more than 2 MB.' },
        { status: 400 }
      );
    }

    const extension = allowedTypes[file.type];

    let uploadPath;

    // OLD FLOW: Screenshot uploaded after order creation
    if (orderId) {
      const { data: order, error: orderError } = await db
        .from('orders')
        .select('id,payment_method,payment_status,status')
        .eq('id', orderId)
        .eq('telegram_user_id', user.id)
        .single();

      if (orderError || !order) {
        return Response.json(
          { error: 'Order not found.' },
          { status: 404 }
        );
      }

      if (
        order.payment_method !== 'telebirr' ||
        order.payment_status !== 'awaiting_payment' ||
        order.status === 'cancelled'
      ) {
        return Response.json(
          { error: 'This order is not awaiting Telebirr payment.' },
          { status: 400 }
        );
      }

      uploadPath = `${user.id}/${order.id}/${randomUUID()}.${extension}`;

    } else {
      // NEW FLOW: Upload before order creation
      uploadPath = `${user.id}/pending/${randomUUID()}.${extension}`;
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    const { error: uploadError } = await db.storage
      .from('payment-proofs')
      .upload(uploadPath, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      console.error('PAYMENT_PROOF_UPLOAD_ERROR:', uploadError);

      return Response.json(
        { error: 'Could not upload payment screenshot.' },
        { status: 500 }
      );
    }

    uploadedPath = uploadPath;

    // OLD FLOW: Attach screenshot directly to existing order
    if (orderId) {
      const { data: updated, error: updateError } = await db
        .from('orders')
        .update({
          payment_proof_path: uploadPath,
          payment_status: 'submitted',
          payment_submitted_at: new Date().toISOString(),
        })
        .eq('id', orderId)
        .eq('telegram_user_id', user.id)
        .eq('payment_status', 'awaiting_payment')
        .select('id')
        .maybeSingle();

      if (updateError || !updated) {
        await db.storage
          .from('payment-proofs')
          .remove([uploadPath]);

        console.error('PAYMENT_PROOF_UPDATE_ERROR:', updateError);

        return Response.json(
          { error: 'Could not attach screenshot to order. Please try again.' },
          { status: 500 }
        );
      }

      return Response.json({
        ok: true,
        payment_status: 'submitted',
        message: 'Payment screenshot submitted successfully.',
      });
    }

    // NEW FLOW: Return temporary path for order creation
    return Response.json({
      ok: true,
      uploaded: true,
      proof_path: uploadPath,
      message: 'Payment screenshot uploaded successfully.',
    });

  } catch (error) {
    console.error('PAYMENT_PROOF_ERROR:', error);

    if (uploadedPath) {
      await db.storage
        .from('payment-proofs')
        .remove([uploadedPath]);
    }

    return Response.json(
      { error: 'Could not process payment screenshot.' },
      { status: 500 }
    );
  }
}

export async function GET() {
  return Response.json({
    ok: true,
    message: 'Payment proof API route is registered.',
  });
}
