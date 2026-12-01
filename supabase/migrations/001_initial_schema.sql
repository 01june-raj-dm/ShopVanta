-- ShopVanta Initial PostgreSQL Schema, RLS Policies, Triggers & Storage
-- Run this in Supabase SQL Editor or via `supabase db push`

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- 1. TABLES
-- ---------------------------------------------------------------------------

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  image_url text,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  sku text unique,
  short_description text not null default '',
  description text not null default '',
  regular_price numeric(10, 2) not null check (regular_price >= 0),
  discount_price numeric(10, 2) check (
    discount_price is null or (discount_price >= 0 and discount_price <= regular_price)
  ),
  category_id uuid references public.categories(id) on delete set null,
  images text[] not null default '{}',
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  is_featured boolean not null default false,
  is_trending boolean not null default false,
  is_bestseller boolean not null default false,
  is_new_arrival boolean not null default false,
  is_active boolean not null default true,
  rating_avg numeric(3, 2) not null default 0,
  rating_count integer not null default 0,
  meta_title text,
  meta_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_category on public.products(category_id);
create index if not exists idx_products_active_flags on public.products(is_active, is_featured, is_trending, is_bestseller, is_new_arrival);

create table if not exists public.customers (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null unique,
  phone text,
  address text,
  city text,
  state text,
  pin_code text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_id uuid references public.customers(id) on delete set null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  shipping_address text not null,
  city text not null,
  state text not null,
  pin_code text not null,
  subtotal numeric(10, 2) not null check (subtotal >= 0),
  discount_total numeric(10, 2) not null default 0 check (discount_total >= 0),
  shipping_cost numeric(10, 2) not null default 0 check (shipping_cost >= 0),
  total_amount numeric(10, 2) not null check (total_amount >= 0),
  payment_method text not null check (payment_method in ('razorpay', 'cod')),
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  order_status text not null default 'pending' check (order_status in ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled')),
  razorpay_order_id text unique,
  razorpay_payment_id text,
  razorpay_signature text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_customer on public.orders(customer_id);
create index if not exists idx_orders_created_at on public.orders(created_at desc);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  product_slug text not null,
  product_image text,
  unit_price numeric(10, 2) not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0),
  line_total numeric(10, 2) not null check (line_total >= 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_order_items_order on public.order_items(order_id);

create table if not exists public.product_reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  customer_id uuid references public.customers(id) on delete set null,
  author_name text not null,
  rating integer not null check (rating between 1 and 5),
  title text not null default '',
  comment text not null,
  is_verified_purchase boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_reviews_product on public.product_reviews(product_id, created_at desc);

create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text not null,
  content text not null,
  featured_image text,
  image_alt text not null default '',
  category text not null default 'Shopping Guides',
  author_name text not null default 'ShopVanta Editorial',
  is_published boolean not null default true,
  published_at timestamptz not null default now(),
  meta_title text,
  meta_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_blog_posts_published on public.blog_posts(is_published, published_at desc);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text not null,
  subject text not null default 'General Inquiry',
  message text not null,
  status text not null default 'new' check (status in ('new', 'read', 'replied', 'archived')),
  created_at timestamptz not null default now()
);

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 2. HELPER FUNCTIONS & TRIGGERS
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_categories_updated_at on public.categories;
create trigger trg_categories_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

drop trigger if exists trg_customers_updated_at on public.customers;
create trigger trg_customers_updated_at
  before update on public.customers
  for each row execute function public.set_updated_at();

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

drop trigger if exists trg_blog_posts_updated_at on public.blog_posts;
create trigger trg_blog_posts_updated_at
  before update on public.blog_posts
  for each row execute function public.set_updated_at();

-- Automatically provision a customer profile when a new Supabase auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.customers (id, full_name, email, phone, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(coalesce(new.email, ''), '@', 1)),
    coalesce(new.email, ''),
    new.raw_user_meta_data ->> 'phone',
    'customer'
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = case
          when public.customers.full_name = '' then excluded.full_name
          else public.customers.full_name
        end;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Security helper checking if current authenticated user is an admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.customers
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- Prevent non-admin users from escalating their own role
create or replace function public.prevent_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    if auth.uid() is not null and not public.is_admin() then
      raise exception 'Only administrators can change customer roles.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_role_escalation on public.customers;
create trigger trg_prevent_role_escalation
  before update on public.customers
  for each row execute function public.prevent_role_escalation();

-- Recalculate product rating summary whenever reviews change
create or replace function public.refresh_product_rating()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_product_id uuid;
begin
  v_product_id := coalesce(new.product_id, old.product_id);
  update public.products
  set
    rating_avg = coalesce((select round(avg(rating)::numeric, 2) from public.product_reviews where product_id = v_product_id), 0),
    rating_count = (select count(*)::integer from public.product_reviews where product_id = v_product_id)
  where id = v_product_id;
  return null;
end;
$$;

drop trigger if exists trg_refresh_product_rating on public.product_reviews;
create trigger trg_refresh_product_rating
  after insert or update or delete on public.product_reviews
  for each row execute function public.refresh_product_rating();

-- Atomic stock decrement RPC to prevent race-condition overselling
create or replace function public.decrement_product_stock(p_product_id uuid, p_qty integer)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_updated integer;
begin
  if p_qty <= 0 then
    return false;
  end if;

  update public.products
  set stock_quantity = stock_quantity - p_qty
  where id = p_product_id
    and is_active = true
    and stock_quantity >= p_qty;

  get diagnostics v_updated = row_count;
  return v_updated = 1;
end;
$$;

-- ---------------------------------------------------------------------------
-- 3. ROW LEVEL SECURITY (RLS)
-- ---------------------------------------------------------------------------

alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.product_reviews enable row level security;
alter table public.blog_posts enable row level security;
alter table public.contact_messages enable row level security;
alter table public.newsletter_subscribers enable row level security;

-- Categories
drop policy if exists "Public can view categories" on public.categories;
create policy "Public can view categories"
  on public.categories for select
  using (true);

drop policy if exists "Admins can manage categories" on public.categories;
create policy "Admins can manage categories"
  on public.categories for all
  using (public.is_admin())
  with check (public.is_admin());

-- Products
drop policy if exists "Public can view active products" on public.products;
create policy "Public can view active products"
  on public.products for select
  using (is_active = true or public.is_admin());

drop policy if exists "Admins can manage products" on public.products;
create policy "Admins can manage products"
  on public.products for all
  using (public.is_admin())
  with check (public.is_admin());

-- Customers
drop policy if exists "Users can view own customer profile" on public.customers;
create policy "Users can view own customer profile"
  on public.customers for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Users can update own customer profile" on public.customers;
create policy "Users can update own customer profile"
  on public.customers for update
  using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

drop policy if exists "Admins can insert customers" on public.customers;
create policy "Admins can insert customers"
  on public.customers for insert
  with check (auth.uid() = id or public.is_admin());

-- Orders
drop policy if exists "Customers can view own orders" on public.orders;
create policy "Customers can view own orders"
  on public.orders for select
  using (auth.uid() = customer_id or public.is_admin());

drop policy if exists "Admins can manage orders" on public.orders;
create policy "Admins can manage orders"
  on public.orders for all
  using (public.is_admin())
  with check (public.is_admin());

-- Order Items
drop policy if exists "Customers can view own order items" on public.order_items;
create policy "Customers can view own order items"
  on public.order_items for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id
        and (o.customer_id = auth.uid() or public.is_admin())
    )
  );

