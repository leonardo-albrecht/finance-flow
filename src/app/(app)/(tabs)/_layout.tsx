import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/js-tabs';
import type { ComponentProps } from 'react';

import { colors } from '@/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

const icon = (name: IconName) =>
  function TabIcon({ focused, size }: { focused: boolean; size: number }) {
    const color = focused ? colors.primary : colors.textMuted;
    // The icon is a font glyph: Android would add it to what the tab announces.
    return (
      <Ionicons
        name={name}
        color={color}
        size={size}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      />
    );
  };

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Resumo', tabBarIcon: icon('pie-chart') }} />
      <Tabs.Screen
        name="transactions"
        options={{ title: 'Transações', tabBarIcon: icon('list') }}
      />
      <Tabs.Screen name="budgets" options={{ title: 'Orçamentos', tabBarIcon: icon('wallet') }} />
      <Tabs.Screen name="settings" options={{ title: 'Ajustes', tabBarIcon: icon('settings') }} />
    </Tabs>
  );
}
