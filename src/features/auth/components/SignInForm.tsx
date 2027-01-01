import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';

import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';

import { signIn } from '../api/auth-api';
import { signInSchema, type SignInValues } from '../schemas/auth-schemas';
import { FormScreen } from './FormScreen';

export function SignInForm({ onCreateAccount }: { onCreateAccount: () => void }) {
  const [serverError, setServerError] = useState<string | null>(null);
  const { control, handleSubmit, formState } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  });

  const submit = handleSubmit(async (values) => {
    setServerError(null);
    const result = await signIn(values);
    if (!result.ok) setServerError(result.message);
  });

  return (
    <FormScreen title="Acesse sua conta" error={serverError}>
      <Controller
        control={control}
        name="email"
        render={({ field, fieldState }) => (
          <TextField
            label="E-mail"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
          />
        )}
      />
      <Controller
        control={control}
        name="password"
        render={({ field, fieldState }) => (
          <TextField
            label="Senha"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            autoCapitalize="none"
            autoComplete="current-password"
            secureTextEntry
          />
        )}
      />
      <Button label="Entrar" onPress={() => void submit()} disabled={formState.isSubmitting} />
      <Button label="Criar conta" variant="secondary" onPress={onCreateAccount} />
    </FormScreen>
  );
}
