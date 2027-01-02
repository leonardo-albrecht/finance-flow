import { fireEvent, waitFor } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';

import { auth, fakeSession, resetFakeSupabase } from '@/test-utils/fake-supabase';

jest.mock('@/lib/supabase', () => jest.requireActual('@/test-utils/fake-supabase'));

const openApp = async (initialUrl = '/') => {
  await renderRouter('./src/app', { initialUrl });
};

describe('navigation', () => {
  beforeEach(() => resetFakeSupabase(fakeSession));

  it('opens on the summary tab', async () => {
    await openApp();

    expect(screen).toHavePathname('/');
    expect(await screen.findByRole('header', { name: 'Sem movimentações' })).toBeOnTheScreen();
  });

  it.each([
    ['/transactions', 'Nenhuma transação'],
    ['/budgets', 'Nenhum orçamento'],
    ['/accounts', 'Nenhuma conta'],
    ['/accounts/new', 'Dados da conta'],
    ['/categories', 'Nenhuma categoria'],
    ['/categories/new', 'Dados da categoria'],
    ['/transactions/new', 'Crie uma conta primeiro'],
  ])('renders %s', async (url, title) => {
    await openApp(url);

    expect(await screen.findByRole('header', { name: title })).toBeOnTheScreen();
  });

  it('hides the tab icons, which are font glyphs, from screen readers', async () => {
    await openApp('/settings');
    const glyph = /^\p{Co}$/u;

    expect(screen.getAllByText(glyph, { includeHiddenElements: true })).not.toHaveLength(0);
    expect(screen.queryAllByText(glyph, { includeHiddenElements: false })).toHaveLength(0);
  });

  it.each([
    ['Contas', '/accounts'],
    ['Categorias', '/categories'],
  ])('goes from settings to %s', async (label, path) => {
    await openApp('/settings');

    await fireEvent.press(screen.getByRole('button', { name: new RegExp(label) }));

    expect(screen).toHavePathname(path);
  });

  it('opens the new transaction screen from the list', async () => {
    await openApp('/transactions');

    await fireEvent.press(screen.getByRole('button', { name: 'Nova transação' }));

    expect(screen).toHavePathname('/transactions/new');
  });
});

const type = async (label: string, value: string) => {
  await fireEvent.changeText(screen.getByLabelText(label), value);
};

describe('authentication', () => {
  beforeEach(() => resetFakeSupabase());

  it.each(['/', '/transactions', '/settings', '/accounts', '/accounts/new', '/categories/new'])(
    'keeps %s private',
    async (url) => {
      await openApp(url);

      expect(screen).toHavePathname('/sign-in');
    },
  );

  it('validates the form before calling the server', async () => {
    await openApp('/sign-in');

    await fireEvent.press(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByText('Informe um e-mail válido.')).toBeOnTheScreen();
    expect(auth.signInWithPassword).not.toHaveBeenCalled();
  });

  it('signs in and opens the app', async () => {
    await openApp('/sign-in');

    await type('E-mail', 'ana@example.com');
    await type('Senha', 'segredo123');
    await fireEvent.press(screen.getByRole('button', { name: 'Entrar' }));

    await waitFor(() => expect(screen).toHavePathname('/'));
  });

  it('shows why sign in failed', async () => {
    auth.signInWithPassword.mockResolvedValueOnce({
      data: { session: null },
      error: { code: 'invalid_credentials', name: 'AuthApiError', message: 'x' },
    });
    await openApp('/sign-in');

    await type('E-mail', 'ana@example.com');
    await type('Senha', 'errada');
    await fireEvent.press(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('E-mail ou senha incorretos.');
    expect(screen).toHavePathname('/sign-in');
  });

  it('creates an account from the sign in screen', async () => {
    await openApp('/sign-in');
    await fireEvent.press(screen.getByRole('button', { name: 'Criar conta' }));

    await type('E-mail', 'ana@example.com');
    await type('Senha', 'segredo123');
    await type('Confirmar senha', 'segredo123');
    await fireEvent.press(screen.getByRole('button', { name: 'Cadastrar' }));

    await waitFor(() => expect(screen).toHavePathname('/'));
  });

  it('signs out from settings', async () => {
    resetFakeSupabase(fakeSession);
    await openApp('/settings');

    await fireEvent.press(screen.getByRole('button', { name: 'Sair' }));

    await waitFor(() => expect(screen).toHavePathname('/sign-in'));
  });

  it('offers a retry when the session cannot be read', async () => {
    auth.getSession.mockRejectedValueOnce(new Error('storage unavailable'));
    await openApp();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível recuperar sua sessão.',
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente' }));

    await waitFor(() => expect(screen).toHavePathname('/sign-in'));
  });
});
