import { render, screen } from '@testing-library/react-native';

import { minTouchTarget } from '@/theme';

import { ChoiceGroup } from './ChoiceGroup';

it('keeps options with a very short name large enough to touch', async () => {
  await render(
    <ChoiceGroup
      label="Conta"
      choices={[{ value: 'a', label: 'X' }]}
      value=""
      onChange={() => undefined}
    />,
  );

  expect(screen.getByRole('radio', { name: 'X' })).toHaveStyle({
    minHeight: minTouchTarget,
    minWidth: minTouchTarget,
  });
});
