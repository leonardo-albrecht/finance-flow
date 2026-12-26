import { router } from 'expo-router';

import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';

export default function SettingsScreen() {
  return (
    <Screen>
      <Button label="Contas" onPress={() => router.push('/accounts')} />
      <Button label="Categorias" onPress={() => router.push('/categories')} />
      {/* Temporary preview of the access screens; replaced by sign out in stage 4. */}
      <Button label="Entrar (prévia)" variant="secondary" onPress={() => router.push('/sign-in')} />
    </Screen>
  );
}
