import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text } from 'react-native';

import { Screen } from '@/components/ui/Screen';
import { colors, spacing, typography } from '@/theme';

type FormScreenProps = { title: string; error: string | null; children: ReactNode };

export function FormScreen({ title, error, children }: FormScreenProps) {
  return (
    <Screen withTopInset>
      <KeyboardAvoidingView behavior="padding" style={styles.fill}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
          <Text accessibilityRole="header" style={styles.title}>
            {title}
          </Text>
          {error ? (
            <Text accessible accessibilityRole="alert" style={styles.error}>
              {error}
            </Text>
          ) : null}
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', gap: spacing.md },
  title: { ...typography.title, color: colors.text },
  error: { ...typography.body, color: colors.danger },
});
