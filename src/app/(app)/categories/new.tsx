import { router } from 'expo-router';

import { Screen } from '@/components/ui/Screen';
import { CategoryForm } from '@/features/categories';

const close = () => (router.canGoBack() ? router.back() : router.replace('/categories'));

export default function NewCategoryScreen() {
  return (
    <Screen>
      <CategoryForm onDone={close} />
    </Screen>
  );
}
