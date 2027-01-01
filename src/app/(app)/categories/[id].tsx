import { router, useLocalSearchParams } from 'expo-router';

import { Screen } from '@/components/ui/Screen';
import { EditCategory } from '@/features/categories';

const close = () => (router.canGoBack() ? router.back() : router.replace('/categories'));

export default function EditCategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <Screen>
      <EditCategory id={id} onDone={close} />
    </Screen>
  );
}
