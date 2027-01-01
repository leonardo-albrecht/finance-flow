import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, minTouchTarget, radius, spacing, typography } from '@/theme';

type Choice<T extends string> = { value: T; label: string; swatch?: string };

type ChoiceGroupProps<T extends string> = {
  label: string;
  choices: readonly Choice<T>[];
  value: T;
  onChange: (value: T) => void;
  error?: string;
};

export function ChoiceGroup<T extends string>(props: ChoiceGroupProps<T>) {
  const { label, choices, value, onChange, error } = props;

  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        {choices.map((choice) => {
          const checked = choice.value === value;
          return (
            <Pressable
              key={choice.value}
              accessibilityRole="radio"
              accessibilityLabel={choice.label}
              accessibilityState={{ checked }}
              onPress={() => onChange(choice.value)}
              style={[styles.option, checked && styles.checked]}
            >
              {choice.swatch ? (
                <View style={[styles.swatch, { backgroundColor: choice.swatch }]} />
              ) : null}
              <Text style={[styles.text, checked && styles.checkedText]}>
                {checked ? `✓ ${choice.label}` : choice.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {error ? (
        <Text accessible accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.xs },
  label: { ...typography.label, color: colors.text },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: minTouchTarget,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  checked: { borderColor: colors.primary, borderWidth: 2 },
  swatch: { width: spacing.md, height: spacing.md, borderRadius: radius.md },
  text: { ...typography.label, color: colors.text },
  checkedText: { color: colors.primary },
  error: { ...typography.label, color: colors.danger },
});
