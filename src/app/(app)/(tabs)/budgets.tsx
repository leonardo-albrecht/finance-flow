import { router } from 'expo-router';

import { Screen } from '@/components/ui/Screen';
import { BudgetList } from '@/features/budgets';

export default function BudgetsScreen() {
  return (
    <Screen>
      <BudgetList
        onCreate={() => router.push('/budgets/new')}
        onEdit={(id) => router.push({ pathname: '/budgets/[id]', params: { id } })}
      />
    </Screen>
  );
}
