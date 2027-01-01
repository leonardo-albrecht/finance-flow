import type { Session } from '@supabase/supabase-js';
import { createContext, type ReactNode, use, useCallback, useEffect, useState } from 'react';

import { useFilters } from '@/lib/filters-store';
import { queryClient } from '@/lib/query-client';
import { supabase } from '@/lib/supabase';

type Status = 'loading' | 'error' | 'signedOut' | 'signedIn';

type AuthContextValue = { status: Status; retry: () => void };

const AuthContext = createContext<AuthContextValue | null>(null);

const statusOf = (session: Session | null): Status => (session ? 'signedIn' : 'signedOut');

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    const apply = (next: Status) => {
      if (active) setStatus(next);
    };

    supabase.auth
      .getSession()
      .then(({ data, error }) => apply(error ? 'error' : statusOf(data.session)))
      .catch(() => apply('error'));

    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      // The first read is handled above, where its failure can be detected.
      // Cached rows belong to whoever was signed in; the next user must not see them.
      if (event === 'SIGNED_OUT') {
        queryClient.clear();
        useFilters.getState().reset();
      }
      if (event !== 'INITIAL_SESSION') apply(statusOf(session));
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setStatus('loading');
    setAttempt((current) => current + 1);
  }, []);

  return <AuthContext value={{ status, retry }}>{children}</AuthContext>;
}

export function useAuth(): AuthContextValue {
  const value = use(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
