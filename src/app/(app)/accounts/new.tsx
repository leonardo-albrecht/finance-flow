import { router } from 'expo-router';

import { Screen } from '@/components/ui/Screen';
import { AccountForm } from '@/features/accounts';

const close = () => (router.canGoBack() ? router.back() : router.replace('/accounts'));

export default function NewAccountScreen() {
  return (
    <Screen>
      <AccountForm onDone={close} />
    </Screen>
  );
}
