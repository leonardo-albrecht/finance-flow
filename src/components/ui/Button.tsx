import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, minTouchTarget, radius, spacing, typography } from '@/theme';

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
  /** Set on buttons that show or hide content, so screen readers announce the state. */
  expanded?: boolean;
  /** Needed when the visible label is only a symbol. */
  accessibilityLabel?: string;
};

export function Button(props: ButtonProps) {
  const {
    label,
    onPress,
    variant = 'primary',
    disabled = false,
    expanded,
    accessibilityLabel,
  } = props;
  const isPrimary = variant === 'primary';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled, expanded }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        isPrimary ? styles.primary : styles.secondary,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Text style={[styles.label, { color: isPrimary ? colors.onPrimary : colors.primary }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  primary: { backgroundColor: colors.primary },
  secondary: { backgroundColor: colors.background },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.5 },
  label: typography.label,
});
