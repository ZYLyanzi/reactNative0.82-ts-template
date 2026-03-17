import { makeAutoObservable } from 'mobx';
import userService, { LoginRequest } from '../services/userService';
import storageService from '../services/storageService';

export interface User {
  id: string;
  userId?: string;
  username: string;
  email: string;
  mobile?: string;
  avatar?: string;
}

export class UserStore {
  user: User | null = null;
  isLoading = false;
  error: string | null = null;
  token: string | null = null;

  constructor() {
    makeAutoObservable(this);
    this.initializeFromStorage();
  }

  private async initializeFromStorage() {
    try {
      const [token, userProfile] = await Promise.all([
        storageService.getAuthToken(),
        storageService.getUserProfile(),
      ]);

      if (token && userProfile) {
        this.token = token;
        this.user = userProfile;
      }
    } catch (error) {
      console.error('Failed to initialize user from storage:', error);
    }
  }

  setUser(user: User | null) {
    this.user = user;
    if (user) {
      storageService.setUserProfile(user);
    }
  }

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      storageService.setAuthToken(token);
    } else {
      storageService.removeAuthToken();
    }
  }

  setLoading(loading: boolean) {
    this.isLoading = loading;
  }

  setError(error: string | null) {
    this.error = error;
  }

  async login(usernameOrMobile: string, passwordOrCode: string): Promise<void> {
    this.setLoading(true);
    this.setError(null);

    try {
      const isMobileLogin = /^1[3-9]\d{9}$/.test(usernameOrMobile);

      let response;
      if (isMobileLogin) {
        response = await userService.mobileLogin({
          mobile: usernameOrMobile,
          code: passwordOrCode,
        });
      } else {
        const credentials: LoginRequest = {
          username: usernameOrMobile,
          password: passwordOrCode
        };
        response = await userService.login(credentials);
      }

      if (response.code === 0) {
        this.setToken(response.data.token);
        this.setUser(response.data.user);
      } else {
        this.setError(response.message || 'Login failed');
      }
    } catch (error: any) {
      this.setError(error.message || 'Network error, please try again');
    } finally {
      this.setLoading(false);
    }
  }

  async logout(): Promise<void> {
    try {
      await userService.logout();
    } catch (error) {
      console.error('Logout API call failed:', error);
    } finally {
      this.setUser(null);
      this.setToken(null);
      this.setError(null);
    }
  }

  async refreshToken(): Promise<boolean> {
    try {
      const res = await userService.refreshToken();
      if (res.code === 0) {
        this.setToken(res.data.token);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Token refresh failed:', error);
      return false;
    }
  }

  get isAuthenticated() {
    return this.user !== null && this.token !== null;
  }
}
