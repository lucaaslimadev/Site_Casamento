create extension if not exists pgcrypto;

create table public.wedding_gift_payments (
  id uuid primary key default gen_random_uuid(),
  gift_id text not null,
  gift_name text not null,
  gift_price numeric(10, 2) not null check (gift_price > 0),

  external_reference text not null unique,
  preference_id text,
  payment_id text,
  merchant_order_id text,

  status text not null default 'created' check (
    status in (
      'created',
      'pending',
      'approved',
      'rejected',
      'cancelled',
      'refunded',
      'charged_back',
      'unknown'
    )
  ),
  status_detail text,
  payment_method_id text,
  payment_type_id text,

  transaction_amount numeric(10, 2) check (
    transaction_amount is null or transaction_amount > 0
  ),
  currency_id text default 'BRL',

  payer_email text,
  payer_first_name text,
  payer_last_name text,
  date_approved timestamptz,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index wedding_gift_payments_payment_id_key
  on public.wedding_gift_payments (payment_id)
  where payment_id is not null;

create index wedding_gift_payments_status_idx
  on public.wedding_gift_payments (status);

create index wedding_gift_payments_gift_id_idx
  on public.wedding_gift_payments (gift_id);

create index wedding_gift_payments_created_at_idx
  on public.wedding_gift_payments (created_at);

create or replace function public.set_wedding_gift_payments_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_wedding_gift_payments_updated_at
before update on public.wedding_gift_payments
for each row
execute function public.set_wedding_gift_payments_updated_at();

alter table public.wedding_gift_payments enable row level security;

revoke all on table public.wedding_gift_payments from anon, authenticated;
grant select, insert, update, delete on table public.wedding_gift_payments to service_role;
