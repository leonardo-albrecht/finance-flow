-- FinanceFlow initial schema.
-- Money is stored in cents. Ownership is enforced twice: RLS filters rows, and composite
-- foreign keys stop a row from referencing another user's account or category.

create table public.accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 60),
  type text not null check (type in ('checking', 'savings', 'cash')),
  initial_balance_cents bigint not null default 0
    check (initial_balance_cents between -99999999999 and 99999999999),
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 60),
  kind text not null check (kind in ('income', 'expense')),
  color text not null check (color ~ '^#[0-9a-fA-F]{6}$'),
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id, kind)
);

create unique index categories_active_name_key
  on public.categories (user_id, kind, lower(btrim(name)))
  where archived_at is null;

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  account_id uuid not null,
  category_id uuid not null,
  kind text not null check (kind in ('income', 'expense')),
  amount_cents bigint not null check (amount_cents between 1 and 99999999999),
  occurred_on date not null,
  description text not null default '' check (char_length(description) <= 140),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- NO ACTION (not RESTRICT) lets a user deletion cascade through all tables.
  foreign key (account_id, user_id) references public.accounts (id, user_id),
  foreign key (category_id, user_id, kind) references public.categories (id, user_id, kind)
);

create index transactions_list_idx
  on public.transactions (user_id, occurred_on desc, created_at desc, id desc);
create index transactions_account_idx on public.transactions (account_id);
create index transactions_category_idx on public.transactions (category_id);

create table public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  category_id uuid not null,
  kind text not null default 'expense' check (kind = 'expense'),
  month date not null check (extract(day from month) = 1),
  limit_cents bigint not null check (limit_cents between 1 and 99999999999),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, category_id, month),
  foreign key (category_id, user_id, kind) references public.categories (id, user_id, kind)
);

create index budgets_category_idx on public.budgets (category_id);

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_updated_at before update on public.accounts
  for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.categories
  for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.transactions
  for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.budgets
  for each row execute function public.set_updated_at();

alter table public.accounts enable row level security;
alter table public.categories enable row level security;
alter table public.transactions enable row level security;
alter table public.budgets enable row level security;

create policy "owner access" on public.accounts for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "owner access" on public.categories for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "owner access" on public.transactions for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "owner access" on public.budgets for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

revoke all on public.accounts, public.categories, public.transactions, public.budgets
  from anon, authenticated;
grant select, insert, update, delete
  on public.accounts, public.categories, public.transactions, public.budgets
  to authenticated;

-- Default categories for every new user. SECURITY DEFINER because the trigger runs during
-- sign up, before the user has a session.
create function public.create_default_categories()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.categories (user_id, name, kind, color)
  values
    (new.id, 'Salário', 'income', '#166534'),
    (new.id, 'Outras receitas', 'income', '#0f766e'),
    (new.id, 'Alimentação', 'expense', '#b45309'),
    (new.id, 'Moradia', 'expense', '#1d4ed8'),
    (new.id, 'Transporte', 'expense', '#7e22ce'),
    (new.id, 'Saúde', 'expense', '#b91c1c'),
    (new.id, 'Lazer', 'expense', '#be185d'),
    (new.id, 'Outras despesas', 'expense', '#4b5563');
  return new;
end;
$$;

revoke execute on function public.create_default_categories() from public, anon, authenticated;

create trigger create_default_categories after insert on auth.users
  for each row execute function public.create_default_categories();
