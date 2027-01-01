import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator } from 'react-native';

import { ErrorState } from '@/components/ui/ErrorState';
import { Screen } from '@/components/ui/Screen';
import { AuthProvider, useAuth } from '@/features/auth';
import { queryClient } from '@/lib/query-client';
import { colors } from '@/theme';

function RootNavigator() {
  const { status, retry } = useAuth();

  if (status === 'loading') {
    return (
      <Screen withTopInset>
        <ActivityIndicator accessibilityLabel="Carregando" color={colors.primary} size="large" />
      </Screen>
    );
  }

  if (status === 'error') {
    return (
      <Screen withTopInset>
        <ErrorState message="Não foi possível recuperar sua sessão." onRetry={retry} />
      </Screen>
    );
  }

  // Client-side guards are for navigation only; the database enforces access with RLS.
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={status === 'signedIn'}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
      <Stack.Protected guard={status === 'signedOut'}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RootNavigator />
        <StatusBar style="dark" />
      </AuthProvider>
    </QueryClientProvider>
  );
}
