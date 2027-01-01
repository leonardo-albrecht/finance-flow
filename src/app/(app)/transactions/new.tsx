import { router } from 'expo-router';

import { Screen } from '@/components/ui/Screen';
import { NewTransaction } from '@/features/transactions';

const close = () => (router.canGoBack() ? router.back() : router.replace('/transactions'));

export default function NewTransactionScreen() {
  return (
    <Screen>
      <NewTransaction onDone={close} onCreateAccount={() => router.push('/accounts/new')} />
    </Screen>
  );
}
