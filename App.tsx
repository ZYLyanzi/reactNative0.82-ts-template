/**
 * FbdProject - React Native App with TypeScript, MobX, Axios, AsyncStorage
 * 
 * 技术栈:
 * - TypeScript: 强类型支持
 * - MobX: 状态管理
 * - Axios: HTTP客户端
 * - AsyncStorage: 本地存储
 * - Babel: 装饰器和高级语法支持
 * - 环境配置: 开发/生产环境区分
 *
 * @format
 */

import React from 'react';
import {
  StatusBar,
  StyleSheet,
  View,
  useColorScheme,
} from 'react-native';
import {
  SafeAreaProvider,
} from 'react-native-safe-area-context';
import { observer } from 'mobx-react-lite';

// 导入Store Provider
import { StoreProvider, useAppStore } from './src/stores/StoreContext';

// 导入组件
import LoginScreen from './src/screens/LoginScreen';

// 主应用组件
const AppContent: React.FC = observer(() => {
  const appStore = useAppStore();
  const systemColorScheme = useColorScheme();

  // 根据MobX状态或系统主题确定状态栏样式
  const isDarkMode = appStore.theme === 'dark' || 
    (appStore.theme === 'light' ? false : systemColorScheme === 'dark');

  return (
    <View style={[styles.container]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      
      {/* 内容区域 */}
      <View style={styles.content}>
        <LoginScreen />
      </View>
    </View>
  );
});

// 根组件
function App(): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <AppContent />
      </StoreProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  darkHeader: {
    backgroundColor: '#2a2a2a',
    borderBottomColor: '#404040',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 5,
  },
  darkText: {
    color: '#fff',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tab: {
    flex: 1,
    paddingVertical: 15,
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
  },
  activeTab: {
    backgroundColor: '#007AFF',
  },
  tabText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#fff',
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
});

export default App;
