import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, useWatch } from 'react-hook-form';

import { Button } from '@/components/ui/Button';
import { ChoiceGroup } from '@/components/ui/ChoiceGroup';
import { Form } from '@/components/ui/Form';
import { TextField } from '@/components/ui/TextField';
import type { Account } from '@/features/accounts';
import type { Category } from '@/features/categories';
import { confirmDestructive } from '@/lib/confirm';
import { messageOf } from '@/lib/data-error';
import { formatDate, maskDate, todayIso } from '@/lib/dates';
import { toMoneyInput } from '@/lib/money';

import type { Transaction } from '../api/transactions-api';
import { useDeleteTransaction, useSaveTransaction } from '../hooks/use-transactions';
import {
  type TransactionFields,
  transactionSchema,
  type TransactionValues,
} from '../schemas/transaction-schema';

const KIND_CHOICES = [
  { value: 'expense', label: 'Despesa' },
  { value: 'income', label: 'Receita' },
] as const;

type Option = { value: string; label: string };

// An archived account or category is not listed, but an old transaction still uses it.
const withCurrent = (options: Option[], current: Option | null) =>
  !current || options.some((option) => option.value === current.value)
    ? options
    : [...options, current];

type TransactionFormProps = {
  transaction?: Transaction;
  accounts: Account[];
  categories: Category[];
  onDone: () => void;
};

export function TransactionForm(props: TransactionFormProps) {
  const { transaction, accounts, categories, onDone } = props;
  const save = useSaveTransaction(transaction?.id);
  const remove = useDeleteTransaction();
  const { control, handleSubmit, setValue } = useForm<
    TransactionFields,
    unknown,
    TransactionValues
  >({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      kind: transaction?.kind ?? 'expense',
      accountId: transaction?.account_id ?? accounts[0]?.id ?? '',
      categoryId: transaction?.category_id ?? '',
      amount: transaction ? toMoneyInput(transaction.amount_cents) : '',
      date: formatDate(transaction?.occurred_on ?? todayIso()),
      description: transaction?.description ?? '',
    },
  });
  const kind = useWatch({ control, name: 'kind' });

  const accountChoices = withCurrent(
    accounts.map((item) => ({ value: item.id, label: item.name })),
    transaction ? { value: transaction.account_id, label: transaction.accounts.name } : null,
  );
  const categoryChoices = withCurrent(
    categories
      .filter((item) => item.kind === kind)
      .map((item) => ({ value: item.id, label: item.name, swatch: item.color })),
    transaction && transaction.kind === kind
      ? { value: transaction.category_id, label: transaction.categories.name }
      : null,
  );

  const busy = save.isPending || remove.isPending;
  const error = save.error ?? remove.error;
  const submit = handleSubmit((values) => save.mutate(values, { onSuccess: onDone }));

  return (
    <Form title="Dados da transação" error={error ? messageOf(error) : null}>
      <Controller
        control={control}
        name="kind"
        render={({ field }) => (
          <ChoiceGroup
            label="Tipo"
            choices={KIND_CHOICES}
            value={field.value}
            onChange={(value) => {
              if (value === field.value) return;
              field.onChange(value);
              setValue('categoryId', '');
            }}
          />
        )}
      />
      <Controller
        control={control}
        name="amount"
        render={({ field, fieldState }) => (
          <TextField
            label="Valor"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            keyboardType="decimal-pad"
          />
        )}
      />
      <Controller
        control={control}
        name="date"
        render={({ field, fieldState }) => (
          <TextField
            label="Data"
            value={field.value}
            onChangeText={(text) => field.onChange(maskDate(text))}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            keyboardType="number-pad"
          />
        )}
      />
      <Controller
        control={control}
        name="accountId"
        render={({ field }) => (
          <ChoiceGroup
            label="Conta"
            choices={accountChoices}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
      <Controller
        control={control}
        name="categoryId"
        render={({ field, fieldState }) => (
          <ChoiceGroup
            label="Categoria"
            choices={categoryChoices}
            value={field.value}
            onChange={field.onChange}
            error={fieldState.error?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="description"
        render={({ field, fieldState }) => (
          <TextField
            label="Descrição"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
          />
        )}
      />
      <Button label="Salvar" onPress={() => void submit()} disabled={busy} />
      {transaction ? (
        <Button
          label="Excluir"
          variant="secondary"
          disabled={busy}
          onPress={() =>
            confirmDestructive('Excluir transação?', 'Não é possível desfazer.', 'Excluir', () =>
              remove.mutate(transaction.id, { onSuccess: onDone }),
            )
          }
        />
      ) : null}
    </Form>
  );
}
