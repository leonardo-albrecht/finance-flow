import { router, useLocalSearchParams } from 'expo-router';

import { Screen } from '@/components/ui/Screen';
import { EditBudget } from '@/features/budgets';

const close = () => (router.canGoBack() ? router.back() : router.replace('/budgets'));

export default function EditBudgetScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <Screen>
      <EditBudget id={id} onDone={close} />
    </Screen>
  );
}
