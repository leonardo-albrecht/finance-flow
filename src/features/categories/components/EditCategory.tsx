import { EmptyState } from '@/components/ui/EmptyState';
import { QueryBoundary } from '@/components/ui/QueryBoundary';

import { useCategories } from '../hooks/use-categories';
import { CategoryForm } from './CategoryForm';

export function EditCategory({ id, onDone }: { id: string; onDone: () => void }) {
  const categories = useCategories();

  return (
    <QueryBoundary query={categories}>
      {(data) => {
        const category = data.find((item) => item.id === id);
        return category ? (
          <CategoryForm category={category} onDone={onDone} />
        ) : (
          <EmptyState title="Categoria não encontrada" description="Ela pode ter sido arquivada." />
        );
      }}
    </QueryBoundary>
  );
}
