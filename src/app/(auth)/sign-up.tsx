import { router } from 'expo-router';

import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Screen } from '@/components/ui/Screen';

export default function SignUpScreen() {
  return (
    <Screen withTopInset>
      <EmptyState title="Criar conta" description="O formulário de cadastro chega na etapa 4." />
      <Button label="Já tenho conta" variant="secondary" onPress={() => router.back()} />
    </Screen>
  );
}
