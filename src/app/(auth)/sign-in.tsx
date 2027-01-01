import { router } from 'expo-router';

import { SignInForm } from '@/features/auth';

export default function SignInScreen() {
  return <SignInForm onCreateAccount={() => router.push('/sign-up')} />;
}
