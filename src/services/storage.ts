import { Preferences } from '@capacitor/preferences';

interface StorageValue {
  [key: string]: unknown;
}

class StorageService {
  private static instance: StorageService;

  private constructor() {}

  static getInstance(): StorageService {
    if (!StorageService.instance) {
      StorageService.instance = new StorageService();
    }
    return StorageService.instance;
  }

  async setItem<T extends StorageValue[keyof StorageValue]>(key: string, value: T): Promise<void> {
    try {
      const serializedValue = JSON.stringify(value);
      await Preferences.set({
        key,
        value: serializedValue,
      });
    } catch (error) {
      console.error('Error saving data:', error);
      // Fallback to localStorage for web
      if (typeof window !== 'undefined') {
        localStorage.setItem(key, JSON.stringify(value));
      }
    }
  }

  async getItem<T>(key: string): Promise<T | null> {
    try {
      const { value } = await Preferences.get({ key });
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error('Error reading data:', error);
      // Fallback to localStorage for web
      if (typeof window !== 'undefined') {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : null;
      }
      return null;
    }
  }

  async removeItem(key: string): Promise<void> {
    try {
      await Preferences.remove({ key });
    } catch (error) {
      console.error('Error removing data:', error);
      // Fallback to localStorage for web
      if (typeof window !== 'undefined') {
        localStorage.removeItem(key);
      }
    }
  }

  async clear(): Promise<void> {
    try {
      await Preferences.clear();
    } catch (error) {
      console.error('Error clearing data:', error);
      // Fallback to localStorage for web
      if (typeof window !== 'undefined') {
        localStorage.clear();
      }
    }
  }
}

export const storage = StorageService.getInstance(); 