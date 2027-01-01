import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Platform } from 'react-native';

import { Button } from '@/components/ui/Button';
import { ChoiceGroup } from '@/components/ui/ChoiceGroup';
import { Form } from '@/components/ui/Form';
import { TextField } from '@/components/ui/TextField';
import { confirmDestructive } from '@/lib/confirm';
import { messageOf } from '@/lib/data-error';
import { toMoneyInput } from '@/lib/money';

import type { Account } from '../api/accounts-api';
import { useArchiveAccount, useSaveAccount } from '../hooks/use-accounts';
import {
  ACCOUNT_TYPES,
  type AccountFields,
  accountSchema,
  type AccountValues,
} from '../schemas/account-schema';
import { ACCOUNT_TYPE_LABELS } from './account-labels';

const TYPE_CHOICES = ACCOUNT_TYPES.map((value) => ({ value, label: ACCOUNT_TYPE_LABELS[value] }));

type AccountFormProps = { account?: Account; onDone: () => void };

export function AccountForm({ account, onDone }: AccountFormProps) {
  const save = useSaveAccount(account?.id);
  const archive = useArchiveAccount();
  const { control, handleSubmit } = useForm<AccountFields, unknown, AccountValues>({
    resolver: zodResolver(accountSchema),
    defaultValues: {
      name: account?.name ?? '',
      type: account?.type ?? 'checking',
      balance: toMoneyInput(account?.initial_balance_cents ?? 0),
    },
  });

  const busy = save.isPending || archive.isPending;
  const error = save.error ?? archive.error;
  const submit = handleSubmit((values) => save.mutate(values, { onSuccess: onDone }));

  return (
    <Form title="Dados da conta" error={error ? messageOf(error) : null}>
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
      <Controller
        control={control}
        name="type"
        render={({ field }) => (
          <ChoiceGroup
            label="Tipo"
            choices={TYPE_CHOICES}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
      <Controller
        control={control}
        name="balance"
        render={({ field, fieldState }) => (
          <TextField
            label="Saldo inicial"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            // The iOS numeric pad has no minus sign.
            keyboardType={Platform.OS === 'ios' ? 'numbers-and-punctuation' : 'numeric'}
          />
        )}
      />
      <Button label="Salvar" onPress={() => void submit()} disabled={busy} />
      {account ? (
        <Button
          label="Arquivar"
          variant="secondary"
          disabled={busy}
          onPress={() =>
            confirmDestructive(
              'Arquivar conta?',
              'Ela sai das listas, e o histórico é mantido.',
              'Arquivar',
              () => archive.mutate(account.id, { onSuccess: onDone }),
            )
          }
        />
      ) : null}
    </Form>
  );
}
