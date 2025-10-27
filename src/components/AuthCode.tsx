import React, { useState, useEffect, useRef } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  Alert,
} from 'react-native';

interface AuthCodeProps {
  mobile: string;
  authCodeType?: number;
  timeout?: number;
  onAuthCodeClick?: () => Promise<boolean>;
  onSuccess?: () => void;
  _onShowImgCode?: () => void;
  beforeStatus?: string;
  disabled?: boolean;
}

const AuthCode: React.FC<AuthCodeProps> = ({
  mobile,
  authCodeType = 10,
  timeout = 60,
  onAuthCodeClick,
  onSuccess,
  _onShowImgCode,
  beforeStatus = '获取验证码',
  disabled = false,
}) => {
  const [countStatus, setCountStatus] = useState(false);
  const [countDownTime, setCountDownTime] = useState(timeout);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  const countDown = () => {
    setCountStatus(true);
    setCountDownTime(timeout);

    timerRef.current = setInterval(() => {
      setCountDownTime((prevTime) => {
        if (prevTime <= 1) {
          setCountStatus(false);
          if (timerRef.current) {
            clearInterval(timerRef.current);
          }
          return timeout;
        }
        return prevTime - 1;
      });
    }, 1000);
  };

  const getAuthCode = async () => {
    if (countStatus || disabled) {
      return;
    }

    try {
      // 调用父组件的验证函数
      const canSend = onAuthCodeClick ? await onAuthCodeClick() : true;
      
      if (!canSend) {
        return;
      }

      // 这里应该调用实际的API发送验证码
      // 模拟API调用
      const success = await sendAuthCodeAPI(mobile, authCodeType);
      
      if (success) {
        countDown();
        onSuccess?.();
        Alert.alert('提示', '验证码已发送');
      } else {
        Alert.alert('错误', '验证码发送失败，请重试');
      }
    } catch (error) {
      console.error('发送验证码失败:', error);
      Alert.alert('错误', '验证码发送失败，请重试');
    }
  };

  // 模拟发送验证码API
  const sendAuthCodeAPI = async (_mobile: string, _authCodeType: number): Promise<boolean> => {
    // 这里应该替换为实际的API调用
    return new Promise((resolve) => {
      setTimeout(() => {
        // 模拟成功
        resolve(true);
      }, 1000);
    });
  };

  return (
    <TouchableOpacity
      style={[
        styles.button,
        (countStatus || disabled) && styles.buttonDisabled,
      ]}
      onPress={getAuthCode}
      disabled={countStatus || disabled}
    >
      <Text style={[
        styles.buttonText,
        (countStatus || disabled) && styles.buttonTextDisabled,
      ]}>
        {countStatus ? `${countDownTime}s后获取` : beforeStatus}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    backgroundColor: 'transparent',
    paddingHorizontal: 0,
    paddingVertical: 0,
    borderRadius: 0,
    minWidth: 80,
    alignItems: 'center',
    justifyContent: 'center',
    height: 60,
  },
  buttonDisabled: {
    backgroundColor: 'transparent',
  },
  buttonText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: 'normal',
  },
  buttonTextDisabled: {
    color: '#ccc',
  },
});

export default AuthCode;