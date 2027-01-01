import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';

import { Button } from '@/components/ui/Button';
import { ChoiceGroup } from '@/components/ui/ChoiceGroup';
import { Form } from '@/components/ui/Form';
import { TextField } from '@/components/ui/TextField';
import { confirmDestructive } from '@/lib/confirm';
import { messageOf } from '@/lib/data-error';

import type { Category } from '../api/categories-api';
import { useArchiveCategory, useSaveCategory } from '../hooks/use-categories';
import { CATEGORY_COLORS, categorySchema, type CategoryValues } from '../schemas/category-schema';

const KIND_CHOICES = [
  { value: 'expense', label: 'Despesa' },
  { value: 'income', label: 'Receita' },
] as const;

const COLOR_CHOICES = CATEGORY_COLORS.map((color) => ({ ...color, swatch: color.value }));

const paletteColor = (color: string | undefined) =>
  CATEGORY_COLORS.find((item) => item.value === color)?.value ?? CATEGORY_COLORS[0].value;

type CategoryFormProps = { category?: Category; onDone: () => void };

export function CategoryForm({ category, onDone }: CategoryFormProps) {
  const save = useSaveCategory(category?.id);
  const archive = useArchiveCategory();
  const { control, handleSubmit } = useForm<CategoryValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: category?.name ?? '',
      kind: category?.kind ?? 'expense',
      color: paletteColor(category?.color),
    },
  });

  const busy = save.isPending || archive.isPending;
  const error = save.error ?? archive.error;
  const submit = handleSubmit((values) => save.mutate(values, { onSuccess: onDone }));

  return (
    <Form title="Dados da categoria" error={error ? messageOf(error) : null}>
      <Controller
        control={control}
        name="name"
        render={({ field, fieldState }) => (
          <TextField
            label="Nome"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
          />
        )}
      />
      {category ? null : (
        <Controller
          control={control}
          name="kind"
          render={({ field }) => (
            <ChoiceGroup
              label="Tipo"
              choices={KIND_CHOICES}
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
      )}
      <Controller
        control={control}
        name="color"
        render={({ field }) => (
          <ChoiceGroup
            label="Cor"
            choices={COLOR_CHOICES}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
      <Button label="Salvar" onPress={() => void submit()} disabled={busy} />
      {category ? (
        <Button
          label="Arquivar"
          variant="secondary"
          disabled={busy}
          onPress={() =>
            confirmDestructive(
              'Arquivar categoria?',
              'Ela sai das listas, e o histórico é mantido.',
              'Arquivar',
              () => archive.mutate(category.id, { onSuccess: onDone }),
            )
          }
        />
      ) : null}
    </Form>
  );
}
