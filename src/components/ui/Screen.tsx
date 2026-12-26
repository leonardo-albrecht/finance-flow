import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { type Edge, SafeAreaView } from 'react-native-safe-area-context';

import { colors, spacing } from '@/theme';

type ScreenProps = {
  children: ReactNode;
  /** Screens without a navigation header also need the top inset. */
  withTopInset?: boolean;
};

const EDGES: Edge[] = ['left', 'right', 'bottom'];
const EDGES_WITH_TOP: Edge[] = ['top', ...EDGES];

export function Screen({ children, withTopInset = false }: ScreenProps) {
  return (
    <SafeAreaView edges={withTopInset ? EDGES_WITH_TOP : EDGES} style={styles.container}>
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.md, gap: spacing.md, backgroundColor: colors.background },
});
