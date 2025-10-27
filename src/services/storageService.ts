import AsyncStorage from '@react-native-async-storage/async-storage';
import configManager from '../config';

export interface StorageKeys {
  AUTH_TOKEN: string;
  USER_PROFILE: string;
  APP_SETTINGS: string;
  THEME: string;
  LANGUAGE: string;
  mobile: string;
  userId: string;
  realname: string;
  bindBank: string;
  showOverduePopup: string;
  channelCode: string;
  inviterId: string;
  registerData: string;
  countDownTime: string;
  latitude: string;
  longitude: string;
  applyId: string;
}

const STORAGE_KEYS: StorageKeys = {
  AUTH_TOKEN: '@FbdProject:auth_token',
  USER_PROFILE: '@FbdProject:user_profile',
  APP_SETTINGS: '@FbdProject:app_settings',
  THEME: '@FbdProject:theme',
  LANGUAGE: '@FbdProject:language',
  mobile: '@FbdProject:mobile',
  userId: '@FbdProject:userId',
  realname: '@FbdProject:realname',
  bindBank: '@FbdProject:bindBank',
  showOverduePopup: '@FbdProject:showOverduePopup',
  channelCode: '@FbdProject:channelCode',
  inviterId: '@FbdProject:inviterId',
  registerData: '@FbdProject:registerData',
  countDownTime: '@FbdProject:countDownTime',
  latitude: '@FbdProject:latitude',
  longitude: '@FbdProject:longitude',
  applyId: '@FbdProject:applyId',
};

class StorageService {
  private logOperation(operation: string, key: string, success: boolean) {
    if (configManager.isDebugMode()) {
      console.log(`Storage ${operation} - Key: ${key}, Success: ${success}`);
    }
  }

  async setItem<T>(key: keyof StorageKeys, value: T): Promise<void> {
    try {
      const jsonValue = JSON.stringify(value);
      await AsyncStorage.setItem(STORAGE_KEYS[key], jsonValue);
      this.logOperation('SET', key, true);
    } catch (error) {
      this.logOperation('SET', key, false);
      if (configManager.isDebugMode()) {
        console.error('Storage setItem error:', error);
      }
      throw error;
    }
  }

  async getItem<T>(key: keyof StorageKeys): Promise<T | null> {
    try {
      const jsonValue = await AsyncStorage.getItem(STORAGE_KEYS[key]);
      this.logOperation('GET', key, true);
      return jsonValue != null ? JSON.parse(jsonValue) : null;
    } catch (error) {
      this.logOperation('GET', key, false);
      if (configManager.isDebugMode()) {
        console.error('Storage getItem error:', error);
      }
      return null;
    }
  }

  async removeItem(key: keyof StorageKeys): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS[key]);
      this.logOperation('REMOVE', key, true);
    } catch (error) {
      this.logOperation('REMOVE', key, false);
      if (configManager.isDebugMode()) {
        console.error('Storage removeItem error:', error);
      }
      throw error;
    }
  }

  async clear(): Promise<void> {
    try {
      await AsyncStorage.clear();
      this.logOperation('CLEAR', 'ALL', true);
    } catch (error) {
      this.logOperation('CLEAR', 'ALL', false);
      if (configManager.isDebugMode()) {
        console.error('Storage clear error:', error);
      }
      throw error;
    }
  }

  async multiGet(keys: (keyof StorageKeys)[]): Promise<{ [key: string]: any }> {
    try {
      const storageKeys = keys.map(key => STORAGE_KEYS[key]);
      const values = await AsyncStorage.multiGet(storageKeys);
      
      const result: { [key: string]: any } = {};
      values.forEach(([_storageKey, value], index) => {
        const originalKey = keys[index];
        result[originalKey] = value ? JSON.parse(value) : null;
      });

      this.logOperation('MULTI_GET', keys.join(','), true);
      return result;
    } catch (error) {
      this.logOperation('MULTI_GET', keys.join(','), false);
      if (configManager.isDebugMode()) {
        console.error('Storage multiGet error:', error);
      }
      throw error;
    }
  }

  async multiSet(keyValuePairs: Array<[keyof StorageKeys, any]>): Promise<void> {
    try {
      const storageKeyValuePairs: [string, string][] = keyValuePairs.map(([key, value]) => [
        STORAGE_KEYS[key],
        JSON.stringify(value)
      ]);
      
      await AsyncStorage.multiSet(storageKeyValuePairs);
      this.logOperation('MULTI_SET', keyValuePairs.map(([key]) => key).join(','), true);
    } catch (error) {
      this.logOperation('MULTI_SET', keyValuePairs.map(([key]) => key).join(','), false);
      if (configManager.isDebugMode()) {
        console.error('Storage multiSet error:', error);
      }
      throw error;
    }
  }

  // 便捷方法
  async setAuthToken(token: string): Promise<void> {
    return this.setItem('AUTH_TOKEN', token);
  }

  async getAuthToken(): Promise<string | null> {
    return this.getItem<string>('AUTH_TOKEN');
  }

  async removeAuthToken(): Promise<void> {
    return this.removeItem('AUTH_TOKEN');
  }

  async setUserProfile(profile: any): Promise<void> {
    return this.setItem('USER_PROFILE', profile);
  }

  async getUserProfile(): Promise<any> {
    return this.getItem('USER_PROFILE');
  }

  async setTheme(theme: string): Promise<void> {
    return this.setItem('THEME', theme);
  }

  async getTheme(): Promise<string | null> {
    return this.getItem<string>('THEME');
  }

  async setLanguage(language: string): Promise<void> {
    return this.setItem('LANGUAGE', language);
  }

  async getLanguage(): Promise<string | null> {
    return this.getItem<string>('LANGUAGE');
  }
}

export const storageService = new StorageService();
export default storageService;