drop policy if exists "Admins can manage order items" on public.order_items;
create policy "Admins can manage order items"
  on public.order_items for all
  using (public.is_admin())
  with check (public.is_admin());

-- Product Reviews
drop policy if exists "Public can view product reviews" on public.product_reviews;
create policy "Public can view product reviews"
  on public.product_reviews for select
  using (true);

drop policy if exists "Authenticated users can submit reviews" on public.product_reviews;
create policy "Authenticated users can submit reviews"
  on public.product_reviews for insert
  with check (auth.uid() is not null and (customer_id is null or customer_id = auth.uid()));

drop policy if exists "Admins can manage reviews" on public.product_reviews;
create policy "Admins can manage reviews"
  on public.product_reviews for all
  using (public.is_admin())
  with check (public.is_admin());

-- Blog Posts
drop policy if exists "Public can view published blog posts" on public.blog_posts;
create policy "Public can view published blog posts"
  on public.blog_posts for select
  using (is_published = true or public.is_admin());

drop policy if exists "Admins can manage blog posts" on public.blog_posts;
create policy "Admins can manage blog posts"
  on public.blog_posts for all
  using (public.is_admin())
  with check (public.is_admin());

-- Contact Messages
drop policy if exists "Anyone can submit contact messages" on public.contact_messages;
create policy "Anyone can submit contact messages"
  on public.contact_messages for insert
  with check (true);

drop policy if exists "Admins can read and manage contact messages" on public.contact_messages;
create policy "Admins can read and manage contact messages"
  on public.contact_messages for select
  using (public.is_admin());

drop policy if exists "Admins can update contact messages" on public.contact_messages;
create policy "Admins can update contact messages"
  on public.contact_messages for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete contact messages" on public.contact_messages;
create policy "Admins can delete contact messages"
  on public.contact_messages for delete
  using (public.is_admin());

-- Newsletter Subscribers
drop policy if exists "Anyone can subscribe to newsletter" on public.newsletter_subscribers;
create policy "Anyone can subscribe to newsletter"
  on public.newsletter_subscribers for insert
  with check (true);

drop policy if exists "Admins can view newsletter subscribers" on public.newsletter_subscribers;
create policy "Admins can view newsletter subscribers"
  on public.newsletter_subscribers for select
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- 4. STORAGE BUCKETS & ACCESS POLICIES
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values
  ('product-images', 'product-images', true),
  ('blog-images', 'blog-images', true)
on conflict (id) do nothing;

drop policy if exists "Public read access for product and blog images" on storage.objects;
create policy "Public read access for product and blog images"
  on storage.objects for select
  using (bucket_id in ('product-images', 'blog-images'));

drop policy if exists "Admins can upload product and blog images" on storage.objects;
create policy "Admins can upload product and blog images"
  on storage.objects for insert
  with check (
    bucket_id in ('product-images', 'blog-images')
    and public.is_admin()
  );

drop policy if exists "Admins can update product and blog images" on storage.objects;
create policy "Admins can update product and blog images"
  on storage.objects for update
  using (
    bucket_id in ('product-images', 'blog-images')
    and public.is_admin()
  );

drop policy if exists "Admins can delete product and blog images" on storage.objects;
create policy "Admins can delete product and blog images"
  on storage.objects for delete
  using (
    bucket_id in ('product-images', 'blog-images')
    and public.is_admin()
  );
