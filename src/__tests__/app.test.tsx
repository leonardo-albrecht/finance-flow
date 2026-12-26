import { renderRouter, screen } from 'expo-router/testing-library';

describe('app', () => {
  it('opens on the home screen', async () => {
    await renderRouter('./src/app');

    expect(await screen.findByRole('header', { name: 'FinanceFlow' })).toBeOnTheScreen();
  });
});
