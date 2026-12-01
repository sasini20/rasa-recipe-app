import * as Keychain from 'react-native-keychain';

// Tokens live ONLY in the OS secure store (Android Keystore / iOS Keychain).
// Never in Redux, AsyncStorage or MMKV.
const SERVICE = 'rasa.auth';

export async function saveToken(token: string): Promise<void> {
  await Keychain.setGenericPassword('accessToken', token, {service: SERVICE});
}

export async function getToken(): Promise<string | null> {
  const credentials = await Keychain.getGenericPassword({service: SERVICE});
  return credentials ? credentials.password : null;
}

export async function clearToken(): Promise<void> {
  await Keychain.resetGenericPassword({service: SERVICE});
}