import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { QueryBoundary } from '@/components/ui/QueryBoundary';
import { useAccounts } from '@/features/accounts';
import { useCategories } from '@/features/categories';

import { useTransaction } from '../hooks/use-transactions';
import { TransactionForm } from './TransactionForm';

type EditorProps = { onDone: () => void; onCreateAccount: () => void };

/** Loads what the form needs. Without an id it creates a new transaction. */
export function NewTransaction({ onDone, onCreateAccount }: EditorProps) {
  const accounts = useAccounts();
  const categories = useCategories();

  return (
    <QueryBoundary query={accounts}>
      {(accountRows) => (
        <QueryBoundary query={categories}>
          {(categoryRows) =>
            accountRows.length === 0 ? (
              <>
                <EmptyState
                  title="Crie uma conta primeiro"
                  description="Toda transação pertence a uma conta."
                />
                <Button label="Nova conta" onPress={onCreateAccount} />
              </>
            ) : (
              <TransactionForm accounts={accountRows} categories={categoryRows} onDone={onDone} />
            )
          }
        </QueryBoundary>
      )}
    </QueryBoundary>
  );
}

export function EditTransaction({ id, onDone }: { id: string; onDone: () => void }) {
  const transaction = useTransaction(id);
  const accounts = useAccounts();
  const categories = useCategories();

  return (
    <QueryBoundary query={transaction}>
      {(row) =>
        row === null ? (
          <EmptyState title="Transação não encontrada" description="Ela pode ter sido excluída." />
        ) : (
          <QueryBoundary query={accounts}>
            {(accountRows) => (
              <QueryBoundary query={categories}>
                {(categoryRows) => (
                  <TransactionForm
                    transaction={row}
                    accounts={accountRows}
                    categories={categoryRows}
                    onDone={onDone}
                  />
                )}
              </QueryBoundary>
            )}
          </QueryBoundary>
        )
      }
    </QueryBoundary>
  );
}
