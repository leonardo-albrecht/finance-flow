import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text } from 'react-native';

import { colors, spacing, typography } from '@/theme';

type FormProps = { title: string; error: string | null; children: ReactNode };

export function Form({ title, error, children }: FormProps) {
  return (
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
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { gap: spacing.md },
  title: { ...typography.title, color: colors.text },
  error: { ...typography.body, color: colors.danger },
});
