import { router } from 'expo-router';

import { SignUpForm } from '@/features/auth';

export default function SignUpScreen() {
  return <SignUpForm onHasAccount={() => router.back()} />;
}
