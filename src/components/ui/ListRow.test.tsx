import { render, screen } from '@testing-library/react-native';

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
