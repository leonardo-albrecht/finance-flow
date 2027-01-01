import { SectionList, StyleSheet, Text } from 'react-native';

import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ListRow } from '@/components/ui/ListRow';
import { QueryBoundary } from '@/components/ui/QueryBoundary';
import { colors, spacing, typography } from '@/theme';

import type { Category } from '../api/categories-api';
import { useCategories } from '../hooks/use-categories';

const toSections = (categories: Category[]) =>
  [
    { title: 'Receitas', data: categories.filter((item) => item.kind === 'income') },
    { title: 'Despesas', data: categories.filter((item) => item.kind === 'expense') },
  ].filter((section) => section.data.length > 0);

type CategoryListProps = { onCreate: () => void; onEdit: (id: string) => void };

export function CategoryList({ onCreate, onEdit }: CategoryListProps) {
  const categories = useCategories();

  return (
    <>
      <QueryBoundary query={categories}>
        {(data) => (
          <SectionList
            sections={toSections(data)}
            keyExtractor={(category) => category.id}
            contentContainerStyle={styles.list}
            ListEmptyComponent={
              <EmptyState title="Nenhuma categoria" description="Crie uma categoria." />
            }
            renderSectionHeader={({ section }) => (
              <Text accessibilityRole="header" style={styles.section}>
                {section.title}
              </Text>
            )}
            renderItem={({ item }) => (
              <ListRow
                title={item.name}
                swatch={item.color}
                accessibilityLabel={`Editar ${item.name}`}
                onPress={() => onEdit(item.id)}
              />
            )}
          />
        )}
      </QueryBoundary>
      <Button label="Nova categoria" onPress={onCreate} />
    </>
  );
}

const styles = StyleSheet.create({
  list: { flexGrow: 1, gap: spacing.sm },
  section: { ...typography.label, color: colors.textMuted, backgroundColor: colors.background },
});
