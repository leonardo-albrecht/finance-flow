import { act, fireEvent, waitFor } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';

import { useFilters } from '@/lib/filters-store';
import { queryClient } from '@/lib/query-client';
import { failNextRequest, rpcCalls, seed, setRpc } from '@/test-utils/fake-database';
import { auth, fakeSession, resetFakeSupabase } from '@/test-utils/fake-supabase';

jest.mock('@/lib/supabase', () => jest.requireActual('@/test-utils/fake-supabase'));

const bank = { id: 'a1', name: 'Banco', type: 'checking', initial_balance_cents: 0 };
const cash = { ...bank, id: 'a2', name: 'Carteira', type: 'cash' };
const food = { id: 'c1', name: 'Alimentação', kind: 'expense', color: '#b45309' };
const pay = { id: 'c2', name: 'Salário', kind: 'income', color: '#166534' };
const entry = {
  id: 't1',
  kind: 'expense',
  amount_cents: 1000,
  occurred_on: '2027-01-10',
  created_at: '2027-01-10T10:00:00+00:00',
  description: 'Mercado',
  account_id: 'a1',
  category_id: 'c1',
};

const openApp = async (initialUrl: string) => {
  await renderRouter('./src/app', { initialUrl });
};
const press = async (name: string | RegExp) => {
  await fireEvent.press(await screen.findByRole('button', { name }));
};
const choose = async (name: string) => {
  await fireEvent.press(await screen.findByRole('radio', { name }));
};

beforeAll(() => {
  queryClient.setDefaultOptions({ queries: { retry: false } });
});
beforeEach(() => {
  resetFakeSupabase(fakeSession);
  queryClient.clear();
  useFilters.getState().reset(new Date(2027, 0, 15));
});
afterEach(() => queryClient.clear());

const seedSummary = () => {
  setRpc('monthly_category_totals', ({ p_month }) =>
    p_month === '2027-01-01'
      ? [
          {
            category_id: 'c2',
            name: 'Salário',
            color: '#166534',
            kind: 'income',
            total_cents: 500000,
          },
          {
            category_id: 'c1',
            name: 'Alimentação',
            color: '#b45309',
            kind: 'expense',
            total_cents: 30000,
          },
          {
            category_id: 'c3',
            name: 'Lazer',
            color: '#be185d',
            kind: 'expense',
            total_cents: 10000,
          },
        ]
      : [],
  );
  setRpc('account_balances', () => [
    { account_id: 'a1', name: 'Banco', balance_cents: 450000 },
    { account_id: 'a2', name: 'Carteira', balance_cents: -5000 },
  ]);
};

describe('summary', () => {
  it('shows the balance, the month totals and spending by category', async () => {
    seedSummary();
    await openApp('/');

    expect(await screen.findByLabelText('Saldo no fim do mês: R$ 4.450,00')).toBeOnTheScreen();
    expect(screen.getByLabelText('Receitas: R$ 5.000,00')).toBeOnTheScreen();
    expect(screen.getByLabelText('Despesas: R$ 400,00')).toBeOnTheScreen();
    expect(screen.getByLabelText('Alimentação: R$ 300,00, 75% das despesas')).toBeOnTheScreen();
    expect(screen.getByLabelText('Carteira: -R$ 50,00')).toBeOnTheScreen();
  });

  it('asks the database for the chosen month', async () => {
    seedSummary();
    await openApp('/');
    expect(await screen.findByRole('header', { name: 'Janeiro de 2027' })).toBeOnTheScreen();

    await press('Mês anterior');

    expect(await screen.findByRole('header', { name: 'Sem movimentações' })).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Dezembro de 2026' })).toBeOnTheScreen();
    expect(rpcCalls()).toContainEqual(['monthly_category_totals', { p_month: '2026-12-01' }]);
  });

  it('offers a retry when it cannot be loaded', async () => {
    seedSummary();
    failNextRequest('monthly_category_totals', 0, '');
    await openApp('/');

    await press('Tentar novamente');

    expect(await screen.findByLabelText('Despesas: R$ 400,00')).toBeOnTheScreen();
  });
});

describe('transaction filters', () => {
  beforeEach(() => {
    seed('accounts', [bank, cash]);
    seed('categories', [food, pay]);
    seed('transactions', [
      entry,
      { ...entry, id: 't2', description: 'Feira', account_id: 'a2', occurred_on: '2026-12-31' },
      { ...entry, id: 't3', description: 'Pagamento', kind: 'income', category_id: 'c2' },
    ]);
  });

  it.each([
    ['Janeiro de 2027', ['Mercado', 'Pagamento'], 'Feira'],
    ['Receitas', ['Pagamento'], 'Mercado'],
    ['Carteira', ['Feira'], 'Mercado'],
    ['Alimentação', ['Mercado', 'Feira'], 'Pagamento'],
  ])('filters by %s', async (option, shown, hidden) => {
    await openApp('/transactions');
    await screen.findByText(hidden);
    await press('Filtros');

    await choose(option);

    await waitFor(() => expect(screen.queryByText(hidden)).not.toBeOnTheScreen());
    for (const title of shown) expect(await screen.findByText(title)).toBeOnTheScreen();
  });

  it('tells screen readers whether the filters are open', async () => {
    await openApp('/transactions');
    await screen.findByText('Mercado');
    expect(screen.getByRole('button', { name: 'Filtros' })).toBeCollapsed();

    await press('Filtros');

    expect(screen.getByRole('button', { name: 'Filtros' })).toBeExpanded();
  });

  it('says when the filters match nothing, and clears them', async () => {
    await openApp('/transactions');
    await press('Filtros');
    await choose('Receitas');
    await choose('Carteira');

    expect(await screen.findByRole('header', { name: 'Nada com esses filtros' })).toBeOnTheScreen();
    await press('Limpar filtros');

    expect(await screen.findByText('Feira')).toBeOnTheScreen();
  });

  it('shows the new account name after a rename', async () => {
    await openApp('/transactions');
    await screen.findByText('Mercado');
    const { router } = jest.requireActual<typeof import('expo-router')>('expo-router');

    await act(async () => router.push('/accounts/a1'));
    await fireEvent.changeText(await screen.findByLabelText('Nome'), 'Banco novo');
    await press('Salvar');

    expect(await screen.findAllByText(/Banco novo/)).not.toHaveLength(0);
  });

  it('forgets the filters on sign out', async () => {
    await openApp('/transactions');
    await press('Filtros');
    await choose('Receitas');

    await act(async () => {
      await auth.signOut();
    });

    expect(useFilters.getState().kind).toBeNull();
  });
});
