import { EmptyState } from '@/components/ui/EmptyState';
import { Screen } from '@/components/ui/Screen';

export default function AccountsScreen() {
  return (
    <Screen>
      <EmptyState title="Nenhuma conta" description="Suas contas vão aparecer aqui." />
    </Screen>
  );
}
