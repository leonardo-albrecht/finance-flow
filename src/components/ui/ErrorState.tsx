import { StyleSheet, View } from 'react-native';

import { spacing } from '@/theme';

import { ErrorText } from './ErrorText';
import { Button } from './Button';

type ErrorStateProps = {
  message: string;
  onRetry: () => void;
};

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <View style={styles.container}>
      <ErrorText style={styles.message}>{message}</ErrorText>
      <Button label="Tentar novamente" onPress={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  message: { textAlign: 'center' },
});
