-- Hawaa Homewear — Supabase Schema
-- Paste this once into Supabase Dashboard -> SQL Editor -> Run

create table if not exists public.store_settings (
  id text primary key default 'main',
  store_name text not null default 'Hawaa',
  arabic_name text not null default 'حواء',
  tagline text not null default 'Made for slow mornings & cozy nights',
  sub_tagline text not null default 'Homewear you''ll never want to take off',
  announcement text not null default 'Delivery all over Cairo & Giza · Free delivery on orders above 1,200 EGP',
  delivery_note text not null default 'Doorstep delivery across Cairo & Giza within 2–3 working days',
  delivery_fee_cairo numeric not null default 65,
  delivery_fee_giza numeric not null default 65,
  free_delivery_threshold numeric not null default 1200,
  currency text not null default 'EGP',
  instagram_handle text not null default '@hawaa_homewear',
  instagram_url text not null default 'https://www.instagram.com/hawaa_homewear',
  whatsapp_number text not null default '',
  admin_pin text not null default '1234',
  theme_config jsonb not null default '{}'::jsonb
);

create table if not exists public.categories (
  id text primary key,
  name text not null,
  arabic_name text not null default '',
  slug text not null,
  description text not null default '',
  image text not null default '',
  sort_order integer not null default 0
);

create table if not exists public.products (
  id text primary key,
  name text not null,
  arabic_name text not null default '',
  category_id text not null,
  price numeric not null default 0,
  compare_at_price numeric,
  description text not null default '',
  fabric text not null default '',
  sizes jsonb not null default '[]'::jsonb,
  colors jsonb not null default '[]'::jsonb,
  images jsonb not null default '[]'::jsonb,
  in_stock boolean not null default true,
  featured boolean not null default false,
  badge text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id text primary key,
  order_number text not null,
  customer_name text not null,
  phone text not null,
  city text not null,
  area text not null,
  address text not null,
  notes text not null default '',
  items jsonb not null default '[]'::jsonb,
  subtotal numeric not null default 0,
  delivery_fee numeric not null default 0,
  total numeric not null default 0,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

-- Enable Row Level Security (all reads/writes happen securely via the server API using service_role)
alter table public.store_settings enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;

-- Create public bucket for uploaded product & category photos
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read product images" on storage.objects;
create policy "Public read product images"
  on storage.objects for select
  using (bucket_id = 'product-images');
