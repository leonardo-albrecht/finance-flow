import { z } from 'zod';

import { parseDate } from '@/lib/dates';
import { parseMoney } from '@/lib/money';

export const TRANSACTION_KINDS = ['expense', 'income'] as const;

export const transactionSchema = z.object({
  kind: z.enum(TRANSACTION_KINDS),
  accountId: z.string().min(1, 'Escolha uma conta.'),
  categoryId: z.string().min(1, 'Escolha uma categoria.'),
  amount: z.string().transform((text, context) => {
    const cents = parseMoney(text);
    if (cents === null || cents <= 0) {
      context.addIssue({ code: 'custom', message: 'Informe um valor maior que zero.' });
      return z.NEVER;
    }
    return cents;
  }),
  date: z.string().transform((text, context) => {
    const iso = parseDate(text);
    if (iso === null) {
      context.addIssue({ code: 'custom', message: 'Informe uma data como 31/12/2026.' });
      return z.NEVER;
    }
    return iso;
  }),
  description: z.string().trim().max(140, 'Use no máximo 140 caracteres.'),
});

export type TransactionFields = z.input<typeof transactionSchema>;
export type TransactionValues = z.output<typeof transactionSchema>;
