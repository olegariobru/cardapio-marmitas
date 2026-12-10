-- Rode no SQL Editor do Supabase.
create table public.admins (
  user_id uuid primary key references auth.users on delete cascade
);

create table public.dishes (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 1 and 80),
  category text not null check (category in ('fitness','low_carb')),
  description text not null default '',
  price_cents int not null check (price_cents > 0),
  kcal int not null check (kcal >= 0),
  protein_g int not null check (protein_g >= 0),
  carbs_g int not null check (carbs_g >= 0),
  fat_g int not null check (fat_g >= 0),
  image_url text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.kits (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 1 and 80),
  size int not null check (size between 2 and 40),
  price_cents int not null check (price_cents > 0),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_phone text not null,
  address text not null,
  items jsonb not null,
  total_cents int not null check (total_cents > 0),
  status text not null default 'aguardando_pagamento' check (status in
    ('aguardando_pagamento','pago','pagamento_recusado','em_preparo','entregue','cancelado')),
  mp_payment_id text,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;
alter table public.dishes enable row level security;
alter table public.kits   enable row level security;
alter table public.orders enable row level security;

create policy "ver o proprio acesso" on public.admins for select using (user_id = auth.uid());

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

create policy "ler pratos ativos" on public.dishes for select using (active or public.is_admin());
create policy "admin pratos" on public.dishes for all using (public.is_admin()) with check (public.is_admin());
create policy "ler kits ativos" on public.kits for select using (active or public.is_admin());
create policy "admin kits" on public.kits for all using (public.is_admin()) with check (public.is_admin());

-- Pedidos: o cliente não tem acesso direto. A criação é feita pelo servidor (service role).
create policy "admin le pedidos" on public.orders for select using (public.is_admin());
create policy "admin atualiza pedidos" on public.orders for update using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('pratos', 'pratos', true, 3145728, array['image/jpeg','image/png','image/webp']);
create policy "admin envia fotos" on storage.objects for insert
  with check (bucket_id = 'pratos' and public.is_admin());

-- Depois de criar seu usuário em Authentication, libere o painel:
-- insert into public.admins (user_id) select id from auth.users where email = 'SEU_EMAIL';
