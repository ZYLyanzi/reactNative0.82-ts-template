import httpClient, { ApiResponse } from './httpClient';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface MobileLoginRequest {
  mobile: string;
  code: string;
}

export interface LoginResponse {
  token: string;
  userId: string;
  mobile: string;
  user: {
    id: string;
    userId?: string;
    username: string;
    email: string;
    mobile?: string;
    avatar?: string;
  };
}

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

class UserService {
  async login(credentials: LoginRequest): Promise<ApiResponse<LoginResponse>> {
    return httpClient.post<LoginResponse>('/auth/login', credentials);
  }

  async mobileLogin(credentials: MobileLoginRequest): Promise<ApiResponse<LoginResponse>> {
    return httpClient.post<LoginResponse>('/auth/mobile-login', credentials);
  }

  async logout(): Promise<ApiResponse<void>> {
    return httpClient.post<void>('/auth/logout');
  }

  async getUserProfile(): Promise<ApiResponse<UserProfile>> {
    return httpClient.get<UserProfile>('/user/profile');
  }

  async updateProfile(profile: Partial<UserProfile>): Promise<ApiResponse<UserProfile>> {
    return httpClient.put<UserProfile>('/user/profile', profile);
  }

  async refreshToken(): Promise<ApiResponse<{ token: string }>> {
    return httpClient.post<{ token: string }>('/auth/refresh');
  }
}

export const userService = new UserService();
export default userService;
