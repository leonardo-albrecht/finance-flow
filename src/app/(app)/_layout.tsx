import { Stack } from 'expo-router';

import { colors } from '@/theme';

// Keeps the tabs underneath when a modal is opened by deep link.
export const unstable_settings = { anchor: '(tabs)' };

export default function AppLayout() {
  return (
    <Stack screenOptions={{ headerTintColor: colors.primary }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Início' }} />
      <Stack.Screen name="accounts" options={{ title: 'Contas' }} />
      <Stack.Screen name="categories" options={{ title: 'Categorias' }} />
      <Stack.Screen
        name="transactions/new"
        options={{ title: 'Nova transação', presentation: 'modal' }}
      />
    </Stack>
  );
}
