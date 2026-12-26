-- GLTS stock. Run once in the Supabase SQL Editor, after crm.sql.
-- The quantity on hand is always added up from the movements. Invoices take stock out by themselves.

create table public.products (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and slug <> 'category'), -- web address; never changes
  name text not null,
  brand text, part_number text,
  part_key text generated always as (upper(regexp_replace(coalesce(part_number, ''), '[^A-Za-z0-9]', '', 'g'))) stored,
  category text, -- a slug from src/content/categories.ts, or empty for other parts
  description text,
  unit text not null default 'Nos',
  price numeric(14,2) check (price >= 0), -- suggested on invoices; never shown on the website
  reorder_at numeric(14,3) not null default 0 check (reorder_at >= 0),
  shelf text, notes text,
  on_website boolean not null default false,
  active boolean not null default true,
  photo text, photo_width integer, photo_height integer,
  check ((photo is null) = (photo_width is null) and (photo is null) = (photo_height is null))
);
create unique index products_part_idx on public.products (lower(coalesce(brand, '')), part_key) where part_key <> '';

create table public.stock_moves (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  product_id uuid not null references public.products,
  happened_on date not null,
  kind text not null check (kind in ('opening', 'purchase', 'returned', 'invoice', 'used', 'correction')),
  quantity numeric(14,3) not null check (quantity <> 0), -- in is positive, out is negative
  unit_cost numeric(14,2) check (unit_cost >= 0),
  document_id uuid references public.documents,
  note text,
  voided_at timestamptz,
  check ((kind = 'invoice') = (document_id is not null)),
  check (kind = 'correction' or (kind in ('invoice', 'used')) = (quantity < 0))
);
create index stock_moves_product_idx on public.stock_moves (product_id);
create index stock_moves_document_idx on public.stock_moves (document_id);

create view public.product_stock with (security_invoker = on) as
  select p.*, coalesce(m.on_hand, 0) as on_hand, m.average_cost
  from public.products p
  left join (
    select product_id, sum(quantity) as on_hand,
      round(sum(quantity * unit_cost) filter (where quantity > 0) / nullif(sum(quantity) filter (where quantity > 0 and unit_cost is not null), 0), 2) as average_cost
    from public.stock_moves where voided_at is null group by 1
  ) m on m.product_id = p.id;

-- Stock can never go below zero. The product row is locked, so two sales cannot take the same item.
create function public.check_stock() returns trigger language plpgsql set search_path = '' as $$
declare item public.products; others numeric;
begin
  select * into item from public.products where id = new.product_id for update;
  select coalesce(sum(quantity), 0) into others from public.stock_moves where product_id = new.product_id and voided_at is null and id <> new.id;
  if new.voided_at is not null then
    if old.quantity > 0 and others < 0 then raise exception 'This stock has already been used, so the entry cannot be removed.'; end if;
  elsif new.quantity < 0 and others + new.quantity < 0 then
    raise exception 'Only % % of % in stock.', trim(to_char(greatest(others, 0), 'FM999,999,999,990.###'), '.'), item.unit, item.name;
  end if;
  return new;
end $$;
create trigger check_stock before insert or update on public.stock_moves for each row execute function public.check_stock();

-- Items picked from stock leave it when the invoice is saved, and come back when it is changed or cancelled.
create function public.invoice_stock() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.kind <> 'invoice' then return null; end if;
  if tg_op = 'UPDATE' then
    if new.items = old.items and new.status = old.status and new.issued_on = old.issued_on then return null; end if;
    update public.stock_moves set voided_at = now() where document_id = new.id and voided_at is null;
  end if;
  if new.status <> 'cancelled' then
    insert into public.stock_moves (product_id, happened_on, kind, quantity, document_id)
    select (i ->> 'product_id')::uuid, new.issued_on, 'invoice', -sum((i ->> 'quantity')::numeric), new.id
    from jsonb_array_elements(new.items) i where i ->> 'product_id' is not null group by 1 order by 1;
  end if;
  return null;
end $$;
create trigger invoice_stock after insert or update on public.documents for each row execute function public.invoice_stock();

-- Private storage for product photos. The website serves them itself.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-photos', 'product-photos', false, 3145728, array['image/jpeg']) on conflict (id) do nothing;

alter table public.products enable row level security;
alter table public.stock_moves enable row level security;
revoke all on public.products, public.stock_moves, public.product_stock from anon, authenticated;
revoke all on function public.check_stock(), public.invoice_stock() from public, anon, authenticated;
grant select, insert, update on public.products, public.stock_moves to service_role;
grant select on public.product_stock to service_role;
grant execute on function public.check_stock(), public.invoice_stock() to service_role;
