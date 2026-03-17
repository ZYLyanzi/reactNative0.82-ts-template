import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { observer } from 'mobx-react-lite';
import { useUserStore } from '../stores/StoreContext';
import Header from '../components/Header';
import InputItem from '../components/InputItem';
import AuthCode from '../components/AuthCode';
import { validateTel, validateAuthcode } from '../utils/validation';

const LoginScreen: React.FC = observer(() => {
  const [mobile, setMobile] = useState('');
  const [code, setCode] = useState('');
  const [focusIpt, setFocusIpt] = useState('');
  const [isClickAuthCode, setIsClickAuthCode] = useState(false);
  const userStore = useUserStore();

  const onBack = () => {
    console.log('Back');
  };

  const onAuthCodeClick = async (): Promise<boolean> => {
    setIsClickAuthCode(true);

    if (!validateTel(mobile)) {
      Alert.alert('Hint', 'Please enter a valid mobile number');
      setFocusIpt('mobile');
      return false;
    }

    // TODO: Call send auth code API here
    Alert.alert('Auth Code Sent', `Code sent to ${mobile}`);
    return true;
  };

  const handleLogin = async () => {
    if (!validateTel(mobile)) {
      Alert.alert('Hint', 'Please enter a valid mobile number');
      setFocusIpt('mobile');
      return;
    }

    if (!isClickAuthCode) {
      Alert.alert('Hint', 'Please get the auth code first');
      return;
    }

    if (!validateAuthcode(code)) {
      Alert.alert('Hint', 'Please enter a valid auth code');
      setFocusIpt('authcode');
      return;
    }

    try {
      await userStore.login(mobile, code);

      if (userStore.error) {
        Alert.alert('Login Failed', userStore.error, [
          { text: 'OK', onPress: () => userStore.setError(null) }
        ]);
      } else if (userStore.isAuthenticated) {
        Alert.alert('Success', 'Login successful!');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Login failed, please try again');
    }
  };

  const handleLogout = async () => {
    try {
      await userStore.logout();
    } catch {
      Alert.alert('Error', 'Logout failed');
    }
  };

  if (userStore.isAuthenticated) {
    return (
      <SafeAreaView style={styles.container}>
        <Header title="Profile" showBackButton={false} />
        <View style={styles.loggedInContainer}>
          <Text style={styles.welcomeTitle}>Welcome!</Text>
          <Text style={styles.userInfo}>Mobile: {userStore.user?.mobile || mobile}</Text>
          <Text style={styles.userInfo}>User ID: {userStore.user?.userId}</Text>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.buttonText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header title="Login" onBack={onBack} />
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.main}>
          {/* Logo */}
          <View style={styles.logoContainer}>
            <Image style={styles.logoPlaceholder} source={require('../assets/account/login_icon.png')} />
            <Image style={styles.logoText} source={require('../assets/account/login_iconText.png')} />
          </View>

          {/* Title */}
          <View style={styles.typeContainer}>
            <Text style={[styles.typeText, styles.typeHigh]}>
              Login / Register
            </Text>
          </View>

          {/* Mobile Input */}
          <InputItem
            type="tel"
            placeholder="Enter mobile number"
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

          {/* Auth Code Input */}
          <InputItem
            type="number"
            placeholder="Enter auth code"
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
              onAuthCodeClick={onAuthCodeClick}
              disabled={userStore.isLoading}
            />
          </InputItem>

          {/* Login Button */}
          <TouchableOpacity
            style={[
              styles.loginButton,
              code && code.length === 6 && !userStore.isLoading && styles.loginButtonEnabled,
            ]}
            onPress={handleLogin}
            disabled={userStore.isLoading || !code || code.length !== 6}
          >
            {userStore.isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Login</Text>
            )}
          </TouchableOpacity>

          {/* Error */}
          {userStore.error && (
            <Text style={styles.errorText}>{userStore.error}</Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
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
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeText: {
    fontSize: 18,
    color: '#3f3f3f',
    fontWeight: '700',
    paddingVertical: 10,
  },
  typeHigh: {
    color: '#057EFD',
  },
  loginButton: {
    height: 48,
    backgroundColor: '#057EFD',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 32,
    marginTop: 20,
    opacity: 0.5,
  },
  loginButtonEnabled: {
    opacity: 1,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    lineHeight: 48,
  },
  errorText: {
    color: '#FF3B30',
    textAlign: 'center',
    marginTop: 10,
    fontSize: 14,
  },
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
});

export default LoginScreen;
