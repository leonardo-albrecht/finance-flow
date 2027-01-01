import { fireEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';

const openApp = async (initialUrl = '/') => {
  await renderRouter('./src/app', { initialUrl });
};

describe('navigation', () => {
  it('opens on the summary tab', async () => {
    await openApp();

    expect(screen).toHavePathname('/');
    expect(screen.getByRole('header', { name: 'Sem movimentações' })).toBeOnTheScreen();
  });

  it.each([
    ['/transactions', 'Nenhuma transação'],
    ['/budgets', 'Nenhum orçamento'],
    ['/accounts', 'Nenhuma conta'],
    ['/categories', 'Nenhuma categoria'],
    ['/transactions/new', 'Formulário em construção'],
  ])('renders %s', async (url, title) => {
    await openApp(url);

    expect(screen.getByRole('header', { name: title })).toBeOnTheScreen();
  });

  it.each([
    ['Contas', '/accounts'],
    ['Categorias', '/categories'],
    ['Entrar', '/sign-in'],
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

  it('links sign in to sign up', async () => {
    await openApp('/sign-in');

    await fireEvent.press(screen.getByRole('button', { name: 'Criar conta' }));

    expect(screen).toHavePathname('/sign-up');
  });
});
