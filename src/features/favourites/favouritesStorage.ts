import {createMMKV} from 'react-native-mmkv';
import type {Recipe} from '../recipes/types';

const STORAGE_KEY = '@ceylon_spice/favourites';

const storage = createMMKV({
  id: STORAGE_KEY,
});

export function loadFavouritesFromStorage(): Recipe[] {
  try {
    const data = storage.getString(STORAGE_KEY);
    if (!data) {
      return [];
    }
    return JSON.parse(data) as Recipe[];
  } catch (error) {
    console.error('Failed to load favourites from storage:', error);
    return [];
  }
}

export function saveFavouritesToStorage(items: Recipe[]): void {
  try {
    storage.set(STORAGE_KEY, JSON.stringify(items));
  } catch (error) {
    console.error('Failed to save favourites to storage:', error);
  }
}
