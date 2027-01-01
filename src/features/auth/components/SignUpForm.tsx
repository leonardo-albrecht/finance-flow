import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';

import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';

import { signUp } from '../api/auth-api';
import { signUpSchema, type SignUpValues } from '../schemas/auth-schemas';
import { FormScreen } from './FormScreen';

const FIELDS = [
  { name: 'email', label: 'E-mail', secure: false },
  { name: 'password', label: 'Senha', secure: true },
  { name: 'confirmation', label: 'Confirmar senha', secure: true },
] as const;

export function SignUpForm({ onHasAccount }: { onHasAccount: () => void }) {
  const [serverError, setServerError] = useState<string | null>(null);
  const { control, handleSubmit, formState } = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { email: '', password: '', confirmation: '' },
  });

  const submit = handleSubmit(async (values) => {
    setServerError(null);
    const result = await signUp(values);
    if (!result.ok) setServerError(result.message);
  });

  return (
    <FormScreen title="Crie sua conta" error={serverError}>
      {FIELDS.map(({ name, label, secure }) => (
        <Controller
          key={name}
          control={control}
          name={name}
          render={({ field, fieldState }) => (
            <TextField
              label={label}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              autoCapitalize="none"
              autoComplete={secure ? 'new-password' : 'email'}
              keyboardType={secure ? 'default' : 'email-address'}
              secureTextEntry={secure}
            />
          )}
        />
      ))}
      <Button label="Cadastrar" onPress={() => void submit()} disabled={formState.isSubmitting} />
      <Button label="Já tenho conta" variant="secondary" onPress={onHasAccount} />
    </FormScreen>
  );
}
