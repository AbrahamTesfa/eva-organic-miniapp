
import { tg, openAppButton } from '../../../lib/telegram';
import { db } from '../../../lib/db';

export const dynamic = 'force-dynamic';

async function sendMessage(chatId, text, keyboard) {
  return tg('sendMessage', {
    chat_id: chatId,
    text,
    parse_mode: 'HTML',
    reply_markup: keyboard,
  });
}

const contactKeyboard = {
  keyboard: [[
    {
      text: '📱 Share My Phone Number',
      request_contact: true,
    },
  ]],
  resize_keyboard: true,
  one_time_keyboard: true,
};

async function getCustomer(userId) {
  const result = await db
    .from('customers')
    .select('*')
    .eq('telegram_user_id', userId)
    .maybeSingle();

  if (result.error) {
    console.error('CUSTOMER_LOOKUP_ERROR:', {
      code: result.error.code,
      message: result.error.message,
      details: result.error.details,
      hint: result.error.hint,
    });
  }

  return result;
}

export async function POST(req) {
  if (
    !process.env.WEBHOOK_SECRET ||
    req.headers.get('x-telegram-bot-api-secret-token') !==
      process.env.WEBHOOK_SECRET
  ) {
    return new Response('forbidden', { status: 403 });
  }

  const update = await req.json();
  const msg = update.message;

  if (!msg?.from || !msg?.chat) {
    return Response.json({ ok: true });
  }

  const chatId = msg.chat.id;
  const user = msg.from;

  // 1. Handle Telegram native phone sharing
  if (msg.contact) {
    if (
      !msg.contact.user_id ||
      String(msg.contact.user_id) !== String(user.id)
    ) {
      await sendMessage(
        chatId,
        'Please use the button to share your own Telegram phone number.',
        contactKeyboard
      );
      return Response.json({ ok: true });
    }

    const phone = String(msg.contact.phone_number || '').trim().slice(0, 40);

    if (!phone) {
      await sendMessage(chatId, 'We could not read your phone number. Please try again.', contactKeyboard);
      return Response.json({ ok: true });
    }

    const { data: existing, error: lookupError } =
      await getCustomer(user.id);

    if (lookupError) {
      await sendMessage(chatId, 'Registration is temporarily unavailable. Please try again later.');
      return Response.json({ ok: true });
    }

    const { error } = await db.from('customers').upsert(
      {
        telegram_user_id: user.id,
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        username: user.username || null,
        phone,
        referral_code: existing?.referral_code || null,
        registration_status: 'complete',
      },
      { onConflict: 'telegram_user_id' }
    );

    if (error) {
      await sendMessage(chatId, 'We could not complete registration. Please try again later.');
      return Response.json({ ok: true });
    }

    await sendMessage(
      chatId,
      '✅ <b>Registration complete!</b>\n\nWelcome to Eva Organic. Your customer profile has been saved.',
      { remove_keyboard: true }
    );

    await sendMessage(
      chatId,
      '🌿 Open Eva Organic to continue:',
      openAppButton(existing?.referral_code)
    );

    return Response.json({ ok: true });
  }

  if (!msg.text) {
    return Response.json({ ok: true });
  }

  const [command, code] = msg.text.trim().split(/\s+/);
  const cmd = command.split('@')[0].toLowerCase();
  const referralCode = code ? code.slice(0, 64) : null;

  // 2. First-time registration
  if (cmd === '/start') {
    const { data: customer, error } = await getCustomer(user.id);

    if (error) {
      await sendMessage(chatId, 'Registration is temporarily unavailable. Please try again later.');
      return Response.json({ ok: true });
    }

    if (customer?.phone) {
      const savedCode = customer.referral_code || referralCode;

      if (!customer.referral_code && referralCode) {
        await db
          .from('customers')
          .update({ referral_code: referralCode })
          .eq('telegram_user_id', user.id);
      }

      await sendMessage(
        chatId,
        '🌿 <b>Welcome back to Eva Organic!</b>\n\nYour registration is complete.',
        openAppButton(savedCode)
      );

      return Response.json({ ok: true });
    }

    const profile = {
      first_name: user.first_name || '',
      last_name: user.last_name || '',
      username: user.username || null,
    };

    if (customer) {
      await db
        .from('customers')
        .update({
          ...profile,
          referral_code: customer.referral_code || referralCode,
        })
        .eq('telegram_user_id', user.id);
    } else {
      const { error: insertError } = await db
        .from('customers')
        .insert({
          telegram_user_id: user.id,
          ...profile,
          referral_code: referralCode,
          registration_status: 'pending_phone',
        });

      if (insertError) {
        await sendMessage(chatId, 'We could not start registration. Please try again later.');
        return Response.json({ ok: true });
      }
    }

    await sendMessage(
      chatId,
      `🌿 <b>Welcome to Eva Organic!</b>

እንኳን ወደ Eva Organic በደህና መጡ!

To register, please share your phone number using the Telegram button below.

Your number will be saved in your private customer profile.`,
      contactKeyboard
    );

    return Response.json({ ok: true });
  }

  // 3. Existing bot commands
  else if (cmd === '/help') {
    await sendMessage(
      chatId,
      `🌿 <b>Eva Organic — Help</b>

🛍️ /shop — Browse products
🌱 /plan — Explore hair-care plans
📦 /orders — View orders
💬 /support — Contact support`,
      {
        inline_keyboard: [
          [{ text: '🛍️ Open Eva Organic', web_app: { url: process.env.APP_URL } }],
          [{ text: '💬 Customer Support', url: 'https://t.me/tchewatasupport' }],
        ],
      }
    );
  }

  else if (cmd === '/shop') {
    await sendMessage(
      chatId,
      '🛍️ <b>Eva Organic Shop</b>\n\nExplore our hair-care products.',
      {
        inline_keyboard: [
          [{ text: '🛍️ Open Product Catalogue', web_app: { url: `${process.env.APP_URL}/shop` } }],
        ],
      }
    );
  }

  else if (cmd === '/plan') {
    await sendMessage(
      chatId,
      '🌱 Explore your hair-care plan.',
      {
        inline_keyboard: [
          [{ text: 'Open Hair Care Plan', web_app: { url: `${process.env.APP_URL}/plan` } }],
        ],
      }
    );
  }

  else if (cmd === '/orders') {
    await sendMessage(
      chatId,
      '📦 <b>Your Orders</b>\n\nOpen Eva Organic to view your orders.',
      {
        inline_keyboard: [
          [{ text: 'View My Orders', web_app: { url: `${process.env.APP_URL}/orders` } }],
        ],
      }
    );
  }

  else if (cmd === '/support') {
    await sendMessage(
      chatId,
      '💬 <b>Eva Organic Customer Support</b>',
      {
        inline_keyboard: [
          [{ text: 'Contact Support', url: 'https://t.me/tchewatasupport' }],
        ],
      }
    );
  }

  return Response.json({ ok: true });
}
