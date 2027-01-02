import { act, fireEvent, waitFor, within } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import { Alert, type AlertButton } from 'react-native';

import { useFilters } from '@/lib/filters-store';
import { queryClient } from '@/lib/query-client';
import { failNextRequest, rowsOf, seed, setRpc } from '@/test-utils/fake-database';
import { fakeSession, resetFakeSupabase } from '@/test-utils/fake-supabase';

jest.mock('@/lib/supabase', () => jest.requireActual('@/test-utils/fake-supabase'));

const food = { id: 'c1', name: 'Alimentação', kind: 'expense', color: '#b45309' };
const fun = { id: 'c2', name: 'Lazer', kind: 'expense', color: '#be185d' };
const pay = { id: 'c3', name: 'Salário', kind: 'income', color: '#166534' };
const budget = { id: 'b1', category_id: 'c1', month: '2027-01-01', limit_cents: 50000 };

const openApp = async (initialUrl: string) => {
  await renderRouter('./src/app', { initialUrl });
};
const press = async (name: string | RegExp) => {
  await fireEvent.press(await screen.findByRole('button', { name }));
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
  useFilters.getState().reset(new Date(2027, 0, 15));
  jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
  seed('categories', [food, fun, pay]);
  setRpc('monthly_category_totals', () => [
    {
      category_id: 'c1',
      name: 'Alimentação',
      color: '#b45309',
      kind: 'expense',
      total_cents: 60000,
    },
  ]);
});
afterEach(() => queryClient.clear());

it('shows spending against each limit of the month, in words', async () => {
  seed('budgets', [
    budget,
    { ...budget, id: 'b2', category_id: 'c2', limit_cents: 20000 },
    { ...budget, id: 'b3', month: '2026-12-01' },
  ]);
  await openApp('/budgets');

  expect(
    await screen.findByText('R$ 600,00 de R$ 500,00 (120%) · Excedido em R$ 100,00'),
  ).toBeOnTheScreen();
  expect(screen.getByText('R$ 0,00 de R$ 200,00 (0%) · Restam R$ 200,00')).toBeOnTheScreen();
  expect(screen.getAllByRole('button', { name: /Editar orçamento/ })).toHaveLength(2);
});

it('draws the progress bar inside the card that opens the budget', async () => {
  seed('budgets', [{ ...budget, limit_cents: 120000 }]);
  await openApp('/budgets');

  const card = await screen.findByRole('button', {
    name: 'Editar orçamento de Alimentação: R$ 600,00 de R$ 1.200,00 (50%) · Restam R$ 600,00',
  });
  const bar = within(card).getByTestId('budget-progress');
  expect(bar).toHaveStyle({ width: '50%' });
  await fireEvent.press(bar);

  expect(screen).toHavePathname('/budgets/b1');
});

it('creates a budget for a category that has none this month', async () => {
  seed('budgets', [budget]);
  await openApp('/budgets');
  await press('Novo orçamento');

  await fireEvent.press(await screen.findByRole('radio', { name: 'Lazer' }));
  expect(screen.queryByRole('radio', { name: 'Alimentação' })).not.toBeOnTheScreen();
  expect(screen.queryByRole('radio', { name: 'Salário' })).not.toBeOnTheScreen();
  await type('Limite do mês', '300');
  await press('Salvar');

  expect(await screen.findByText(/de R\$ 300,00/)).toBeOnTheScreen();
  expect(screen).toHavePathname('/budgets');
  expect(rowsOf('budgets')).toMatchObject([
    { id: 'b1' },
    { category_id: 'c2', month: '2027-01-01', limit_cents: 30000 },
  ]);
});

it('changes a limit', async () => {
  seed('budgets', [budget]);
  await openApp('/budgets');
  await press(/Editar orçamento de Alimentação/);

  await type('Limite do mês', '600');
  await press('Salvar');

  expect(await screen.findByText(/Limite atingido/)).toBeOnTheScreen();
});

it('removes a budget only after confirmation', async () => {
  seed('budgets', [budget]);
  await openApp('/budgets');
  await press(/Editar orçamento de Alimentação/);
  await press('Excluir');
  expect(rowsOf('budgets')).toHaveLength(1);

  const buttons: AlertButton[] = jest.mocked(Alert.alert).mock.lastCall?.[2] ?? [];
  await act(async () => buttons.find((button) => button.style === 'destructive')?.onPress?.());

  expect(await screen.findByRole('header', { name: 'Nenhum orçamento' })).toBeOnTheScreen();
  await waitFor(() => expect(screen).toHavePathname('/budgets'));
});

it('offers a retry when the budgets cannot be loaded', async () => {
  seed('budgets', [budget]);
  failNextRequest('budgets', 0, '');
  await openApp('/budgets');

  await press('Tentar novamente');

  expect(await screen.findByText(/Excedido em/)).toBeOnTheScreen();
});
