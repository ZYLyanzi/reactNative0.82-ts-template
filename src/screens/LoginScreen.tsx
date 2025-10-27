import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
  Modal,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { observer } from 'mobx-react-lite';
import { useUserStore } from '../stores/StoreContext';
import Header from '../components/Header';
import InputItem from '../components/InputItem';
import AuthCode from '../components/AuthCode';
import { validateTel, validateAuthcode, validatePwd } from '../utils/validation';
import storageService from '../services/storageService';
import userService from '../services/userService';
// import { device } from '../utils/device';

const LoginScreen: React.FC = observer(() => {
  const [mobile, setMobile] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [focusIpt, setFocusIpt] = useState('');
  const [isNewUser, setIsNewUser] = useState(false);
  const [agree, setAgree] = useState(false);
  const [isClickAuthCode, setIsClickAuthCode] = useState(false);
  const [needRealMobile, setNeedRealMobile] = useState(false);
  const [realText, setRealText] = useState('');
  const [voicePrompts, setVoicePrompts] = useState('');
  const [voiceMode, setVoiceMode] = useState(false);
  const [showProtocolModal, setShowProtocolModal] = useState(false);
  const [protocolName, setProtocolName] = useState('注册与服务协议');
  const [registerChannel] = useState('login');
  const [inviterId] = useState('');
  const [resource] = useState('');
  const [resouceLink] = useState('');
  // 登录类型状态（匹配Vue版本）
  const [typeCode, setTypeCode] = useState(true);  // 验证码登录
  const [typePass, setTypePass] = useState(false); // 密码登录
  const [isSystem] = useState(false); // 是否显示密码登录选项
  const userStore = useUserStore();

  useEffect(() => {
    const initializeData = async () => {
      try {
        // 从本地存储获取上次登录的手机号
        const savedMobile = await storageService.getItem('mobile');
        if (savedMobile && typeof savedMobile === 'string') {
          setMobile(savedMobile);
        }

        // 获取渠道码
        const channelCode = await storageService.getItem('channelCode');
        if (channelCode) {
          console.log('获取到渠道码:', channelCode);
        }

        // 获取邀请人ID（可能来自URL参数或本地存储）
        const savedInviterId = await storageService.getItem('inviterId');
        if (savedInviterId) {
          console.log('获取到邀请人ID:', savedInviterId);
        }

        // 获取登录提示配置
        await getConfig();

        // 检查是否有会话数据（模拟Vue版本的sessionStorage逻辑）
        const sessionData = await storageService.getItem('registerData');
        if (sessionData && typeof sessionData === 'string') {
          try {
            const dataObj = JSON.parse(sessionData);
            if (dataObj.mobile) setMobile(dataObj.mobile);
            if (dataObj.code) setCode(dataObj.code);
            if (dataObj.agree !== undefined) setAgree(dataObj.agree);
            console.log('恢复会话数据:', dataObj);
          } catch (error) {
            console.error('解析会话数据失败:', error);
          }
        }

      } catch (error) {
        console.error('初始化数据失败:', error);
      }
    };

    initializeData();
  }, []);

  const getConfig = async () => {
    try {
      const res = await userService.getLoginPrompts();
      if (res.code === 0) {
        const data = res.data;
        console.log('获取到登录提示:', data);
        setRealText(data.loginPrompts);
        setNeedRealMobile(true);
        setVoicePrompts(data.voicePrompts);
        setVoiceMode(data.voiceMode);
      }
    } catch (error) {
      console.error('获取配置失败:', error);
    }
  };

  const onBack = () => {
    // 处理返回逻辑
    console.log('返回');
  };

  const onAuthCodeClick = async (): Promise<boolean> => {
    setIsClickAuthCode(true);
    
    if (!validateTel(mobile)) {
      Alert.alert('提示', '请输入正确的手机号码！');
      setFocusIpt('mobile');
      return false;
    }

    try {
      const checkResult = await userStore.checkMobileExist(mobile);
      // 根据 Vue 版本的逻辑：
      // res.code === 0 时，isNewUser = true（新用户）
      // res.code !== 0 时，isNewUser = false（老用户）
      // checkResult 为 true 表示 res.code === 0
      setIsNewUser(checkResult);
      
      // 这里应该调用发送验证码的API
      const userType = checkResult ? '新用户' : '老用户';
      Alert.alert('验证码已发送', `验证码已发送到 ${mobile}（${userType}）`, [
        {
          text: '确定',
          onPress: () => {
            // 可以在这里添加倒计时逻辑
            console.log(`验证码发送成功，用户类型: ${userType}`);
          }
        }
      ]);
      
      return true;
    } catch (error: any) {
      console.error('检查手机号失败:', error);
      
      let errorMessage = '检查手机号失败，请稍后重试';
      
      if (error.message) {
        if (error.message.includes('手机号')) {
          errorMessage = '手机号格式不正确或不存在';
        } else if (error.message.includes('频繁')) {
          errorMessage = '操作过于频繁，请稍后再试';
        } else if (error.message.includes('网络')) {
          errorMessage = '网络连接失败，请检查网络设置';
        }
      }
      
      Alert.alert('错误', errorMessage, [
        {
          text: '重试',
          onPress: () => {
            onAuthCodeClick();
          }
        },
        {
          text: '取消',
          style: 'cancel'
        }
      ]);
      
      return false;
    }
  };

  const handleLogin = async () => {
    if (!validateTel(mobile)) {
      Alert.alert('提示', '请输入正确的手机号码！');
      setFocusIpt('mobile');
      return;
    }

    if (typeCode) {
      // 验证码登录
      if (!isClickAuthCode) {
        Alert.alert('提示', '请先获取验证码！');
        return;
      }

      if (!validateAuthcode(code)) {
        Alert.alert('提示', '请输入正确的验证码！');
        setFocusIpt('authcode');
        return;
      }

      if (isNewUser && !agree) {
        Alert.alert('提示', '请勾选阅读并同意协议');
        return;
      }
    } else if (typePass) {
      // 密码登录
      if (!validatePwd(password)) {
        Alert.alert('提示', '请输入正确的密码！');
        setFocusIpt('pwd');
        return;
      }
    }

    try {
      if (typeCode) {
        await userStore.registerAndLogin(mobile, code, inviterId, registerChannel);
      } else if (typePass) {
        await userStore.passwordLogin(mobile, password);
      }
      
      if (userStore.error) {
        // 根据错误类型显示不同的提示
        const errorMessage = userStore.error;
        let title = '登录失败';
        
        if (errorMessage.includes('验证码')) {
          title = '验证码错误';
        } else if (errorMessage.includes('手机号')) {
          title = '手机号错误';
        } else if (errorMessage.includes('网络')) {
          title = '网络错误';
        }
        
        Alert.alert(title, errorMessage, [
          {
            text: '确定',
            onPress: () => {
              // 清除错误状态
              userStore.setError(null);
            }
          }
        ]);
      } else {
        // 登录成功处理
        if (userStore.user && userStore.token) {
          // 存储用户数据到本地（匹配Vue版本的localStorage逻辑）
           await Promise.all([
             storageService.setItem('mobile', mobile),
             storageService.setItem('userId', userStore.user.userId || userStore.user.id),
             storageService.setAuthToken(userStore.token),
             storageService.setItem('realname', userStore.user.realname || ''),
             storageService.setItem('bindBank', userStore.user.bindBank || ''),
             storageService.setItem('showOverduePopup', 'true'),
           ]);

          // 保存会话数据
          const sessionData = {
            mobile,
            code,
            agree,
            timestamp: Date.now()
          };
          await storageService.setItem('registerData', JSON.stringify(sessionData));

          const token = userStore.token;
          const userId = userStore.user.userId || userStore.user.id;
          
          // 显示欢迎提示（模拟Vue版本的welcomeBackHint）
          if (!isNewUser) {
            Alert.alert('欢迎回来', '您已注册，欢迎回来！', [
              {
                text: '确定',
                onPress: () => {
                  redirect(token || undefined, userId);
                }
              }
            ]);
          } else {
            Alert.alert('注册成功', '欢迎加入我们！', [
              {
                text: '确定',
                onPress: () => {
                  redirect(token || undefined, userId);
                }
              }
            ]);
          }
        }
      }
    } catch (error: any) {
      console.error('登录失败:', error);
      
      // 处理网络错误或其他异常
      let errorMessage = '登录过程中发生错误，请稍后重试';
      
      if (error.message) {
        if (error.message.includes('timeout')) {
          errorMessage = '请求超时，请检查网络连接';
        } else if (error.message.includes('Network')) {
          errorMessage = '网络连接失败，请检查网络设置';
        } else {
          errorMessage = error.message;
        }
      }
      
      Alert.alert('错误', errorMessage, [
        {
          text: '重试',
          onPress: () => {
            // 可以重新尝试登录
            handleLogin();
          }
        },
        {
          text: '取消',
          style: 'cancel'
        }
      ]);
    }
  };

  const redirect = (_token?: string, _userId?: string) => {
    // 根据不同情况进行重定向
    // 由于这是React Native应用，我们使用Alert来模拟不同的跳转场景
    
    // 模拟获取URL参数（在实际应用中可能来自深链接或导航参数）
    const queryParams = {
      isSplitCash: false, // 可以从深链接或导航参数获取
      canGoBack: false,
      freeze: false,
      redirectUrl: null as string | null,
    };
    
    if (queryParams.isSplitCash) {
      // 跳转到分账页面
      Alert.alert('重定向', '跳转到分账页面');
      console.log('重定向到分账页面');
    } else if (queryParams.canGoBack) {
      // 返回首页
      Alert.alert('重定向', '返回首页');
      console.log('重定向到首页');
    } else if (resource === 'storeH5') {
      // 跳转到外部H5页面
      if (resouceLink) {
        const decodedUrl = decodeURIComponent(resouceLink);
        Alert.alert('重定向', `跳转到外部页面: ${decodedUrl}`);
        console.log('重定向到外部H5页面:', decodedUrl);
        // 在实际应用中，可以使用Linking.openURL(decodedUrl)
      }
    } else if (queryParams.freeze) {
      // 跳转到冻结页面
      Alert.alert('重定向', '跳转到冻结页面');
      console.log('重定向到冻结页面');
    } else if (queryParams.redirectUrl) {
      // 跳转到指定URL
      const redirectUrl = decodeURIComponent(queryParams.redirectUrl);
      Alert.alert('重定向', `跳转到指定页面: ${redirectUrl}`);
      console.log('重定向到指定页面:', redirectUrl);
    } else {
      // 默认行为：显示登录成功信息
      Alert.alert('登录成功', '欢迎回来！', [
        {
          text: '确定',
          onPress: () => {
            console.log('登录成功，用户确认');
          }
        }
      ]);
    }
  };

  const handleLogout = async () => {
    try {
      await userStore.logout();
    } catch {
      Alert.alert('错误', '退出登录失败');
    }
  };

  const toggleAgree = () => {
    setAgree(!agree);
  };

  const changeMobile = () => {
    Alert.alert('提示', '如需帮助，请联系客服');
  };

  const goProtocol = (name: string) => {
    setProtocolName(name);
    setShowProtocolModal(true);
  };

  const closeProtocolModal = () => {
    setShowProtocolModal(false);
  };

  // 切换到验证码登录（匹配Vue版本的clearPassword函数）
  const clearPassword = () => {
    setTypeCode(true);
    setTypePass(false);
    setPassword('');
  };

  // 切换到密码登录（匹配Vue版本的clearCode函数）
  const clearCode = () => {
    setTypePass(true);
    setTypeCode(false);
    setCode('');
  };

  if (userStore.isAuthenticated) {
    return (
      <SafeAreaView style={styles.container}>
        <Header title="用户中心" showBackButton={false} />
        <View style={styles.loggedInContainer}>
          <Text style={styles.welcomeTitle}>欢迎回来!</Text>
          <Text style={styles.userInfo}>手机号: {userStore.user?.mobile || mobile}</Text>
          <Text style={styles.userInfo}>用户ID: {userStore.user?.userId}</Text>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.buttonText}>退出登录</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header title="登录" onBack={onBack} />
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.main}>
          {/* Logo区域 */}
          <View style={styles.logoContainer}>
            <Image style={styles.logoPlaceholder} source={require('../assets/account/login_icon.png')}/>
            <Image style={styles.logoText} source={require('../assets/account/login_iconText.png')}/>
          </View>

          {/* 登录类型 */}
          <View style={styles.typeContainer}>
            <TouchableOpacity onPress={clearPassword}>
              <Text style={[styles.typeText, typeCode && styles.typeHigh]}>
                验证码登录/注册
              </Text>
            </TouchableOpacity>
            {isSystem && (
              <View style={styles.typeSeparator}>
                <Text style={styles.typeSeparatorText}> | </Text>
                <TouchableOpacity onPress={clearCode}>
                  <Text style={[styles.typeText, typePass && styles.typeHigh]}>
                    账号密码登录
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* 手机号输入 */}
          <InputItem
            type="tel"
            placeholder={needRealMobile ? realText : "请输入手机号"}
            name="mobile"
            icon={require('../assets/account/login_mobile.png')}
            maxLength={11}
            clear
            trim
            defaultValue={mobile}
            focusIpt={focusIpt}
            onChange={setMobile}
            editable={!userStore.isLoading}
          />

          {/* 密码输入 */}
          {typePass && (
            <InputItem
              type="password"
              placeholder="8~16位密码，包括大小写字母和数字"
              name="pwd"
              icon={require('../assets/account/login_password.png')}
              maxLength={16}
              clear
              defaultValue={password}
              focusIpt={focusIpt}
              onChange={setPassword}
              editable={!userStore.isLoading}
            />
          )}

          {/* 验证码输入 */}
          {typeCode && (
            <InputItem
              type="number"
              placeholder="请输入验证码"
              name="authcode"
              icon={require('../assets/account/login_authCode.png')}
              maxLength={6}
              defaultValue={code}
              focusIpt={focusIpt}
              onChange={setCode}
              editable={!userStore.isLoading}
            >
              <AuthCode
                mobile={mobile}
                authCodeType={isNewUser ? 10 : 50}
                onAuthCodeClick={onAuthCodeClick}
                disabled={userStore.isLoading}
              />
            </InputItem>
          )}

          {/* 新用户协议 */}
          {isNewUser && (
            <View style={styles.agreeContainer}>
              <TouchableOpacity 
                style={[styles.checkbox, agree && styles.checkboxFilled]} 
                onPress={toggleAgree}
              >
                <Text style={styles.checkboxText}>{agree ? '✓' : ''}</Text>
              </TouchableOpacity>
              <Text style={styles.agreeText}>
                我已仔细阅读并同意
                <Text style={styles.linkText} onPress={() => goProtocol('注册与服务协议')}>
                  《注册与服务协议》
                </Text>
                <Text style={styles.linkText} onPress={() => goProtocol('隐私政策')}>
                  、《隐私政策》
                </Text>
              </Text>
            </View>
          )}

          {/* 登录按钮 */}
          <TouchableOpacity
            style={[
              styles.loginButton,
              ((typeCode && code && code.length === 6) || (typePass && password && password.length >= 6)) && !userStore.isLoading && styles.loginButtonEnabled,
            ]}
            onPress={handleLogin}
            disabled={
              userStore.isLoading || 
              (typeCode && (!code || code.length !== 6)) ||
              (typePass && (!password || password.length < 6))
            }
          >
            {userStore.isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>登录</Text>
            )}
          </TouchableOpacity>

          {/* 手机号更换 */}
          <TouchableOpacity style={styles.changeMobileButton} onPress={changeMobile}>
            <Text style={styles.changeMobileText}>原注册手机号已停用</Text>
          </TouchableOpacity>

          {/* 错误信息 */}
          {userStore.error && (
            <Text style={styles.errorText}>{userStore.error}</Text>
          )}

          {/* 底部版权信息 */}
          <View style={styles.bottomContainer}>
            {voiceMode && (
              <Text style={styles.nightTimeTip}>{voicePrompts}</Text>
            )}
            <Text style={styles.copyRight}>让信用带来高价值生活</Text>
          </View>
        </View>
      </ScrollView>

      {/* 协议弹窗 */}
      <Modal
        visible={showProtocolModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={closeProtocolModal}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{protocolName}</Text>
            <TouchableOpacity onPress={closeProtocolModal} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.modalContent}>
            <Text style={styles.protocolText}>
              {protocolName === '注册与服务协议' 
                ? '这里是注册与服务协议的内容...' 
                : '这里是隐私政策的内容...'}
            </Text>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>

  );
});

