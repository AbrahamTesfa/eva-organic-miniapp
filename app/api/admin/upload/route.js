
import { db } from '../../../../lib/db';
import { getUser, isOwner } from '../../../../lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  const user = getUser(req);

  if (!isOwner(user)) {
    return Response.json({ error: 'forbidden' }, { status: 403 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file');

    if (!file || typeof file === 'string') {
      return Response.json(
        { error: 'Please select an image.' },
        { status: 400 }
      );
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

    if (!allowedTypes.includes(file.type)) {
      return Response.json(
        { error: 'Use JPG, PNG or WEBP images.' },
        { status: 400 }
      );
    }

    if (file.size > 5 * 1024 * 1024) {
      return Response.json(
        { error: 'Image must be smaller than 5 MB.' },
        { status: 400 }
      );
    }

    const extension = file.type === 'image/jpeg'
      ? 'jpg'
      : file.type === 'image/png'
        ? 'png'
        : 'webp';

    const path = `${crypto.randomUUID()}.${extension}`;

    const { error } = await db.storage
      .from('product-images')
      .upload(path, file, {
        contentType: file.type,
        upsert: false,
      });

    if (error) {
      console.error('PRODUCT_IMAGE_UPLOAD_ERROR:', error);
      return Response.json(
        { error: 'Image upload failed.' },
        { status: 500 }
      );
    }

    const { data } = db.storage
      .from('product-images')
      .getPublicUrl(path);

    return Response.json({
      ok: true,
      image_url: data.publicUrl,
    });
  } catch (error) {
    console.error('PRODUCT_UPLOAD_ERROR:', error);

    return Response.json(
      { error: 'Upload request failed.' },
      { status: 500 }
    );
  }
}

