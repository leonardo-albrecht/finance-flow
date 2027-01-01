import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, minTouchTarget, radius, spacing, typography } from '@/theme';

type ListRowProps = {
  title: string;
  description?: string;
  swatch?: string;
  accessibilityLabel: string;
  onPress: () => void;
};

export function ListRow({ title, description, swatch, accessibilityLabel, onPress }: ListRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={description}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {swatch ? <View style={[styles.swatch, { backgroundColor: swatch }]} /> : null}
      <View style={styles.texts}>
        <Text style={styles.title}>{title}</Text>
        {description ? <Text style={styles.description}>{description}</Text> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: minTouchTarget,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  pressed: { opacity: 0.8 },
  swatch: { width: spacing.lg, height: spacing.lg, borderRadius: radius.md },
  texts: { flex: 1, gap: spacing.xs },
  title: { ...typography.label, color: colors.text },
  description: { ...typography.body, color: colors.textMuted },
});
