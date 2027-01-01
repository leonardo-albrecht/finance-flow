import { z } from 'zod';

import { parseMoney } from '@/lib/money';

export const ACCOUNT_TYPES = ['checking', 'savings', 'cash'] as const;

export const accountSchema = z.object({
  name: z.string().trim().min(1, 'Informe um nome.').max(60, 'Use no máximo 60 caracteres.'),
  type: z.enum(ACCOUNT_TYPES),
  balance: z.string().transform((text, context) => {
    const cents = parseMoney(text);
    if (cents === null) {
      context.addIssue({ code: 'custom', message: 'Informe um valor como 1.234,56.' });
      return z.NEVER;
    }
    return cents;
  }),
});

export type AccountFields = z.input<typeof accountSchema>;
export type AccountValues = z.output<typeof accountSchema>;
