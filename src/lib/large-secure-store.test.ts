import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

import { largeSecureStore } from './large-secure-store';

const mockKeys = new Map<string, string>();

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(async (key: string) => mockKeys.get(key) ?? null),
  setItemAsync: jest.fn(async (key: string, value: string) => void mockKeys.set(key, value)),
  deleteItemAsync: jest.fn(async (key: string) => void mockKeys.delete(key)),
}));

jest.mock('expo-crypto', () => ({
  getRandomValues: (array: Uint8Array) =>
    jest.requireActual('node:crypto').webcrypto.getRandomValues(array),
}));

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const KEY = 'sb-test-auth-token';
const VALUE = JSON.stringify({ access_token: 'secret-token', note: 'ação '.repeat(1000) });

describe('largeSecureStore', () => {
  beforeEach(async () => {
    mockKeys.clear();
    await AsyncStorage.clear();
  });

  it('returns what was stored, beyond the SecureStore size limit', async () => {
    await largeSecureStore.setItem(KEY, VALUE);

    expect(await largeSecureStore.getItem(KEY)).toBe(VALUE);
  });

  it('never writes plain text to AsyncStorage, and only a small key to SecureStore', async () => {
    await largeSecureStore.setItem(KEY, VALUE);

    expect(await AsyncStorage.getItem(KEY)).not.toContain('secret-token');
    expect(mockKeys.get(KEY)).toHaveLength(64);
  });

  it('uses a new key on every write', async () => {
    await largeSecureStore.setItem(KEY, VALUE);
    const first = mockKeys.get(KEY);
    await largeSecureStore.setItem(KEY, VALUE);

    expect(mockKeys.get(KEY)).not.toBe(first);
  });

  it('removes both the value and the key', async () => {
    await largeSecureStore.setItem(KEY, VALUE);
    await largeSecureStore.removeItem(KEY);

    expect(await AsyncStorage.getItem(KEY)).toBeNull();
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith(KEY);
  });

  it('discards a value whose key is gone', async () => {
    await largeSecureStore.setItem(KEY, VALUE);
    mockKeys.clear();

    expect(await largeSecureStore.getItem(KEY)).toBeNull();
    expect(await AsyncStorage.getItem(KEY)).toBeNull();
  });
});
