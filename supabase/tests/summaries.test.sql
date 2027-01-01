begin;

create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(8);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'a@example.com'),
  ('00000000-0000-0000-0000-00000000000b', 'b@example.com');

insert into public.accounts (id, user_id, name, type, initial_balance_cents, archived_at) values
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-00000000000a', 'Banco', 'checking', 10000, null),
  ('00000000-0000-0000-0000-0000000000a2', '00000000-0000-0000-0000-00000000000a', 'Antiga', 'cash', 500, now());

insert into public.categories (id, user_id, name, kind, color) values
  ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-00000000000a', 'Mercado', 'expense', '#000000'),
  ('00000000-0000-0000-0000-0000000000c2', '00000000-0000-0000-0000-00000000000a', 'Bonus', 'income', '#111111');

-- December, January (both edges) and February
insert into public.transactions (user_id, account_id, category_id, kind, amount_cents, occurred_on)
select '00000000-0000-0000-0000-00000000000a', account::uuid, category::uuid, kind, amount, day::date
from (values
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000c2', 'income', 5000, '2026-12-31'),
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000c1', 'expense', 1000, '2027-01-01'),
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000c1', 'expense', 250, '2027-01-31'),
  ('00000000-0000-0000-0000-0000000000a2', '00000000-0000-0000-0000-0000000000c2', 'income', 700, '2027-01-15'),
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000c1', 'expense', 9999, '2027-02-01')
) as rows (account, category, kind, amount, day);

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';

select results_eq(
  $$select name, kind, total_cents from public.monthly_category_totals('2027-01-01') order by total_cents desc$$,
  $$values ('Mercado', 'expense', 1250::bigint), ('Bonus', 'income', 700::bigint)$$,
  'totals cover exactly the month, including archived accounts');

select results_eq(
  $$select total_cents from public.monthly_category_totals('2027-01-20') where kind = 'expense'$$,
  $$values (1250::bigint)$$,
  'any day selects its month');

select is_empty(
  $$select * from public.monthly_category_totals('2026-01-01')$$,
  'a month without transactions has no rows');

select results_eq(
  $$select name, balance_cents from public.account_balances('2027-01-01')$$,
  $$values ('Banco', 13750::bigint)$$,
  'balance runs until the end of the month and skips archived accounts');

set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}';

select is_empty(
  $$select * from public.monthly_category_totals('2027-01-01')$$,
  'another user sees no totals');
select is_empty(
  $$select * from public.account_balances('2027-01-01')$$,
  'another user sees no balances');

set local role anon;

select throws_ok(
  $$select * from public.monthly_category_totals('2027-01-01')$$,
  '42501', null, 'anonymous cannot call the totals');
select throws_ok(
  $$select * from public.account_balances('2027-01-01')$$,
  '42501', null, 'anonymous cannot call the balances');

select * from finish();
rollback;
