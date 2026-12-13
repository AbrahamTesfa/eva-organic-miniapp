create table if not exists plans (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  client_tg_id bigint,
  advisor_tg_id bigint not null,
  client_name text not null,
  problems text[] not null,
  method text not null check (method in ('LOC','LCO')),
  wash_every_days int not null default 7,
  note text,
  created_at timestamptz not null default now()
);
-- Eva Organic customer registration
create table if not exists customers (
  telegram_user_id bigint primary key,
  first_name text,
  last_name text,
  username text,
  phone text,
  referral_code text,
  registration_status text not null default 'pending_phone'
    check (registration_status in ('pending_phone', 'complete')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table customers enable row level security;


create table if not exists checkins (
  plan_id uuid references plans(id) on delete cascade,
  week int not null check (week between 1 and 12),
  wash boolean default false,
  loc boolean default false,
  massage boolean default false,
  scalp_ok boolean default false,
  updated_at timestamptz default now(),
  primary key (plan_id, week)
);
-- All access goes through the server with the service key; block direct public access.
alter table plans enable row level security;
alter table checkins enable row level security;

-- Eva Organic shop (ETB). Orders are created with cash-on-delivery only;
-- connect a verified payment provider before enabling online payment.
create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  category text not null default 'General',
  price_etb numeric(12,2) not null check (price_etb >= 0),
  image_url text,
  stock integer not null default 0 check (stock >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  telegram_user_id bigint not null,
  customer_name text not null,
  phone text not null,
  delivery_address text not null,
  payment_method text not null default 'cash_on_delivery' check (payment_method in ('cash_on_delivery')),
  status text not null default 'pending' check (status in ('pending','confirmed','processing','shipped','delivered','cancelled')),
  total_etb numeric(12,2) not null check (total_etb >= 0),
  created_at timestamptz not null default now()
);
create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  product_name text not null,
  quantity integer not null check (quantity > 0),
  unit_price_etb numeric(12,2) not null check (unit_price_etb >= 0)
);
alter table products enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
