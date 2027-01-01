import { router } from 'expo-router';
import { useState } from 'react';

import { Button } from '@/components/ui/Button';
import { ErrorText } from '@/components/ui/ErrorText';
import { Screen } from '@/components/ui/Screen';
import { signOut } from '@/features/auth';

export default function SettingsScreen() {
  const [error, setError] = useState<string | null>(null);

  const leave = async () => {
    setError(null);
    const result = await signOut();
    if (!result.ok) setError(result.message);
  };

  return (
    <Screen>
      <Button label="Contas" onPress={() => router.push('/accounts')} />
      <Button label="Categorias" onPress={() => router.push('/categories')} />
      <Button label="Sair" variant="secondary" onPress={() => void leave()} />
      {error ? <ErrorText>{error}</ErrorText> : null}
    </Screen>
  );
}
