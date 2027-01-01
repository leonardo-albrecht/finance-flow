import { router, useLocalSearchParams } from 'expo-router';

import { Screen } from '@/components/ui/Screen';
import { EditTransaction } from '@/features/transactions';

const close = () => (router.canGoBack() ? router.back() : router.replace('/transactions'));

export default function EditTransactionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <Screen>
      <EditTransaction id={id} onDone={close} />
    </Screen>
  );
}
