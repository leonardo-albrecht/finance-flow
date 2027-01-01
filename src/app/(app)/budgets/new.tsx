import { router } from 'expo-router';

import { Screen } from '@/components/ui/Screen';
import { NewBudget } from '@/features/budgets';

const close = () => (router.canGoBack() ? router.back() : router.replace('/budgets'));

export default function NewBudgetScreen() {
  return (
    <Screen>
      <NewBudget onDone={close} />
    </Screen>
  );
}
