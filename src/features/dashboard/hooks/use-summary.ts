import { useQuery } from '@tanstack/react-query';

import { getSummary } from '../api/summary-api';

export const useSummary = (month: string) =>
  useQuery({ queryKey: ['summary', month], queryFn: () => getSummary(month) });
