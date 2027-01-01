import { z } from 'zod';

import { formatMoney, parseMoney } from '@/lib/money';

export const budgetSchema = z.object({
  categoryId: z.string().min(1, 'Escolha uma categoria.'),
  limit: z.string().transform((text, context) => {
    const cents = parseMoney(text);
    if (cents === null || cents <= 0) {
      context.addIssue({ code: 'custom', message: 'Informe um valor maior que zero.' });
      return z.NEVER;
    }
    return cents;
  }),
});

export type BudgetFields = z.input<typeof budgetSchema>;
export type BudgetValues = z.output<typeof budgetSchema>;

/** What the screen says about a budget. The message does not rely on color. */
export function budgetStatus(spentCents: number, limitCents: number) {
  const left = limitCents - spentCents;
  const message =
    left > 0
      ? `Restam ${formatMoney(left)}`
      : left === 0
        ? 'Limite atingido'
        : `Excedido em ${formatMoney(-left)}`;

  // Rounded down, so 100% only shows once the limit is really reached.
  return { percent: Math.floor((spentCents * 100) / limitCents), message, exceeded: left < 0 };
}
