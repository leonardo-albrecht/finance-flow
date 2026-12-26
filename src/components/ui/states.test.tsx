import { fireEvent, render, screen } from '@testing-library/react-native';

import { EmptyState } from './EmptyState';
import { ErrorState } from './ErrorState';

describe('EmptyState', () => {
  it('shows a title and a description', async () => {
    await render(<EmptyState title="Nada aqui" description="Crie o primeiro item." />);

    expect(screen.getByRole('header', { name: 'Nada aqui' })).toBeOnTheScreen();
    expect(screen.getByText('Crie o primeiro item.')).toBeOnTheScreen();
  });
});

describe('ErrorState', () => {
  it('announces the message and allows retrying', async () => {
    const onRetry = jest.fn();
    await render(<ErrorState message="Sem conexão" onRetry={onRetry} />);

    expect(screen.getByRole('alert')).toHaveTextContent('Sem conexão');
    await fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente' }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
