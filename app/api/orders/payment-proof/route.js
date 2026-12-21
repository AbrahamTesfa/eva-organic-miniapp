
import { db } from '../../../../lib/db';
import { getUser } from '../../../../lib/auth';
import { randomUUID } from 'crypto';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(req) {
const user = getUser(req);

if (!user) {
return Response.json(
{ error: 'unauthorized' },
{ status: 401 }
);
}

try {
const formData = await req.formData();
const orderId = String(formData.get('order_id') || '');
const file = formData.get('file');

if (!orderId || !file || typeof file.arrayBuffer !== 'function') {
return Response.json(
{ error: 'Order ID and payment screenshot are required.' },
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
{ error: 'Screenshot must be smaller than 2 MB.' },
{ status: 400 }
);
}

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

const extension = allowedTypes[file.type];
const path = `${user.id}/${order.id}/${randomUUID()}.${extension}`;

const buffer = Buffer.from(await file.arrayBuffer());

const { error: uploadError } = await db.storage
.from('payment-proofs')
.upload(path, buffer, {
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

const { error: updateError } = await db
.from('orders')
.update({
payment_proof_path: path,
payment_status: 'submitted',
payment_submitted_at: new Date().toISOString(),
})
.eq('id', order.id)
.eq('telegram_user_id', user.id)
.eq('payment_status', 'awaiting_payment');

if (updateError) {
await db.storage.from('payment-proofs').remove([path]);

console.error('PAYMENT_PROOF_UPDATE_ERROR:', updateError);

return Response.json(
{ error: 'Screenshot uploaded but order update failed. Please try again.' },
{ status: 500 }
);
}

return Response.json({
ok: true,
payment_status: 'submitted',
message: 'Payment screenshot submitted successfully.',
});

} catch (error) {
console.error('PAYMENT_PROOF_ERROR:', error);

return Response.json(
{ error: 'Could not process payment screenshot.' },
{ status: 500 }
);
}
}

export async function GET() {
console.log('[PAYMENT PROOF] Diagnostic GET route reached');

return Response.json({
ok: true,
message: 'Payment proof API route is registered.',
});
}

