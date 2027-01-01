import { router } from 'expo-router';

import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Screen } from '@/components/ui/Screen';

export default function SignInScreen() {
  return (
    <Screen withTopInset>
      <EmptyState title="Entrar" description="O formulário de acesso chega na etapa 4." />
      <Button label="Criar conta" onPress={() => router.push('/sign-up')} />
      {/* Temporary while there is no authentication. */}
      <Button label="Voltar ao app" variant="secondary" onPress={() => router.dismissTo('/')} />
    </Screen>
  );
}
