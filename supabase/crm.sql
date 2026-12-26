-- GLTS CRM. Run once in the Supabase dashboard: SQL Editor > New query.
-- Only the website's server (secret key) can use these tables. Nothing is ever deleted:
-- wrong cash entries are voided and wrong invoices are cancelled, so the history stays.

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null unique,
  contact_person text, phone text, email text, address text, ntn text, strn text, notes text,
  payment_days integer not null default 60 check (payment_days between 0 and 365),
  -- What the client deducts before paying, in percent. Copied to each invoice, where it can be changed.
  goods_income_wht numeric(5,2) not null default 5.5 check (goods_income_wht between 0 and 100),
  services_income_wht numeric(5,2) not null default 15 check (services_income_wht between 0 and 100),
  goods_sales_wht numeric(5,2) not null default 0 check (goods_sales_wht between 0 and 100),
  services_sales_wht numeric(5,2) not null default 20 check (services_sales_wht between 0 and 100),
  active boolean not null default true
);

create table public.accounts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null unique,
  type text not null default 'bank' check (type in ('bank', 'cash')),
  opening_balance numeric(14,2) not null default 0,
  active boolean not null default true
);
insert into public.accounts (name, type) values
  ('Company Meezan Bank', 'bank'), ('Company Al Habib Bank', 'bank'), ('Sami''s Meezan Bank', 'bank'), ('Cash In Hand', 'cash');

create table public.employees (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null unique,
  job_title text, phone text, notes text,
  salary numeric(14,2) not null default 0 check (salary >= 0),
  allowance numeric(14,2) not null default 0 check (allowance >= 0),
  active boolean not null default true
);

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('quotation', 'invoice')),
  number text not null,
  seq integer not null,
  tax_type text not null check (tax_type in ('gst', 'srb', 'none')),
  status text not null,
  client_id uuid not null references public.clients,
  buyer jsonb not null, -- client details as they were on the document
  quotation_id uuid references public.documents,
  issued_on date not null,
  submitted_on date,
  due_on date,
  valid_until date,
  reference text, location text, terms text, notes text,
  items jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) between 1 and 200),
  tax_rate numeric(5,2) not null check (tax_rate between 0 and 100),
  income_wht_rate numeric(5,2) not null default 0 check (income_wht_rate between 0 and 100),
  sales_wht_rate numeric(5,2) not null default 0 check (sales_wht_rate between 0 and 100),
  subtotal numeric(14,2) not null check (subtotal >= 0),
  tax numeric(14,2) not null check (tax >= 0),
  total numeric(14,2) not null check (total = subtotal + tax),
  income_wht numeric(14,2) not null default 0,
  sales_wht numeric(14,2) not null default 0,
  adjustment numeric(14,2) not null default 0, -- small difference written off
  receivable numeric(14,2) not null generated always as (subtotal + tax - income_wht - sales_wht - adjustment) stored check (receivable >= 0),
  unique (kind, number),
  check ((kind = 'invoice' and status in ('open', 'cancelled')) or (kind = 'quotation' and status in ('draft', 'sent', 'accepted', 'rejected')))
);
create index documents_client_idx on public.documents (client_id);

create table public.payroll (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  employee_id uuid not null references public.employees,
  month date not null check (extract(day from month) = 1),
  salary numeric(14,2) not null check (salary >= 0),
  allowance numeric(14,2) not null default 0 check (allowance >= 0),
  bonus numeric(14,2) not null default 0 check (bonus >= 0),
  loan_deduction numeric(14,2) not null default 0 check (loan_deduction >= 0),
  other_deduction numeric(14,2) not null default 0 check (other_deduction >= 0),
  net numeric(14,2) not null generated always as (salary + allowance + bonus - loan_deduction - other_deduction) stored check (net >= 0),
  notes text,
  unique (employee_id, month)
);

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  happened_on date not null,
  kind text not null default 'general' check (kind in ('general', 'transfer', 'invoice_payment', 'salary', 'loan_given', 'loan_repaid')),
  direction text not null check (direction in ('in', 'out', 'transfer')),
  account_id uuid not null references public.accounts,
  to_account_id uuid references public.accounts,
  amount numeric(14,2) not null check (amount > 0),
  description text not null,
  category text not null,
  client_id uuid references public.clients,
  document_id uuid references public.documents,
  employee_id uuid references public.employees,
  payroll_id uuid references public.payroll,
  voided_at timestamptz,
  check ((direction = 'transfer') = (kind = 'transfer') and (direction = 'transfer') = (to_account_id is not null) and to_account_id is distinct from account_id),
  check ((kind = 'invoice_payment') = (document_id is not null) and (kind = 'salary') = (payroll_id is not null)),
  check (kind not in ('invoice_payment', 'loan_repaid') or direction = 'in'),
  check (kind not in ('salary', 'loan_given') or direction = 'out'),
  check (kind not in ('salary', 'loan_given', 'loan_repaid') or employee_id is not null)
);
create index transactions_date_idx on public.transactions (happened_on, created_at);
create index transactions_document_idx on public.transactions (document_id);
create index transactions_payroll_idx on public.transactions (payroll_id);

