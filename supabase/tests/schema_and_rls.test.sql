begin;

create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(30);

-- Structure
select ok((select relrowsecurity from pg_class where oid = 'public.accounts'::regclass), 'RLS on accounts');
select ok((select relrowsecurity from pg_class where oid = 'public.categories'::regclass), 'RLS on categories');
select ok((select relrowsecurity from pg_class where oid = 'public.transactions'::regclass), 'RLS on transactions');
select ok((select relrowsecurity from pg_class where oid = 'public.budgets'::regclass), 'RLS on budgets');

-- Two users; signing up creates the default categories
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'a@example.com'),
  ('00000000-0000-0000-0000-00000000000b', 'b@example.com');

select is(
  (select count(*) from public.categories where user_id = '00000000-0000-0000-0000-00000000000a'),
  8::bigint, 'new user gets default categories');

-- Fixed ids so user B can try to reference user A's rows
insert into public.categories (id, user_id, name, kind, color) values
  ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-00000000000a', 'Mercado', 'expense', '#000000'),
  ('00000000-0000-0000-0000-0000000000c2', '00000000-0000-0000-0000-00000000000a', 'Bonus', 'income', '#000000');

-- User A
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';

select lives_ok($$ insert into accounts (id, name, type) values ('00000000-0000-0000-0000-0000000000a1', 'Banco', 'checking') $$, 'owner creates an account');
select lives_ok($$ insert into transactions (account_id, category_id, kind, amount_cents, occurred_on) values ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000c1', 'expense', 1050, '2026-12-01') $$, 'owner creates a transaction');
select lives_ok($$ insert into budgets (category_id, month, limit_cents) values ('00000000-0000-0000-0000-0000000000c1', '2026-12-01', 50000) $$, 'owner creates a budget');

-- Business rules
select throws_ok($$ insert into transactions (account_id, category_id, kind, amount_cents, occurred_on) values ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000c1', 'expense', 0, '2026-12-01') $$, '23514', null, 'amount must be positive');
select throws_ok($$ insert into transactions (account_id, category_id, kind, amount_cents, occurred_on) values ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000c1', 'income', 100, '2026-12-01') $$, '23503', null, 'income cannot use an expense category');
select throws_ok($$ insert into budgets (category_id, month, limit_cents) values ('00000000-0000-0000-0000-0000000000c2', '2026-12-01', 100) $$, '23503', null, 'no budget for an income category');
select throws_ok($$ insert into budgets (category_id, month, limit_cents) values ('00000000-0000-0000-0000-0000000000c1', '2027-01-15', 100) $$, '23514', null, 'budget month is the first day');
select throws_ok($$ insert into budgets (category_id, month, limit_cents) values ('00000000-0000-0000-0000-0000000000c1', '2026-12-01', 100) $$, '23505', null, 'one budget per category and month');
select throws_ok($$ insert into categories (name, kind, color) values ('MERCADO', 'expense', '#000000') $$, '23505', null, 'active category names are unique ignoring case');
select throws_ok($$ insert into accounts (name, type) values ('   ', 'cash') $$, '23514', null, 'account name cannot be blank');
select throws_ok($$ delete from accounts where id = '00000000-0000-0000-0000-0000000000a1' $$, '23503', null, 'account with history cannot be deleted');
select throws_ok($$ update accounts set user_id = '00000000-0000-0000-0000-00000000000b' $$, '42501', null, 'owner cannot hand a row to someone else');

-- User B cannot see, change or reference user A's data
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}';

select is_empty($$ select 1 from accounts $$, 'B sees no accounts of A');
select is_empty($$ select 1 from categories where user_id = '00000000-0000-0000-0000-00000000000a' $$, 'B sees no categories of A');
select is_empty($$ select 1 from transactions $$, 'B sees no transactions of A');
select is_empty($$ select 1 from budgets $$, 'B sees no budgets of A');
select is_empty($$ update accounts set name = 'x' returning 1 $$, 'B updates nothing of A');
select is_empty($$ delete from transactions returning 1 $$, 'B deletes nothing of A');
select throws_ok($$ insert into accounts (user_id, name, type) values ('00000000-0000-0000-0000-00000000000a', 'x', 'cash') $$, '42501', null, 'B cannot insert as A');
select throws_ok($$ insert into transactions (account_id, category_id, kind, amount_cents, occurred_on) select '00000000-0000-0000-0000-0000000000a1', id, 'expense', 1, '2026-12-01' from categories where kind = 'expense' limit 1 $$, '23503', null, 'B cannot reference an account of A');

insert into accounts (id, name, type) values ('00000000-0000-0000-0000-0000000000b1', 'Carteira', 'cash');
select throws_ok($$ insert into transactions (account_id, category_id, kind, amount_cents, occurred_on) values ('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000c1', 'expense', 1, '2026-12-01') $$, '23503', null, 'B cannot reference a category of A');

-- Anonymous visitors have no access at all
set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
select throws_ok($$ select 1 from accounts $$, '42501', null, 'anon cannot read accounts');
select throws_ok($$ select 1 from transactions $$, '42501', null, 'anon cannot read transactions');

-- Deleting a user removes everything they own
reset role;
select lives_ok($$ delete from auth.users where id = '00000000-0000-0000-0000-00000000000a' $$, 'a user with history can be deleted');
select is_empty($$ select 1 from transactions where user_id = '00000000-0000-0000-0000-00000000000a' $$, 'their transactions are gone');

select * from finish();
rollback;
