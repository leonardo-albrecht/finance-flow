import { fireEvent, render, screen, within } from '@testing-library/react-native';
import { Text } from 'react-native';

import { ListRow } from './ListRow';

it('puts everything in the label, so nothing is read twice or lost', async () => {
  await render(
    <ListRow
      title="Banco"
      description="Conta corrente"
      accessibilityLabel="Editar Banco, Conta corrente"
      onPress={() => undefined}
    />,
  );

  const row = screen.getByRole('button', { name: 'Editar Banco, Conta corrente' });
  expect(row.props.accessibilityHint).toBeUndefined();
});

it('keeps extra content inside the pressable card, without changing its label', async () => {
  const onPress = jest.fn();
  await render(
    <ListRow title="Lazer" accessibilityLabel="Editar Lazer" onPress={onPress}>
      <Text>Extra</Text>
    </ListRow>,
  );

  const row = screen.getByRole('button', { name: 'Editar Lazer' });
  await fireEvent.press(within(row).getByText('Extra'));

  expect(onPress).toHaveBeenCalledTimes(1);
});
