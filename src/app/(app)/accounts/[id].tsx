import { router, useLocalSearchParams } from 'expo-router';

import { Screen } from '@/components/ui/Screen';
import { EditAccount } from '@/features/accounts';

const close = () => (router.canGoBack() ? router.back() : router.replace('/accounts'));

export default function EditAccountScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <Screen>
      <EditAccount id={id} onDone={close} />
    </Screen>
  );
}
