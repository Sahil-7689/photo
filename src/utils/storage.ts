import AsyncStorage from '@react-native-async-storage/async-storage';

export const KEYS = {
  USER_DATA: 'USER_DATA',
  SESSION: 'SESSION',
  FAVORITES: 'FAVORITES',
  PROFILE: 'PROFILE',
} as const;

export type KeyType = typeof KEYS[keyof typeof KEYS];

/**
 * Save data to AsyncStorage. If the data is not a string, it will be JSON stringified.
 */
export async function saveData<T>(key: KeyType, value: T): Promise<void> {
  try {
    const stringValue = typeof value === 'string' ? value : JSON.stringify(value);
    await AsyncStorage.setItem(key, stringValue);
  } catch (error) {
    console.error(`[Storage] Error saving data for key "${key}":`, error);
    throw error;
  }
}

/**
 * Retrieve data from AsyncStorage. Attempts to JSON parse the retrieved string.
 */
export async function getData<T>(key: KeyType): Promise<T | null> {
  try {
    const value = await AsyncStorage.getItem(key);
    if (value === null) {
      return null;
    }
    try {
      return JSON.parse(value) as T;
    } catch {
      return value as unknown as T;
    }
  } catch (error) {
    console.error(`[Storage] Error getting data for key "${key}":`, error);
    throw error;
  }
}

/**
 * Remove data from AsyncStorage.
 */
export async function removeData(key: KeyType): Promise<void> {
  try {
    await AsyncStorage.removeItem(key);
  } catch (error) {
    console.error(`[Storage] Error removing data for key "${key}":`, error);
    throw error;
  }
}
