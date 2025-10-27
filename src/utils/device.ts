import { Dimensions, Platform, PixelRatio } from 'react-native';

// 设备相关工具函数
export const device = {
  // 获取屏幕尺寸
  getScreenDimensions: () => {
    const { width, height } = Dimensions.get('screen');
    return { width, height };
  },

  // 获取窗口尺寸
  getWindowDimensions: () => {
    const { width, height } = Dimensions.get('window');
    return { width, height };
  },

  // 判断是否为iOS
  isIOS: () => Platform.OS === 'ios',

  // 判断是否为Android
  isAndroid: () => Platform.OS === 'android',

  // 获取平台版本
  getPlatformVersion: () => Platform.Version,

  // 获取像素密度
  getPixelRatio: () => PixelRatio.get(),

  // 判断是否为平板
  isTablet: () => {
    const { width, height } = Dimensions.get('screen');
    const pixelDensity = PixelRatio.get();
    
    // 基于屏幕尺寸和像素密度判断
    if (Platform.OS === 'ios') {
      return (width >= 768 && height >= 1024) || (width >= 1024 && height >= 768);
    } else {
      const adjustedWidth = width * pixelDensity;
      const adjustedHeight = height * pixelDensity;
      return (adjustedWidth >= 960 && adjustedHeight >= 720) || 
             (adjustedWidth >= 720 && adjustedHeight >= 960);
    }
  },

  // 获取状态栏高度（需要配合react-native-status-bar-height使用）
  getStatusBarHeight: () => {
    if (Platform.OS === 'ios') {
      return 44; // iOS默认状态栏高度
    } else {
      return 24; // Android默认状态栏高度
    }
  },
};