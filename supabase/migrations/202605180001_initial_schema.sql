create extension if not exists "pgcrypto";

create type public.user_role as enum ('seeker', 'provider', 'admin');
create type public.order_status as enum (
  'pending_payment',
  'open',
  'accepted',
  'in_progress',
  'completed',
  'confirmed',
  'cancelled'
);
create type public.payment_status as enum ('pending', 'paid', 'failed', 'refunded');
create type public.payout_status as enum ('pending', 'processing', 'paid', 'failed');
create type public.proof_media_type as enum ('photo', 'video');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.user_role not null,
  full_name text not null,
  phone text not null unique,
  avatar_url text,
  consent_kvkk_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.provider_profiles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  rating numeric(3, 2) not null default 0,
  review_count integer not null default 0,
  encrypted_iban text,
  encrypted_identity_number text,
  identity_document_path text,
  is_kyc_verified boolean not null default false,
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.provider_service_areas (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.provider_profiles(user_id) on delete cascade,
  city text not null,
  district text,
  cemetery_name text,
  created_at timestamptz not null default now()
);

create table public.graves (
  id uuid primary key default gen_random_uuid(),
  seeker_id uuid not null references public.profiles(id) on delete cascade,
  cemetery_name text not null,
  city text not null,
  district text,
  section text,
  description text,
  latitude numeric(10, 7),
  longitude numeric(10, 7),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  base_price_kurus integer not null check (base_price_kurus >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.service_addons (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price_kurus integer not null check (price_kurus >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  seeker_id uuid not null references public.profiles(id),
  provider_id uuid references public.provider_profiles(user_id),
  grave_id uuid not null references public.graves(id),
  status public.order_status not null default 'pending_payment',
  scheduled_start_at timestamptz not null,
  scheduled_end_at timestamptz not null,
  note text,
  subtotal_kurus integer not null check (subtotal_kurus >= 0),
  platform_fee_kurus integer not null check (platform_fee_kurus >= 0),
  total_kurus integer not null check (total_kurus >= 0),
  accepted_at timestamptz,
  started_at timestamptz,
  completed_at timestamptz,
  confirmed_at timestamptz,
  auto_confirm_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint orders_schedule_check check (scheduled_end_at > scheduled_start_at)
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  service_id uuid not null references public.services(id),
  quantity integer not null default 1 check (quantity > 0),
  unit_price_kurus integer not null check (unit_price_kurus >= 0),
  addon_snapshot jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table public.order_proofs (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  provider_id uuid not null references public.provider_profiles(user_id),
  media_type public.proof_media_type not null,
  storage_path text not null,
  latitude numeric(10, 7),
  longitude numeric(10, 7),
  captured_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  iyzico_conversation_id text not null unique,
  iyzico_payment_id text,
  checkout_token text,
  status public.payment_status not null default 'pending',
  amount_kurus integer not null check (amount_kurus >= 0),
  raw_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.payouts (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.provider_profiles(user_id),
  order_id uuid not null references public.orders(id),
  amount_kurus integer not null check (amount_kurus >= 0),
  status public.payout_status not null default 'pending',
  paid_at timestamptz,
  bank_reference text,
  created_at timestamptz not null default now()
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders(id) on delete cascade,
  seeker_id uuid not null references public.profiles(id),
  provider_id uuid not null references public.provider_profiles(user_id),
  rating integer not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null,
  data jsonb not null default '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.push_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  expo_push_token text not null unique,
  platform text,
  created_at timestamptz not null default now()
);

create index provider_service_areas_lookup_idx on public.provider_service_areas(city, district, cemetery_name);
create index graves_seeker_idx on public.graves(seeker_id);
create index orders_seeker_idx on public.orders(seeker_id, created_at desc);
create index orders_provider_idx on public.orders(provider_id, created_at desc);
create index orders_open_idx on public.orders(status, scheduled_start_at);
create index proofs_order_idx on public.order_proofs(order_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger provider_profiles_updated_at before update on public.provider_profiles
  for each row execute function public.set_updated_at();
create trigger graves_updated_at before update on public.graves
  for each row execute function public.set_updated_at();
create trigger orders_updated_at before update on public.orders
  for each row execute function public.set_updated_at();
create trigger payments_updated_at before update on public.payments
  for each row execute function public.set_updated_at();

create or replace function public.confirm_expired_orders()
returns void
language sql
security definer
set search_path = public
as $$
  update public.orders
  set status = 'confirmed',
      confirmed_at = now(),
      updated_at = now()
  where status = 'completed'
    and auto_confirm_at is not null
    and auto_confirm_at <= now();
$$;

alter table public.profiles enable row level security;
alter table public.provider_profiles enable row level security;
alter table public.provider_service_areas enable row level security;
alter table public.graves enable row level security;
alter table public.services enable row level security;
alter table public.service_addons enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_proofs enable row level security;
alter table public.payments enable row level security;
alter table public.payouts enable row level security;
alter table public.reviews enable row level security;
alter table public.notifications enable row level security;
alter table public.push_tokens enable row level security;

create policy "profiles self read" on public.profiles for select using (auth.uid() = id);
create policy "profiles self update" on public.profiles for update using (auth.uid() = id);
create policy "profiles self insert" on public.profiles for insert with check (auth.uid() = id);

create policy "providers public verified read" on public.provider_profiles
  for select using (is_kyc_verified or auth.uid() = user_id);
create policy "providers self write" on public.provider_profiles
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "provider areas public read" on public.provider_service_areas for select using (true);
create policy "provider areas self write" on public.provider_service_areas
  for all using (auth.uid() = provider_id) with check (auth.uid() = provider_id);

create policy "graves seeker own" on public.graves
  for all using (auth.uid() = seeker_id) with check (auth.uid() = seeker_id);

create policy "services public read" on public.services for select using (is_active);
create policy "addons public read" on public.service_addons for select using (is_active);

create policy "orders participants read" on public.orders
  for select using (auth.uid() = seeker_id or auth.uid() = provider_id);
create policy "orders seeker insert" on public.orders
  for insert with check (auth.uid() = seeker_id);
create policy "orders participants update" on public.orders
  for update using (auth.uid() = seeker_id or auth.uid() = provider_id);

create policy "order items participants read" on public.order_items
  for select using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and (o.seeker_id = auth.uid() or o.provider_id = auth.uid())
    )
  );

create policy "proofs participants read" on public.order_proofs
  for select using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and (o.seeker_id = auth.uid() or o.provider_id = auth.uid())
    )
  );
create policy "proofs provider insert" on public.order_proofs
  for insert with check (auth.uid() = provider_id);

create policy "payments seeker read" on public.payments
  for select using (
    exists (select 1 from public.orders o where o.id = order_id and o.seeker_id = auth.uid())
  );

create policy "payouts provider read" on public.payouts
  for select using (auth.uid() = provider_id);

create policy "reviews participants read" on public.reviews
  for select using (auth.uid() = seeker_id or auth.uid() = provider_id);
create policy "reviews seeker insert" on public.reviews
  for insert with check (auth.uid() = seeker_id);

create policy "notifications own" on public.notifications
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "push tokens own" on public.push_tokens
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

insert into storage.buckets (id, name, public)
values ('proofs', 'proofs', false), ('kyc-documents', 'kyc-documents', false)
on conflict (id) do nothing;
