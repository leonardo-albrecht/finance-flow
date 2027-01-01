import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text } from 'react-native';

import { ErrorText } from './ErrorText';
import { colors, spacing, typography } from '@/theme';

type FormProps = {
  title: string;
  error: string | null;
  children: ReactNode;
  /** Centers short forms on the screen. */
  centered?: boolean;
};

export function Form({ title, error, children, centered = false }: FormProps) {
  return (
    <KeyboardAvoidingView behavior="padding" style={styles.fill}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, centered && styles.centered]}
      >
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        {error ? <ErrorText>{error}</ErrorText> : null}
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { gap: spacing.md },
  centered: { flexGrow: 1, justifyContent: 'center' },
  title: { ...typography.title, color: colors.text },
});
