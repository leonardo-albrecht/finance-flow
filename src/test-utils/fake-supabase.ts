import type { AuthChangeEvent, Session } from '@supabase/supabase-js';

import { from, resetFakeDatabase, rpc } from './fake-database';

type Listener = (event: AuthChangeEvent, session: Session | null) => void;
type Credentials = { email: string; password: string };
type FakeError = { code?: string; name: string; message: string };

export const fakeSession = { user: { id: 'user-a', email: 'ana@example.com' } } as Session;

let session: Session | null = null;
const listeners = new Set<Listener>();

const emit = (event: AuthChangeEvent, next: Session | null) => {
  session = next;
  listeners.forEach((listener) => listener(event, next));
};

const ok = () => ({ data: { session }, error: null as FakeError | null });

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
    return { error: null as FakeError | null };
  }),
};

export const supabase = { auth, from, rpc };

export function resetFakeSupabase(initialSession: Session | null = null) {
  session = initialSession;
  listeners.clear();
  resetFakeDatabase();
  jest.clearAllMocks();
}
