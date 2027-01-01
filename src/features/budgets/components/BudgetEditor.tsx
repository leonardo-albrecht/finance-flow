import { EmptyState } from '@/components/ui/EmptyState';
import { QueryBoundary } from '@/components/ui/QueryBoundary';
import { useCategories } from '@/features/categories';
import { useFilters } from '@/lib/filters-store';

import { useBudgets } from '../hooks/use-budgets';
import { BudgetForm } from './BudgetForm';

export function NewBudget({ onDone }: { onDone: () => void }) {
  const month = useFilters((state) => state.month);
  const budgets = useBudgets(month);
  const categories = useCategories();

  return (
    <QueryBoundary query={budgets}>
      {(rows) => (
        <QueryBoundary query={categories}>
          {(all) => {
            const available = all.filter(
              (category) =>
                category.kind === 'expense' &&
                !rows.some((budget) => budget.category_id === category.id),
            );
            return available.length === 0 ? (
              <EmptyState
                title="Sem categorias livres"
                description="Todas as categorias de despesa já têm orçamento neste mês."
              />
            ) : (
              <BudgetForm month={month} categories={available} onDone={onDone} />
            );
          }}
        </QueryBoundary>
      )}
    </QueryBoundary>
  );
}

export function EditBudget({ id, onDone }: { id: string; onDone: () => void }) {
  const month = useFilters((state) => state.month);
  const budgets = useBudgets(month);

  return (
    <QueryBoundary query={budgets}>
      {(rows) => {
        const budget = rows.find((item) => item.id === id);
        return budget ? (
          <BudgetForm month={month} budget={budget} onDone={onDone} />
        ) : (
          <EmptyState title="Orçamento não encontrado" description="Ele pode ter sido excluído." />
        );
      }}
    </QueryBoundary>
  );
}
