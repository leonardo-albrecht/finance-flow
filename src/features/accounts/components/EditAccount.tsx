import { EmptyState } from '@/components/ui/EmptyState';
import { QueryBoundary } from '@/components/ui/QueryBoundary';

import { useAccounts } from '../hooks/use-accounts';
import { AccountForm } from './AccountForm';

export function EditAccount({ id, onDone }: { id: string; onDone: () => void }) {
  const accounts = useAccounts();

  return (
    <QueryBoundary query={accounts}>
      {(data) => {
        const account = data.find((item) => item.id === id);
        return account ? (
          <AccountForm account={account} onDone={onDone} />
        ) : (
          <EmptyState title="Conta não encontrada" description="Ela pode ter sido arquivada." />
        );
      }}
    </QueryBoundary>
  );
}
