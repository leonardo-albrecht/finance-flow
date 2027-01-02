import { act, fireEvent, waitFor } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import { Alert, type AlertButton } from 'react-native';

import { queryClient } from '@/lib/query-client';
import { failNextRequest, rowsOf, seed } from '@/test-utils/fake-database';
import { fakeSession, resetFakeSupabase } from '@/test-utils/fake-supabase';

jest.mock('@/lib/supabase', () => jest.requireActual('@/test-utils/fake-supabase'));

const bank = { id: 'a1', name: 'Banco', type: 'checking', initial_balance_cents: 0 };
const food = { id: 'c1', name: 'Alimentação', kind: 'expense', color: '#b45309' };
const pay = { id: 'c2', name: 'Salário', kind: 'income', color: '#166534' };
const market = {
  id: 't1',
  kind: 'expense',
  amount_cents: 1000,
  occurred_on: '2027-01-01',
  created_at: '2027-01-01T10:00:00+00:00',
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
const type = async (label: string, value: string) => {
  await fireEvent.changeText(await screen.findByLabelText(label), value);
};

beforeAll(() => {
  queryClient.setDefaultOptions({ queries: { retry: false } });
});
beforeEach(() => {
  resetFakeSupabase(fakeSession);
  queryClient.clear();
  jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
  seed('accounts', [bank]);
  seed('categories', [food, pay]);
});
afterEach(() => queryClient.clear());

it('lists transactions with sign, date and account', async () => {
  seed('transactions', [
    market,
    { ...market, id: 't2', kind: 'income', category_id: 'c2', description: '' },
  ]);
  await openApp('/transactions');

  expect(await screen.findByText('Mercado')).toBeOnTheScreen();
  expect(screen.getByText('- R$ 10,00 · 01/01/2027 · Banco')).toBeOnTheScreen();
  expect(screen.getByText('+ R$ 10,00 · 01/01/2027 · Banco')).toBeOnTheScreen();
  expect(screen.getByText('Salário')).toBeOnTheScreen();
  // Screen readers often skip a lone "-" or "+", so the label says the kind in words.
  expect(
    screen.getByRole('button', {
      name: 'Editar Mercado, despesa de R$ 10,00, 01/01/2027, Banco',
    }),
  ).toBeOnTheScreen();
  expect(
    screen.getByRole('button', {
      name: 'Editar Salário, receita de R$ 10,00, 01/01/2027, Banco',
    }),
  ).toBeOnTheScreen();
});

it('creates a transaction', async () => {
  await openApp('/transactions');
  await press('Nova transação');

  await type('Valor', '12,50');
  await type('Data', '31122026');
  await choose('Alimentação');
  await type('Descrição', 'Padaria');
  await press('Salvar');

  expect(await screen.findByText('Padaria')).toBeOnTheScreen();
  expect(screen).toHavePathname('/transactions');
  expect(rowsOf('transactions')).toMatchObject([
    { kind: 'expense', amount_cents: 1250, occurred_on: '2026-12-31', account_id: 'a1' },
  ]);
});

it('offers only categories of the chosen kind and clears the previous choice', async () => {
  await openApp('/transactions/new');
  await type('Valor', '1');
  await choose('Alimentação');

  await choose('Receita');

  expect(screen.queryByRole('radio', { name: 'Alimentação' })).not.toBeOnTheScreen();
  await press('Salvar');
  expect(await screen.findByText('Escolha uma categoria.')).toBeOnTheScreen();
  expect(rowsOf('transactions')).toHaveLength(0);
});

it('edits a transaction, keeping an archived category selectable', async () => {
  seed('categories', [{ ...food, archived_at: '2026-01-01' }, pay]);
  seed('transactions', [market]);
  await openApp('/transactions');
  await press(/Editar Mercado/);

  expect(await screen.findByDisplayValue('10,00')).toBeOnTheScreen();
  expect(await screen.findByRole('radio', { name: 'Alimentação' })).toBeChecked();
  await type('Valor', '20');
  await press('Salvar');

  await waitFor(() => expect(screen).toHavePathname('/transactions'));
  expect(await screen.findByText('- R$ 20,00 · 01/01/2027 · Banco')).toBeOnTheScreen();
});

it('deletes only after confirmation', async () => {
  seed('transactions', [market]);
  await openApp('/transactions');
  await press(/Editar Mercado/);
  await press('Excluir');
  expect(rowsOf('transactions')).toHaveLength(1);

  const buttons: AlertButton[] = jest.mocked(Alert.alert).mock.lastCall?.[2] ?? [];
  await act(async () => buttons.find((button) => button.style === 'destructive')?.onPress?.());

  expect(await screen.findByRole('header', { name: 'Nenhuma transação' })).toBeOnTheScreen();
  expect(screen).toHavePathname('/transactions');
  expect(rowsOf('transactions')).toHaveLength(0);
});

it('loads the following pages by cursor, without gaps or repeats', async () => {
  // Equal dates and timestamps force the id to break ties.
  seed(
    'transactions',
    Array.from({ length: 45 }, (_, index) => ({
      ...market,
      id: `t${String(index).padStart(2, '0')}`,
      description: `Item ${index}`,
    })),
  );
  await openApp('/transactions');
  await screen.findByText('Item 44');

  const loaded = () =>
    queryClient
      .getQueriesData<{ pages: { id: string }[][] }>({ queryKey: ['transactions', 'list'] })
      .flatMap(([, data]) => data?.pages.flat() ?? [])
      .map((item) => item.id);
  expect(loaded()).toHaveLength(20);

  for (const expected of [40, 45]) {
    await press('Carregar mais');
    await waitFor(() => expect(loaded()).toHaveLength(expected));
  }
  expect(new Set(loaded()).size).toBe(45);
  await waitFor(() =>
    expect(screen.queryByRole('button', { name: 'Carregar mais' })).not.toBeOnTheScreen(),
  );
});

it('offers a retry when the list cannot be loaded', async () => {
  seed('transactions', [market]);
  failNextRequest('transactions', 0, '');
  await openApp('/transactions');

  await press('Tentar novamente');

  expect(await screen.findByText('Mercado')).toBeOnTheScreen();
});

it('explains when the transaction does not exist', async () => {
  await openApp('/transactions/missing');

  expect(await screen.findByRole('header', { name: 'Transação não encontrada' })).toBeOnTheScreen();
});
