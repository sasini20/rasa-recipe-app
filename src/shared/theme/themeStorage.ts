import {createMMKV} from 'react-native-mmkv';

const STORAGE_KEY = '@ceylon_spice/theme';

const storage = createMMKV({
  id: STORAGE_KEY,
});

export function loadThemeFromStorage(): string {
  try {
    const theme = storage.getString(STORAGE_KEY);
    return theme || 'light';
  } catch (error) {
    console.error('Failed to load theme from storage:', error);
    return 'light';
  }
}

export function saveThemeToStorage(theme: string): void {
  try {
    storage.set(STORAGE_KEY, theme);
  } catch (error) {
    console.error('Failed to save theme to storage:', error);
  }
}
