import AsyncStorage from '@react-native-async-storage/async-storage';
import * as aesjs from 'aes-js';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';

// SecureStore rejects large values, and a session can be large. So the value is encrypted
// into AsyncStorage and only its 256-bit key goes to SecureStore. A new key per write
// means the fixed CTR counter is never reused with the same key.

const cipher = (key: Uint8Array) => new aesjs.ModeOfOperation.ctr(key, new aesjs.Counter(1));

async function removeItem(name: string): Promise<void> {
  await AsyncStorage.removeItem(name);
  await SecureStore.deleteItemAsync(name);
}

async function setItem(name: string, value: string): Promise<void> {
  const key = Crypto.getRandomValues(new Uint8Array(32));
  const encrypted = cipher(key).encrypt(aesjs.utils.utf8.toBytes(value));

  await SecureStore.setItemAsync(name, aesjs.utils.hex.fromBytes(key));
  await AsyncStorage.setItem(name, aesjs.utils.hex.fromBytes(encrypted));
}

async function getItem(name: string): Promise<string | null> {
  const encrypted = await AsyncStorage.getItem(name);
  if (encrypted === null) return null;

  const key = await SecureStore.getItemAsync(name);
  if (key === null) {
    // The value can never be read again (for example after restoring a backup).
    await removeItem(name);
    return null;
  }

  const decrypted = cipher(aesjs.utils.hex.toBytes(key)).decrypt(
    aesjs.utils.hex.toBytes(encrypted),
  );
  return aesjs.utils.utf8.fromBytes(decrypted);
}

export const largeSecureStore = { getItem, setItem, removeItem };