const styles = StyleSheet.create({
  bgContainer:{
    backgroundColor: '#FFF',
  },
  container: {
    flex: 1,
    backgroundColor: '#FFF',
    position: 'relative',
    minHeight: '100%',
  },
  scrollView: {
    flex: 1,
  },
  main: {
    paddingTop: 50,
    backgroundColor: '#fff',
    marginBottom: 32,
    paddingBottom: 40,
  },
  logoContainer: {
    alignItems: 'center',
    flexDirection: 'column',
    marginBottom: 24,
  },
  logoPlaceholder: {
    width: 50,
    height: 50,
  },
  logoText: {
    paddingTop: 10,
    width: 50,
    height: 28,
    resizeMode: 'contain',
  },
  typeContainer: {
    marginTop: 24,
    marginBottom: 0,
    marginLeft: 32,
    marginRight: 0,
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeText: {
    fontSize: 18,
    color: '#3f3f3f',
    fontWeight: '700',
    paddingTop: 10,
    paddingBottom: 10,
    paddingLeft: 0,
    paddingRight: 10,
  },
  typeHigh: {
    color: '#057EFD',
  },
  typeSeparator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeSeparatorText: {
    fontSize: 18,
    color: '#3f3f3f',
    fontWeight: '700',
  },
  agreeContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    margin: 0,
    marginLeft: 32,
    marginRight: 32,
    marginBottom: 16,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 1,
    borderColor: '#bcbcbc',
    borderRadius: 10,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  checkboxFilled: {
    borderColor: 'transparent',
    backgroundColor: '#057EFD',
  },
  checkboxText: {
    fontSize: 20,
    color: '#057EFD',
    fontWeight: 'normal',
  },
  agreeText: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  linkText: {
    color: '#057EFD',
  },
  loginButton: {
    height: 48,
    backgroundColor: '#057EFD',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 32,
    marginRight: 32,
    marginTop: 20,
    marginBottom: 0,
    opacity: 0.5,
  },
  loginButtonEnabled: {
    opacity: 1,
  },
  loginButtonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'normal',
    lineHeight: 48,
  },
  changeMobileButton: {
    marginTop: 16,
    marginLeft: 32,
    alignItems: 'flex-start',
  },
  changeMobileText: {
    color: '#909399',
    fontSize: 12,
  },
  errorText: {
    color: '#FF3B30',
    textAlign: 'center',
    marginTop: 10,
    fontSize: 14,
  },
  bottomContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    width: '100%',
    marginTop: 30,
    paddingBottom: 20,
  },
  copyRight: {
    width: '100%',
    textAlign: 'center',
    fontSize: 10,
    color: '#bcbcbc',
  },
  // 已登录状态样式
  loggedInContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
    color: '#333',
  },
  userInfo: {
    fontSize: 16,
    marginBottom: 10,
    color: '#333',
  },
  logoutButton: {
    backgroundColor: '#FF3B30',
    borderRadius: 8,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 20,
  },
  nightTimeTip: {
    textAlign: 'center',
    fontSize: 12,
    color: '#909399',
    marginBottom: 8,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    padding: 8,
  },
  closeButtonText: {
    fontSize: 18,
    color: '#666',
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  protocolText: {
    fontSize: 14,
    lineHeight: 22,
    color: '#333',
  },
});

export default LoginScreen;