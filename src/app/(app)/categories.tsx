import { EmptyState } from '@/components/ui/EmptyState';
import { Screen } from '@/components/ui/Screen';

export default function CategoriesScreen() {
  return (
    <Screen>
      <EmptyState title="Nenhuma categoria" description="Suas categorias vão aparecer aqui." />
    </Screen>
  );
}
