import { z } from 'zod';

const envSchema = z.object({
  supabaseUrl: z.url(),
  supabaseKey: z.string().min(1),
});

// Expo only inlines EXPO_PUBLIC_ variables that are read with this exact syntax.
const result = envSchema.safeParse({
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL,
  supabaseKey: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
});

if (!result.success) {
  throw new Error('Missing Supabase settings. Copy .env.example to .env and fill it in.');
}

export const env = result.data;
