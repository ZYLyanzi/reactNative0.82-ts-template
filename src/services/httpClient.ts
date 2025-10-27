import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import configManager from '../config';

export interface ApiResponse<T = any> {
  data: T;
  message: string;
  code: number;
  success: boolean;
}

class HttpClient {
  private instance: AxiosInstance;

  constructor() {
    this.instance = axios.create({
      baseURL: configManager.getApiBaseUrl(),
      timeout: configManager.getApiTimeout(),
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // 请求拦截器
    this.instance.interceptors.request.use(
      async (config) => {
        // 可以在这里添加认证token
        const token = await this.getAuthToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }

        if (configManager.isDebugMode()) {
          console.log('API Request:', config);
        }

        return config;
      },
      (error) => {
        if (configManager.isDebugMode()) {
          console.error('Request Error:', error);
        }
        return Promise.reject(error);
      }
    );

    // 响应拦截器
    this.instance.interceptors.response.use(
      (response: AxiosResponse<ApiResponse>) => {
        if (configManager.isDebugMode()) {
          console.log('API Response:', response);
        }

        return response;
      },
      (error) => {
        if (configManager.isDebugMode()) {
          console.error('Response Error:', error);
        }

        // 处理常见错误
        if (error.response?.status === 401) {
          // 处理未授权错误
          this.handleUnauthorized();
        }

        return Promise.reject(error);
      }
    );
  }

  private async getAuthToken(): Promise<string | null> {
    try {
      const { storageService } = await import('./storageService');
      return await storageService.getAuthToken();
    } catch (error) {
      console.error('Failed to get auth token:', error);
      return null;
    }
  }

  private handleUnauthorized() {
    // 处理未授权，比如清除token，跳转到登录页
    console.log('Unauthorized access, redirecting to login...');
  }

  async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.instance.get<ApiResponse<T>>(url, config);
    return response.data;
  }

  async post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.instance.post<ApiResponse<T>>(url, data, config);
    return response.data;
  }

  async put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.instance.put<ApiResponse<T>>(url, data, config);
    return response.data;
  }

  async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.instance.delete<ApiResponse<T>>(url, config);
    return response.data;
  }
}

export const httpClient = new HttpClient();
export default httpClient;