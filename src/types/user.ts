// 用户相关类型定义
export interface User {
  id: string;
  userId: string;
  username: string;
  email: string;
  mobile: string;
  avatar?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface MobileLoginRequest {
  mobile: string;
  code: string;
}

export interface LoginResponse {
  user: User;
  userId: string;
  mobile: string;
  token: string;
  refreshToken: string;
}

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  avatar?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  mobile?: string;
}