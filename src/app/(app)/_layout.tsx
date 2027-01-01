import { Stack } from 'expo-router';

import { colors } from '@/theme';

// Keeps the tabs underneath when a modal is opened by deep link.
export const unstable_settings = { anchor: '(tabs)' };

export default function AppLayout() {
  return (
    <Stack screenOptions={{ headerTintColor: colors.primary }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Início' }} />
      <Stack.Screen name="accounts/index" options={{ title: 'Contas' }} />
      <Stack.Screen name="accounts/new" options={{ title: 'Nova conta' }} />
      <Stack.Screen name="accounts/[id]" options={{ title: 'Editar conta' }} />
      <Stack.Screen name="categories/index" options={{ title: 'Categorias' }} />
      <Stack.Screen name="categories/new" options={{ title: 'Nova categoria' }} />
      <Stack.Screen name="categories/[id]" options={{ title: 'Editar categoria' }} />
      <Stack.Screen
        name="transactions/new"
        options={{ title: 'Nova transação', presentation: 'modal' }}
      />
      <Stack.Screen name="transactions/[id]" options={{ title: 'Editar transação' }} />
      <Stack.Screen name="budgets/new" options={{ title: 'Novo orçamento' }} />
      <Stack.Screen name="budgets/[id]" options={{ title: 'Editar orçamento' }} />
    </Stack>
  );
}
