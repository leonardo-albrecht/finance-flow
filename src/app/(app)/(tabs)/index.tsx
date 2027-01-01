import { EmptyState } from '@/components/ui/EmptyState';
import { Screen } from '@/components/ui/Screen';

export default function SummaryScreen() {
  return (
    <Screen>
      <EmptyState title="Sem movimentações" description="Seu resumo do mês vai aparecer aqui." />
    </Screen>
  );
}
