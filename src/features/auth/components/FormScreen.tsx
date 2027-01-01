import type { ReactNode } from 'react';

import { Form } from '@/components/ui/Form';
import { Screen } from '@/components/ui/Screen';

type FormScreenProps = { title: string; error: string | null; children: ReactNode };

export function FormScreen(props: FormScreenProps) {
  return (
    <Screen withTopInset>
      <Form centered {...props} />
    </Screen>
  );
}
