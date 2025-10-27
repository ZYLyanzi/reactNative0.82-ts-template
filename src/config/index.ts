// import Config from 'react-native-config';
import process from 'process';

export interface AppConfig {
  API_BASE_URL: string;
  API_TIMEOUT: number;
  DEBUG_MODE: boolean;
  LOG_LEVEL: string;
  APP_ENV: string;
}

class ConfigManager {
  private config: AppConfig;

  constructor() {
    // 从环境变量读取配置，如果没有则使用默认值
    this.config = {
      API_BASE_URL: process.env.API_BASE_URL || 'https://uatfbd.fujfu.com',
      API_TIMEOUT: parseInt(process.env.API_TIMEOUT || '10000', 10),
      DEBUG_MODE: process.env.DEBUG_MODE === 'true' || true,
      LOG_LEVEL: process.env.LOG_LEVEL || 'debug',
      APP_ENV: process.env.APP_ENV || 'development',
    };

    if (this.isDebugMode()) {
      console.log('Config loaded:', this.config);
    }
  }

  get(): AppConfig {
    return this.config;
  }

  isDevelopment(): boolean {
    return this.config.APP_ENV === 'development';
  }

  isProduction(): boolean {
    return this.config.APP_ENV === 'production';
  }

  getApiBaseUrl(): string {
    return this.config.API_BASE_URL;
  }

  getApiTimeout(): number {
    return this.config.API_TIMEOUT;
  }

  isDebugMode(): boolean {
    return this.config.DEBUG_MODE;
  }
}

export const configManager = new ConfigManager();
export default configManager;