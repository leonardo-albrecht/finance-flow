-- Monthly summary. SECURITY INVOKER (stated for clarity) keeps Row Level Security in force,
-- so each caller only aggregates their own rows.

create function public.monthly_category_totals(p_month date)
returns table (category_id uuid, name text, color text, kind text, total_cents bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select c.id, c.name, c.color, c.kind, sum(t.amount_cents)::bigint
  from public.transactions t
  join public.categories c on c.id = t.category_id
  where t.occurred_on >= date_trunc('month', p_month::timestamp)::date
    and t.occurred_on < (date_trunc('month', p_month::timestamp) + interval '1 month')::date
  group by c.id
  order by sum(t.amount_cents) desc, c.name;
$$;

-- Balance of each active account at the end of the given month.
create function public.account_balances(p_month date)
returns table (account_id uuid, name text, balance_cents bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    a.id,
    a.name,
    (a.initial_balance_cents
      + coalesce(sum(case when t.kind = 'income' then t.amount_cents else -t.amount_cents end), 0)
    )::bigint
  from public.accounts a
  left join public.transactions t
    on t.account_id = a.id
    and t.occurred_on < (date_trunc('month', p_month::timestamp) + interval '1 month')::date
  where a.archived_at is null
  group by a.id
  order by a.name;
$$;

revoke execute on function public.monthly_category_totals(date), public.account_balances(date)
  from public, anon;
grant execute on function public.monthly_category_totals(date), public.account_balances(date)
  to authenticated;
