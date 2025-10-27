// 通用类型定义
export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

export interface BaseEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

export type Nullable<T> = T | null;

export type ValueOf<T> = T[keyof T];

export interface SelectOption {
  label: string;
  value: string | number;
  disabled?: boolean;
}

export interface NavigationParams {
  [key: string]: any;
}

export type Theme = 'light' | 'dark' | 'auto';