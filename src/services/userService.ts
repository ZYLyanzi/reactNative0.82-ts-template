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
  realname?: string;
  bindBank?: string;
  welcomeBackHint?: number;
  user: {
    id: string;
    userId?: string;
    username: string;
    email: string;
    mobile?: string;
    avatar?: string;
  };
}

export interface RegisterAndLoginRequest {
  mobile: string;
  authCode: string;
  systemType: string;
  phoneType: string;
  inviterId?: string;
  registerChannel?: string;
  gps?: string;
}

export interface PasswordLoginRequest {
  mobile: string;
  password: string;
  systemType: string;
  phoneType: string;
  inviterId?: string;
}

export interface LoginPromptsResponse {
  loginPrompts: string;
  voicePrompts: string;
  voiceMode: boolean;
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
    return httpClient.post<void>('/fbd/app/user/logout');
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

  async checkMobileExist(mobile: string): Promise<ApiResponse<boolean>> {
    return httpClient.get<boolean>(`/fbd/app/user/checkMobileExist/${mobile}`);
  }

  async registerAndLogin(credentials: RegisterAndLoginRequest): Promise<ApiResponse<LoginResponse>> {
    return httpClient.post<LoginResponse>('/fbd/app/user/registerAndLogin', credentials);
  }

  async passwordLogin(credentials: PasswordLoginRequest): Promise<ApiResponse<LoginResponse>> {
    return httpClient.post<LoginResponse>('/fbd/app/user/login', credentials);
  }

  async getLoginPrompts(): Promise<ApiResponse<LoginPromptsResponse>> {
    return httpClient.get<LoginPromptsResponse>('/fbd/app/user/loginPrompts');
  }
}

export const userService = new UserService();
export default userService;