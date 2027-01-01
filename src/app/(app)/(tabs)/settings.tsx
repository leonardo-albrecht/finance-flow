import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { signOut } from '@/features/auth';
import { colors, typography } from '@/theme';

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
      {error ? (
        <Text accessible accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({ error: { ...typography.body, color: colors.danger } });
