import { z } from 'zod';

export const CATEGORY_KINDS = ['income', 'expense'] as const;

// Same colors the database trigger uses for the default categories.
export const CATEGORY_COLORS = [
  { value: '#166534', label: 'Verde' },
  { value: '#0f766e', label: 'Turquesa' },
  { value: '#1d4ed8', label: 'Azul' },
  { value: '#7e22ce', label: 'Roxo' },
  { value: '#be185d', label: 'Rosa' },
  { value: '#b91c1c', label: 'Vermelho' },
  { value: '#b45309', label: 'Laranja' },
  { value: '#4b5563', label: 'Cinza' },
] as const;

export const categorySchema = z.object({
  name: z.string().trim().min(1, 'Informe um nome.').max(60, 'Use no máximo 60 caracteres.'),
  kind: z.enum(CATEGORY_KINDS),
  color: z.enum(CATEGORY_COLORS.map((color) => color.value)),
});

export type CategoryValues = z.infer<typeof categorySchema>;
