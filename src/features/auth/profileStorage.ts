import {createMMKV} from 'react-native-mmkv';

export type ProfileOverride = {
  firstName: string;
  lastName: string;
};

const storage = createMMKV({id: '@ceylon_spice/profile'});

function isProfileOverride(value: unknown): value is ProfileOverride {
  return (
    typeof value === 'object' &&
    value !== null &&
    'firstName' in value &&
    typeof value.firstName === 'string' &&
    'lastName' in value &&
    typeof value.lastName === 'string'
  );
}

function storageKey(userId: number): string {
  return `@ceylon_spice/profile_override_${userId}`;
}

export function loadProfileOverride(userId: number): ProfileOverride | null {
  try {
    const serialized = storage.getString(storageKey(userId));
    if (!serialized) {
      return null;
    }
    const parsed: unknown = JSON.parse(serialized);
    if (!isProfileOverride(parsed)) {
      throw new Error('Stored profile override has an invalid shape');
    }
    return parsed;
  } catch (error) {
    console.error('Failed to load profile override:', error);
    return null;
  }
}

export function saveProfileOverride(userId: number, profile: ProfileOverride): void {
  storage.set(storageKey(userId), JSON.stringify(profile));
}
