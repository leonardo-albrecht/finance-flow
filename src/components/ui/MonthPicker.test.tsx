import { render, screen } from '@testing-library/react-native';

import { MonthPicker } from './MonthPicker';

it('announces the new month on Android, as focus stays on the arrow', async () => {
  await render(<MonthPicker month="2027-01-01" onChange={() => undefined} />);

  const month = screen.getByRole('header', { name: 'Janeiro de 2027' });
  expect(month.props.accessibilityLiveRegion).toBe('polite');
});
