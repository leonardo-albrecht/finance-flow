import { type ReactNode, useEffect } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, Text, type TextStyle } from 'react-native';

import { colors, typography } from '@/theme';

type ErrorTextProps = { children: string; style?: TextStyle };

/** An error message that screen readers announce when it appears. */
export function ErrorText({ children, style }: ErrorTextProps): ReactNode {
  useEffect(() => {
    // Android announces through the live region below; iOS has no equivalent.
    if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(children);
  }, [children]);

  return (
    <Text
      accessible
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[styles.error, style]}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({ error: { ...typography.body, color: colors.danger } });
