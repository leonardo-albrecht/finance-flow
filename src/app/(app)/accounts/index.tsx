import { router } from 'expo-router';

import { Screen } from '@/components/ui/Screen';
import { AccountList } from '@/features/accounts';

export default function AccountsScreen() {
  return (
    <Screen>
      <AccountList
        onCreate={() => router.push('/accounts/new')}
        onEdit={(id) => router.push({ pathname: '/accounts/[id]', params: { id } })}
      />
    </Screen>
  );
}