-- Balances are always added up from the entries, never stored.
create view public.invoices with (security_invoker = on) as
  select d.*, c.name as client_name, coalesce(p.paid, 0) as paid,
    case when d.status = 'cancelled' then 0 else d.receivable - coalesce(p.paid, 0) end as balance, p.last_paid_on
  from public.documents d
  join public.clients c on c.id = d.client_id
  left join (select document_id, sum(amount) as paid, max(happened_on) as last_paid_on from public.transactions where voided_at is null and document_id is not null group by 1) p on p.document_id = d.id
  where d.kind = 'invoice';

create view public.payroll_status with (security_invoker = on) as
  select r.*, e.name as employee_name, coalesce(p.paid, 0) as paid, r.net - coalesce(p.paid, 0) as balance
  from public.payroll r
  join public.employees e on e.id = r.employee_id
  left join (select payroll_id, sum(amount) as paid from public.transactions where voided_at is null and payroll_id is not null group by 1) p on p.payroll_id = r.id;

create view public.employee_status with (security_invoker = on) as
  select e.*,
    coalesce((select sum(case kind when 'loan_given' then amount else -amount end) from public.transactions t where t.employee_id = e.id and t.kind in ('loan_given', 'loan_repaid') and voided_at is null), 0)
    - coalesce((select sum(loan_deduction) from public.payroll r where r.employee_id = e.id), 0) as loan_balance
  from public.employees e;

-- Every account's balance now, or at the start of a given day.
create function public.account_balances(before date default null)
returns table (id uuid, name text, type text, active boolean, opening_balance numeric, balance numeric)
language sql stable set search_path = '' as $$
  select a.id, a.name, a.type, a.active, a.opening_balance,
    a.opening_balance + coalesce(sum(case when t.direction = 'in' or t.to_account_id = a.id then t.amount else -t.amount end), 0)
  from public.accounts a
  left join public.transactions t on (t.account_id = a.id or t.to_account_id = a.id) and t.voided_at is null and (before is null or t.happened_on < before)
  group by a.id order by a.created_at, a.type, a.name
$$;

-- The row is locked first, so two people cannot pay the same invoice or salary twice at once.
create function public.check_payment() returns trigger language plpgsql set search_path = '' as $$
declare due numeric; doc public.documents; paid numeric;
begin
  if new.voided_at is not null then return new; end if;
  if new.document_id is not null then
    select * into doc from public.documents where id = new.document_id for update;
    if doc.kind <> 'invoice' or doc.status = 'cancelled' then raise exception 'This invoice is cancelled.'; end if;
    due := doc.receivable;
    select coalesce(sum(amount), 0) into paid from public.transactions where document_id = new.document_id and voided_at is null and id <> new.id;
  elsif new.payroll_id is not null then
    select net into due from public.payroll where id = new.payroll_id for update;
    select coalesce(sum(amount), 0) into paid from public.transactions where payroll_id = new.payroll_id and voided_at is null and id <> new.id;
  else return new;
  end if;
  if paid + new.amount > due then raise exception 'That is more than the remaining balance of Rs %.', trim(to_char(due - paid, 'FM999,999,999,990.##'), '.'); end if;
  return new;
end $$;
create trigger check_payment before insert or update on public.transactions for each row execute function public.check_payment();

create function public.check_paid_document() returns trigger language plpgsql set search_path = '' as $$
declare paid numeric;
begin
  select coalesce(sum(amount), 0) into paid from public.transactions where document_id = new.id and voided_at is null;
  if paid > 0 and new.status = 'cancelled' then raise exception 'This invoice has payments. Void them before cancelling it.'; end if;
  if paid > new.subtotal + new.tax - new.income_wht - new.sales_wht - new.adjustment then raise exception 'The new amount is less than what the client has already paid.'; end if;
  return new;
end $$;
create trigger check_paid_document before update on public.documents for each row execute function public.check_paid_document();

create function public.check_paid_payroll() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.salary + new.allowance + new.bonus - new.loan_deduction - new.other_deduction < (select coalesce(sum(amount), 0) from public.transactions where payroll_id = new.id and voided_at is null)
  then raise exception 'The new amount is less than what has already been paid.'; end if;
  return new;
end $$;
create trigger check_paid_payroll before update on public.payroll for each row execute function public.check_paid_payroll();

-- Lock everything to the server's secret key.
alter table public.clients enable row level security;
alter table public.accounts enable row level security;
alter table public.employees enable row level security;
alter table public.documents enable row level security;
alter table public.payroll enable row level security;
alter table public.transactions enable row level security;
revoke all on public.clients, public.accounts, public.employees, public.documents, public.payroll, public.transactions, public.invoices, public.payroll_status, public.employee_status from anon, authenticated;
revoke all on function public.account_balances(date), public.check_payment(), public.check_paid_document(), public.check_paid_payroll() from public, anon, authenticated;
grant select, insert, update on public.clients, public.accounts, public.employees, public.documents, public.payroll, public.transactions to service_role;
grant select on public.invoices, public.payroll_status, public.employee_status to service_role;
grant execute on function public.account_balances(date), public.check_payment(), public.check_paid_document(), public.check_paid_payroll() to service_role;
