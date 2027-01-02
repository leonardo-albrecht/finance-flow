import { StyleSheet, Text, View } from 'react-native';

import { addMonths, monthLabel } from '@/lib/dates';
import { colors, spacing, typography } from '@/theme';

import { Button } from './Button';

type MonthPickerProps = { month: string; onChange: (month: string) => void };

export function MonthPicker({ month, onChange }: MonthPickerProps) {
  return (
    <View style={styles.row}>
      <Button
        label="‹"
        accessibilityLabel="Mês anterior"
        variant="secondary"
        onPress={() => onChange(addMonths(month, -1))}
      />
      <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={styles.month}>
        {monthLabel(month)}
      </Text>
      <Button
        label="›"
        accessibilityLabel="Próximo mês"
        variant="secondary"
        onPress={() => onChange(addMonths(month, 1))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  month: { ...typography.label, color: colors.text, marginHorizontal: spacing.sm },
});
