-- Quote requests from the website. Run once in the Supabase dashboard: SQL Editor > New query.
create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  reference text not null unique,
  type text not null check (type in ('service', 'parts', 'project')),
  name text not null,
  company text,
  email text,
  phone text,
  city text,
  service text,
  equipment_type text,
  model text,
  serial text,
  part_number text,
  quantity integer,
  product_id text,
  message text,
  email_sent boolean not null default false
);

create index enquiries_created_at_idx on public.enquiries (created_at desc);

-- Personal details: no policies are defined, so public (publishable) keys can read and write nothing.
alter table public.enquiries enable row level security;
revoke all on public.enquiries from anon, authenticated;
-- The website's server uses the secret key. It can add rows and mark them as emailed.
grant select, insert, update on public.enquiries to service_role;
