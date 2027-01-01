import type { AuthChangeEvent, Session } from '@supabase/supabase-js';

import { from, resetFakeDatabase, rpc } from './fake-database';

type Listener = (event: AuthChangeEvent, session: Session | null) => void;
type Credentials = { email: string; password: string };
type FakeError = { code?: string; name: string; message: string };

export const fakeSession: Session = {
  access_token: 'fake-access-token',
  refresh_token: 'fake-refresh-token',
  expires_in: 3600,
  token_type: 'bearer',
  user: {
    id: 'user-a',
    email: 'ana@example.com',
    aud: 'authenticated',
    app_metadata: {},
    user_metadata: {},
    created_at: '2027-01-01T00:00:00Z',
  },
};

let session: Session | null = null;
const listeners = new Set<Listener>();

const emit = (event: AuthChangeEvent, next: Session | null) => {
  session = next;
  listeners.forEach((listener) => listener(event, next));
};

const noError = (): FakeError | null => null;
const ok = () => ({ data: { session }, error: noError() });

export const auth = {
  getSession: jest.fn(async () => ok()),
  onAuthStateChange: jest.fn((listener: Listener) => {
    listeners.add(listener);
    return { data: { subscription: { unsubscribe: () => listeners.delete(listener) } } };
  }),
  signInWithPassword: jest.fn(async (_credentials: Credentials) => {
    emit('SIGNED_IN', fakeSession);
    return ok();
  }),
  signUp: jest.fn(async (_credentials: Credentials) => {
    emit('SIGNED_IN', fakeSession);
    return ok();
  }),
  signOut: jest.fn(async (_options?: { scope: 'local' }) => {
    emit('SIGNED_OUT', null);
    return { error: noError() };
  }),
};

export const supabase = { auth, from, rpc };

export function resetFakeSupabase(initialSession: Session | null = null) {
  session = initialSession;
  listeners.clear();
  resetFakeDatabase();
  jest.clearAllMocks();
}
