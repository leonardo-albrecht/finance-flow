import { fireEvent, render, screen } from '@testing-library/react-native';

import { TextField } from './TextField';

describe('TextField', () => {
  it('is labelled and reports typed text', async () => {
    const onChangeText = jest.fn();
    await render(<TextField label="E-mail" value="" onChangeText={onChangeText} />);

    await fireEvent.changeText(screen.getByLabelText('E-mail'), 'ana@example.com');

    expect(onChangeText).toHaveBeenCalledWith('ana@example.com');
  });

  it('shows the validation error', async () => {
    await render(<TextField label="E-mail" error="Informe um e-mail válido" />);

    expect(screen.getByRole('alert')).toHaveTextContent('Informe um e-mail válido');
  });
});
