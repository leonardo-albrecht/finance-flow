import { router } from 'expo-router';

import { Screen } from '@/components/ui/Screen';
import { CategoryList } from '@/features/categories';

export default function CategoriesScreen() {
  return (
    <Screen>
      <CategoryList
        onCreate={() => router.push('/categories/new')}
        onEdit={(id) => router.push({ pathname: '/categories/[id]', params: { id } })}
      />
    </Screen>
  );
}
