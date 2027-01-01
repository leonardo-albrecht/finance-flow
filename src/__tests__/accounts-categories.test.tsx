import { act, fireEvent, waitFor } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import { Alert, type AlertButton } from 'react-native';

import { queryClient } from '@/lib/query-client';
import { failNextRequest, rowsOf, seed } from '@/test-utils/fake-database';
import { fakeSession, resetFakeSupabase } from '@/test-utils/fake-supabase';

jest.mock('@/lib/supabase', () => jest.requireActual('@/test-utils/fake-supabase'));

const bank = { id: 'a1', name: 'Banco', type: 'checking', initial_balance_cents: 150000 };
const food = { id: 'c1', name: 'Alimentação', kind: 'expense', color: '#b45309' };

const openApp = async (initialUrl: string) => {
  await renderRouter('./src/app', { initialUrl });
};
const press = async (name: string | RegExp) => {
  await fireEvent.press(await screen.findByRole('button', { name }));
};
const type = async (label: string, value: string) => {
  await fireEvent.changeText(await screen.findByLabelText(label), value);
};

/** Presses the confirming button of the native dialog. */
const confirmDialog = async () => {
  const buttons: AlertButton[] = jest.mocked(Alert.alert).mock.lastCall?.[2] ?? [];
  await act(async () => buttons.find((button) => button.style === 'destructive')?.onPress?.());
};

beforeAll(() => {
  queryClient.setDefaultOptions({ queries: { retry: false } });
});
beforeEach(() => {
  resetFakeSupabase(fakeSession);
  queryClient.clear();
  jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
});
afterEach(() => queryClient.clear());

describe('accounts', () => {
  it('lists active accounts with their initial balance', async () => {
    seed('accounts', [bank, { ...bank, id: 'a2', name: 'Antiga', archived_at: '2026-01-01' }]);
    await openApp('/accounts');

    expect(await screen.findByText('Banco')).toBeOnTheScreen();
    expect(screen.getByText('Conta corrente · Saldo inicial R$ 1.500,00')).toBeOnTheScreen();
    expect(screen.queryByText('Antiga')).not.toBeOnTheScreen();
  });

  it('creates an account and shows it in the list', async () => {
    await openApp('/accounts');
    await press('Nova conta');

    await type('Nome', 'Carteira');
    await fireEvent.press(screen.getByRole('radio', { name: 'Dinheiro' }));
    await type('Saldo inicial', '12,50');
    await press('Salvar');

    expect(await screen.findByText('Carteira')).toBeOnTheScreen();
    expect(screen).toHavePathname('/accounts');
    expect(rowsOf('accounts')).toMatchObject([{ type: 'cash', initial_balance_cents: 1250 }]);
  });

  it('edits an account', async () => {
    seed('accounts', [bank]);
    await openApp('/accounts');
    await press(/^Editar Banco,/);

    expect(await screen.findByDisplayValue('1.500,00')).toBeOnTheScreen();
    await type('Nome', 'Banco novo');
    await press('Salvar');

    expect(await screen.findByText('Banco novo')).toBeOnTheScreen();
  });

  it('archives only after confirmation', async () => {
    seed('accounts', [bank]);
    await openApp('/accounts');
    await press(/^Editar Banco,/);
    await press('Arquivar');

    expect(rowsOf('accounts')[0]?.archived_at).toBeNull();
    await confirmDialog();

    expect(await screen.findByRole('header', { name: 'Nenhuma conta' })).toBeOnTheScreen();
    expect(rowsOf('accounts')[0]?.archived_at).toEqual(expect.any(String));
    await waitFor(() => expect(screen).toHavePathname('/accounts'));
  });

  it('offers a retry when the list cannot be loaded', async () => {
    seed('accounts', [bank]);
    failNextRequest('accounts', 0, '');
    await openApp('/accounts');

    expect(await screen.findByRole('alert')).toHaveTextContent(/Sem conexão/);
    await press('Tentar novamente');

    expect(await screen.findByText('Banco')).toBeOnTheScreen();
  });

  it('keeps the form open when saving fails', async () => {
    await openApp('/accounts/new');
    await type('Nome', 'Carteira');
    failNextRequest('accounts');
    await press('Salvar');

    expect(await screen.findByRole('alert')).toHaveTextContent(/Não foi possível/);
    expect(screen).toHavePathname('/accounts/new');
  });

  it('explains when the account does not exist', async () => {
    await openApp('/accounts/missing');

    expect(await screen.findByRole('header', { name: 'Conta não encontrada' })).toBeOnTheScreen();
  });

  it('forgets cached data on sign out', async () => {
    seed('accounts', [bank]);
    await openApp('/accounts');
    await screen.findByText('Banco');
    const { auth } = jest.requireActual<typeof import('@/test-utils/fake-supabase')>(
      '@/test-utils/fake-supabase',
    );

    await act(async () => {
      await auth.signOut();
    });

    await waitFor(() => expect(queryClient.getQueryCache().getAll()).toHaveLength(0));
  });
});

describe('categories', () => {
  it('lists categories grouped by kind', async () => {
    seed('categories', [food, { ...food, id: 'c2', name: 'Salário', kind: 'income' }]);
    await openApp('/categories');

    expect(await screen.findByText('Alimentação')).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Receitas' })).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Despesas' })).toBeOnTheScreen();
  });

  it('creates a category', async () => {
    await openApp('/categories');
    await press('Nova categoria');

    await type('Nome', 'Freela');
    await fireEvent.press(screen.getByRole('radio', { name: 'Receita' }));
    await press('Salvar');

    expect(await screen.findByText('Freela')).toBeOnTheScreen();
    expect(rowsOf('categories')).toMatchObject([{ kind: 'income' }]);
  });

  it('explains a duplicate name', async () => {
    seed('categories', [food]);
    await openApp('/categories/new');

    await type('Nome', 'alimentação');
    await press('Salvar');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Já existe uma categoria com este nome.',
    );
    expect(screen).toHavePathname('/categories/new');
  });

  it('does not allow changing the kind of an existing category', async () => {
    seed('categories', [food]);
    await openApp('/categories/c1');

    expect(await screen.findByDisplayValue('Alimentação')).toBeOnTheScreen();
    expect(screen.queryByRole('radio', { name: 'Receita' })).not.toBeOnTheScreen();
  });

  it('archives a category', async () => {
    seed('categories', [food]);
    await openApp('/categories');
    await press('Editar Alimentação');
    await press('Arquivar');
    await confirmDialog();

    await waitFor(() => expect(screen).toHavePathname('/categories'));
    expect(rowsOf('categories')[0]?.archived_at).toEqual(expect.any(String));
  });
});
