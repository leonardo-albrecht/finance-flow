import { render, screen } from '@testing-library/react-native';
import { AccessibilityInfo, Platform } from 'react-native';

import { ErrorText } from './ErrorText';

const announce = jest
  .spyOn(AccessibilityInfo, 'announceForAccessibility')
  .mockImplementation(() => undefined);

afterEach(() => {
  announce.mockClear();
  jest.restoreAllMocks();
});

it('shows the message as a live alert', async () => {
  await render(<ErrorText>Algo falhou.</ErrorText>);

  const alert = screen.getByRole('alert');
  expect(alert).toHaveTextContent('Algo falhou.');
  expect(alert.props.accessibilityLiveRegion).toBe('polite');
});

it('announces the message on iOS, where live regions are not supported', async () => {
  jest.replaceProperty(Platform, 'OS', 'ios');
  await render(<ErrorText>Algo falhou.</ErrorText>);

  expect(announce).toHaveBeenCalledWith('Algo falhou.');
});

it('does not announce twice on Android', async () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  await render(<ErrorText>Algo falhou.</ErrorText>);

  expect(announce).not.toHaveBeenCalled();
});
