import { makeAutoObservable } from 'mobx';
import userService, { LoginRequest, RegisterAndLoginRequest, PasswordLoginRequest } from '../services/userService';
import storageService from '../services/storageService';
import { device } from '../utils/device';

export interface User {
  id: string;
  userId?: string;
  username: string;
  email: string;
  mobile?: string;
  avatar?: string;
  realname?: string;
  bindBank?: string;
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
      // 判断是手机号登录还是用户名密码登录
      const isMobileLogin = /^1[3-9]\d{9}$/.test(usernameOrMobile);
      
      let response;
      if (isMobileLogin) {
        // 手机号验证码登录
        response = await userService.mobileLogin({
          mobile: usernameOrMobile,
          code: passwordOrCode,
        });
      } else {
        // 用户名密码登录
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
        this.setError(response.message || '登录失败');
      }
    } catch (error: any) {
      this.setError(error.message || '网络错误，请稍后重试');
    } finally {
      this.setLoading(false);
    }
  }

  async checkMobileExist(mobile: string): Promise<boolean> {
    try {
      const res = await userService.checkMobileExist(mobile);
      return res.code === 0;
    } catch (error) {
      console.error('检查手机号失败:', error);
      return false;
    }
  }

  async registerAndLogin(mobile: string, authCode: string, inviterId?: string, registerChannel?: string): Promise<void> {
    this.setLoading(true);
    this.setError(null);

    try {
      const credentials: RegisterAndLoginRequest = {
        mobile,
        authCode,
        systemType: device.isAndroid() ? 'android' : device.isIOS() ? 'ios' : 'pc',
        phoneType: 'H5',
        inviterId,
        registerChannel: registerChannel || 'login',
        gps: '', // 可以从本地存储获取GPS信息
      };

      const res = await userService.registerAndLogin(credentials);

      if (res.code === 0) {
        // 存储登录信息
        this.setToken(res.data.token);
        
        // 构建用户对象
        const user: User = {
          id: res.data.userId,
          userId: res.data.userId,
          username: res.data.mobile,
          email: '',
          mobile: res.data.mobile,
          realname: res.data.realname,
          bindBank: res.data.bindBank,
        };
        
        this.setUser(user);

        // 存储到本地存储
        await storageService.setItem('mobile', res.data.mobile);
        await storageService.setItem('userId', res.data.userId);
        await storageService.setItem('realname', res.data.realname || '');
        await storageService.setItem('bindBank', res.data.bindBank || '');
        await storageService.setItem('showOverduePopup', 'true');

      } else {
        this.setError(res.message || '登录失败');
      }
    } catch (error: any) {
      this.setError(error.message || '网络错误，请稍后重试');
    } finally {
      this.setLoading(false);
    }
  }

  async passwordLogin(mobile: string, password: string, inviterId?: string): Promise<void> {
    this.setLoading(true);
    this.setError(null);

    try {
      const credentials: PasswordLoginRequest = {
        mobile,
        password,
        systemType: device.isAndroid() ? 'android' : device.isIOS() ? 'ios' : 'pc',
        phoneType: 'H5',
        inviterId,
      };

      const res = await userService.passwordLogin(credentials);

      if (res.code === 0) {
        // 存储登录信息
        this.setToken(res.data.token);
        
        // 构建用户对象
        const user: User = {
          id: res.data.userId,
          userId: res.data.userId,
          username: res.data.mobile,
          email: '',
          mobile: res.data.mobile,
          realname: res.data.realname,
          bindBank: res.data.bindBank,
        };
        
        this.setUser(user);

        // 存储到本地存储
        await storageService.setItem('mobile', res.data.mobile);
        await storageService.setItem('userId', res.data.userId);
        await storageService.setItem('realname', res.data.realname || '');
        await storageService.setItem('bindBank', res.data.bindBank || '');
        await storageService.setItem('showOverduePopup', 'true');

      } else {
        this.setError(res.message || '登录失败');
      }
    } catch (error: any) {
      this.setError(error.message || '网络错误，请稍后重试');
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