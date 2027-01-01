import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { ActivityIndicator } from 'react-native';

import { messageOf } from '@/lib/data-error';
import { colors } from '@/theme';

import { ErrorState } from './ErrorState';

type QueryBoundaryProps<T> = {
  query: UseQueryResult<T>;
  children: (data: T) => ReactNode;
};

/** Renders the loading and error states of a query, and its data once available. */
export function QueryBoundary<T>({ query, children }: QueryBoundaryProps<T>) {
  // Cached data stays on screen even if a background refresh fails.
  if (query.data !== undefined) return children(query.data);
  if (query.isError) {
    return <ErrorState message={messageOf(query.error)} onRetry={() => void query.refetch()} />;
  }
  return <ActivityIndicator accessibilityLabel="Carregando" color={colors.primary} />;
}
