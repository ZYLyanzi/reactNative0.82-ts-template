import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { observer } from 'mobx-react-lite';
import { useAppStore } from '../stores/StoreContext';
import configManager from '../config';
import storageService from '../services/storageService';

const TechStackDemo: React.FC = observer(() => {
  const appStore = useAppStore();
  const [storageTest, setStorageTest] = useState<string>('');

  useEffect(() => {
    testAsyncStorage();
  }, []);

  const testAsyncStorage = async () => {
    try {
      const testKey = 'test_key';
      const testValue = 'AsyncStorage 工作正常!';
      
      await storageService.setItem('APP_SETTINGS', { [testKey]: testValue });
      const result = await storageService.getItem('APP_SETTINGS');
      
      setStorageTest((result as any)?.[testKey] || '测试失败');
    } catch {
      setStorageTest('AsyncStorage 测试失败');
    }
  };

  const toggleTheme = () => {
    appStore.toggleTheme();
    storageService.setTheme(appStore.theme);
  };

  const toggleLanguage = () => {
    const newLang = appStore.language === 'zh-CN' ? 'en-US' : 'zh-CN';
    appStore.setLanguage(newLang);
    storageService.setLanguage(newLang);
  };

  return (
    <ScrollView style={[styles.container, appStore.isDarkTheme && styles.darkContainer]}>
      <Text style={[styles.title, appStore.isDarkTheme && styles.darkText]}>
        技术栈集成展示
      </Text>

      {/* 环境配置展示 */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, appStore.isDarkTheme && styles.darkText]}>
          环境配置 (react-native-config)
        </Text>
        <Text style={[styles.info, appStore.isDarkTheme && styles.darkText]}>
          当前环境: {configManager.get().APP_ENV}
        </Text>
        <Text style={[styles.info, appStore.isDarkTheme && styles.darkText]}>
          API地址: {configManager.getApiBaseUrl()}
        </Text>
        <Text style={[styles.info, appStore.isDarkTheme && styles.darkText]}>
          调试模式: {configManager.isDebugMode() ? '开启' : '关闭'}
        </Text>
      </View>

      {/* MobX状态管理展示 */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, appStore.isDarkTheme && styles.darkText]}>
          MobX 状态管理
        </Text>
        <Text style={[styles.info, appStore.isDarkTheme && styles.darkText]}>
          当前主题: {appStore.theme}
        </Text>
        <Text style={[styles.info, appStore.isDarkTheme && styles.darkText]}>
          当前语言: {appStore.language}
        </Text>
        <Text style={[styles.info, appStore.isDarkTheme && styles.darkText]}>
          加载状态: {appStore.isLoading ? '加载中' : '空闲'}
        </Text>
        
        <TouchableOpacity style={styles.button} onPress={toggleTheme}>
          <Text style={styles.buttonText}>切换主题</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.button} onPress={toggleLanguage}>
          <Text style={styles.buttonText}>切换语言</Text>
        </TouchableOpacity>
      </View>

      {/* AsyncStorage展示 */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, appStore.isDarkTheme && styles.darkText]}>
          AsyncStorage 存储
        </Text>
        <Text style={[styles.info, appStore.isDarkTheme && styles.darkText]}>
          存储测试: {storageTest}
        </Text>
        
        <TouchableOpacity style={styles.button} onPress={testAsyncStorage}>
          <Text style={styles.buttonText}>重新测试存储</Text>
        </TouchableOpacity>
      </View>

      {/* TypeScript展示 */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, appStore.isDarkTheme && styles.darkText]}>
          TypeScript 支持
        </Text>
        <Text style={[styles.info, appStore.isDarkTheme && styles.darkText]}>
          ✅ 强类型检查
        </Text>
        <Text style={[styles.info, appStore.isDarkTheme && styles.darkText]}>
          ✅ 装饰器支持 (MobX)
        </Text>
        <Text style={[styles.info, appStore.isDarkTheme && styles.darkText]}>
          ✅ 接口定义
        </Text>
      </View>

      {/* Babel配置展示 */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, appStore.isDarkTheme && styles.darkText]}>
          Babel 配置
        </Text>
        <Text style={[styles.info, appStore.isDarkTheme && styles.darkText]}>
          ✅ 装饰器转换
        </Text>
        <Text style={[styles.info, appStore.isDarkTheme && styles.darkText]}>
          ✅ 类属性转换
        </Text>
        <Text style={[styles.info, appStore.isDarkTheme && styles.darkText]}>
          ✅ ES6+ 语法支持
        </Text>
      </View>
    </ScrollView>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  darkContainer: {
    backgroundColor: '#1a1a1a',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
    color: '#333',
  },
  darkText: {
    color: '#fff',
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
    color: '#333',
  },
  info: {
    fontSize: 14,
    marginBottom: 5,
    color: '#666',
  },
  button: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 15,
    marginTop: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default TechStackDemo;