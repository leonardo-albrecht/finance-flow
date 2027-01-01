import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';

import { Button } from '@/components/ui/Button';
import { ChoiceGroup } from '@/components/ui/ChoiceGroup';
import { Form } from '@/components/ui/Form';
import { TextField } from '@/components/ui/TextField';
import type { Category } from '@/features/categories';
import { confirmDestructive } from '@/lib/confirm';
import { messageOf } from '@/lib/data-error';
import { monthLabel } from '@/lib/dates';
import { toMoneyInput } from '@/lib/money';

import type { Budget } from '../api/budgets-api';
import { useDeleteBudget, useSaveBudget } from '../hooks/use-budgets';
import { type BudgetFields, budgetSchema, type BudgetValues } from '../schemas/budget-schema';

type BudgetFormProps = {
  month: string;
  budget?: Budget;
  /** Categories that can still receive a budget. Ignored when editing. */
  categories?: Category[];
  onDone: () => void;
};

export function BudgetForm({ month, budget, categories = [], onDone }: BudgetFormProps) {
  const save = useSaveBudget(month, budget?.id);
  const remove = useDeleteBudget();
  const { control, handleSubmit } = useForm<BudgetFields, unknown, BudgetValues>({
    resolver: zodResolver(budgetSchema),
    defaultValues: {
      categoryId: budget?.category_id ?? '',
      limit: budget ? toMoneyInput(budget.limit_cents) : '',
    },
  });

  const busy = save.isPending || remove.isPending;
  const error = save.error ?? remove.error;
  const submit = handleSubmit((values) => save.mutate(values, { onSuccess: onDone }));
  const title = budget ? `${budget.categories.name} · ` : '';

  return (
    <Form title={`${title}${monthLabel(month)}`} error={error ? messageOf(error) : null}>
      {budget ? null : (
        <Controller
          control={control}
          name="categoryId"
          render={({ field, fieldState }) => (
            <ChoiceGroup
              label="Categoria"
              choices={categories.map((item) => ({
                value: item.id,
                label: item.name,
                swatch: item.color,
              }))}
              value={field.value}
              onChange={field.onChange}
              error={fieldState.error?.message}
            />
          )}
        />
      )}
      <Controller
        control={control}
        name="limit"
        render={({ field, fieldState }) => (
          <TextField
            label="Limite do mês"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            keyboardType="decimal-pad"
          />
        )}
      />
      <Button label="Salvar" onPress={() => void submit()} disabled={busy} />
      {budget ? (
        <Button
          label="Excluir"
          variant="secondary"
          disabled={busy}
          onPress={() =>
            confirmDestructive(
              'Excluir orçamento?',
              'As transações não são afetadas.',
              'Excluir',
              () => remove.mutate(budget.id, { onSuccess: onDone }),
            )
          }
        />
      ) : null}
    </Form>
  );
}
