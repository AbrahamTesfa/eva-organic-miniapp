# Eva Organic Telegram Mini App

Next.js 14 + Supabase + Telegram Web App. Includes the original 12-week hair-care plan and advisor workflow, plus a first shop release with catalogue, ETB pricing, cash-on-delivery orders, order tracking, and an owner-only admin dashboard.

## Deploy / update
1. Keep a backup of your current repository before replacing its files with this project.
2. In Supabase SQL Editor, run the complete `supabase/schema.sql`. It preserves the original `plans` and `checkins` tables and adds shop tables.
3. Set the environment variables in `.env.example` in Vercel. Add your Telegram numeric ID to `OWNER_TG_IDS`. Keep `SUPABASE_SERVICE_KEY` server-side; never prefix it with `NEXT_PUBLIC_`.
4. Push to GitHub and redeploy on Vercel. Confirm `APP_URL` is the deployed HTTPS URL and the Telegram bot menu button points to it.
5. Open the Mini App inside Telegram. Visit `/admin` to add products and manage orders.

## Shop features
- Product catalogue with image URL, category, description, ETB price and stock.
- Cart and checkout with customer name, phone and delivery address.
- Cash-on-delivery order submission and customer order history/status.
- Owner-only product/inventory and order-status management.
- The same catalogue can also be maintained directly in Supabase.

## Important before public launch
- Online payment is **not integrated**. Checkout currently accepts cash on delivery only. Do not advertise online payment until a provider is integrated and payment callbacks are verified server-side.
- The order endpoint checks stock and updates inventory, but a high-volume shop should move checkout into a PostgreSQL transaction/RPC to make stock reservation fully atomic and prevent simultaneous checkout races.
- Add delivery fees/areas, cancellation/refund rules, customer consent and data deletion, and test the Telegram/Vercel production flow before accepting real orders.
- All private database operations use the server-side Supabase service key. Keep the GitHub repository private and never expose this key in browser code.

## Existing hair-plan flow
The advisor creates a plan at `/advisor`; clients open their personal Telegram link and track their 12-week checklist. `ADVISOR_IDS` controls advisor access. `OWNER_TG_IDS` separately controls shop administration.


## Navigation update
- The customer app now uses persistent bottom tabs: Home, Plan, Shop, Orders and Profile.
- The former customer top navigation pills have been removed.
- Staff links remain available from Home and Profile for authorized advisors/owners.
