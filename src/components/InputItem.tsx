import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  TextInputProps,
  ImageSourcePropType,
  ViewStyle,
  TextStyle,
  ImageStyle,
} from 'react-native';

interface InputItemProps extends Omit<TextInputProps, 'onChangeText' | 'value' | 'onChange'> {
  label?: string;
  value?: string;
  defaultValue?: string; // 添加defaultValue支持
  onChangeText?: (text: string) => void;
  onChange?: (text: string) => void; // 添加onChange别名支持
  placeholder?: string;
  icon?: ImageSourcePropType;
  clearable?: boolean;
  clear?: boolean; // 添加clear别名支持
  isFast?: boolean;
  isGroup?: boolean;
  isLastChild?: boolean;
  type?: 'text' | 'number' | 'phone' | 'salary' | 'tel' | 'password'; // 添加tel和password类型
  maxLength?: number;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  onFocus?: () => void;
  onBlur?: () => void;
  renderButton?: () => React.ReactNode;
  renderAfterBtn?: () => React.ReactNode;
  style?: ViewStyle;
  inputStyle?: TextStyle;
  labelStyle?: TextStyle;
  // Vue版本的额外属性
  name?: string;
  trim?: boolean;
  emitParent?: boolean;
  isSalaryCode?: RegExp;
  applyId?: boolean;
  focusIpt?: string;
  // 事件回调
  onValueChange?: (value: string) => void;
  onBlurEvent?: (value: string) => void;
  onFocusEvent?: (value: string) => void;
  submitAction?: (data: any) => void;
  // 子组件支持
  children?: React.ReactNode;
}

const InputItem: React.FC<InputItemProps> = ({
  label,
  value,
  defaultValue = '',
  onChangeText,
  onChange,
  placeholder,
  icon,
  clearable,
  clear,
  isFast = false,
  isGroup = false,
  isLastChild = false,
  type = 'text',
  maxLength,
  disabled = false,
  required = false,
  error,
  onFocus,
  onBlur,
  renderButton,
  renderAfterBtn,
  style,
  inputStyle,
  labelStyle,
  // Vue版本的额外属性
  name = '',
  trim = false,
  emitParent = false,
  isSalaryCode,
  applyId = false,
  focusIpt = '',
  // 事件回调
  onValueChange,
  onBlurEvent,
  onFocusEvent,
  submitAction,
  children,
  ...textInputProps
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [internalValue, setInternalValue] = useState(value || defaultValue);
  const inputRef = useRef<TextInput>(null);

  // 处理clearable和clear的兼容性
  const shouldShowClear = clearable !== undefined ? clearable : (clear !== undefined ? clear : true);

  useEffect(() => {
    setInternalValue(value || defaultValue);
  }, [value, defaultValue]);

  // 焦点管理 - 模拟Vue版本的focusIpt功能
  useEffect(() => {
    if (focusIpt === name && inputRef.current) {
      inputRef.current.focus();
    }
  }, [focusIpt, name]);

  // 输入验证和过滤逻辑 - 完全匹配Vue版本
  const validateAndFilterInput = (text: string): string => {
    let filteredText = text;

    // 数字类型处理（包括tel类型）
    if (type === 'number' || type === 'tel') {
      // 只允许数字
      filteredText = text.replace(/[^0-9]/g, '');
      // 应用最大长度限制
      if (maxLength && filteredText.length > maxLength) {
        filteredText = filteredText.substring(0, maxLength);
      }
    }
    
    // 电话类型处理
    if (type === 'phone') {
      // 只允许数字
      filteredText = text.replace(/\D/g, '');
    }

    // trim处理
    if (trim) {
      filteredText = filteredText.replace(/\s/g, '');
    }

    // 薪资代码验证
    if (isSalaryCode) {
      filteredText = filteredText.replace(isSalaryCode, '');
    }

    // 应用最大长度限制（非数字类型）
    if (type !== 'number' && type !== 'tel' && maxLength && filteredText.length > maxLength) {
      filteredText = filteredText.substring(0, maxLength);
    }

    return filteredText;
  };

  const handleChangeText = (text: string) => {
    const filteredText = validateAndFilterInput(text);
    setInternalValue(filteredText);
    
    // 触发所有相关的change事件
    onChangeText?.(filteredText);
    onChange?.(filteredText); // 支持onChange别名
    onValueChange?.(filteredText);
  };

  // 数据追踪功能 - 模拟Vue版本的postTrace
  const postTrace = (actionName: 'focus' | 'blur') => {
    const content = name === 'authCode' || name === 'authcode' ? '*' : internalValue;
    
    let postData: any = {
      page: 'current_page', // 在实际应用中应该从路由获取
      action: actionName,
      event: `input_${name}`,
      time: Date.now(),
    };

    if (applyId) {
      // 从本地存储获取applyId（如果需要）
      const applyIdValue = ''; // localStorage.getItem('applyId') 在React Native中需要使用AsyncStorage
      postData.applyId = applyIdValue;
    }

    if (actionName === 'blur') {
      postData.content = content;
    }

    // 如果有父组件处理
    if (emitParent && submitAction) {
      submitAction(postData);
      return;
    }

    // 在实际应用中，这里应该调用API进行数据追踪
    console.log('Trace data:', postData);
  };

  const handleFocus = () => {
    setIsFocused(true);
    onFocus?.();
    onFocusEvent?.(internalValue);
    
    // 数据追踪
    postTrace('focus');
  };

  const handleBlur = () => {
    setIsFocused(false);
    onBlur?.();
    onBlurEvent?.(internalValue);
    
    // 数据追踪
    postTrace('blur');
  };

  const handleClear = () => {
    setInternalValue('');
    onChangeText?.('');
    onValueChange?.('');
    inputRef.current?.focus();
  };

  // 动态样式计算
  const getContainerStyle = (): ViewStyle[] => {
    const baseStyle: ViewStyle[] = [styles.container];
    
    if (isFast) {
      baseStyle.push(styles.fastContainer);
    }
    
    if (isGroup) {
      baseStyle.push(styles.groupContainer);
      if (!isLastChild) {
        baseStyle.push(styles.groupBorder);
      }
    }
    
    if (isFocused) {
      baseStyle.push(styles.focusedContainer);
    }
    
    if (error) {
      baseStyle.push(styles.errorContainer);
    }
    
    if (disabled) {
      baseStyle.push(styles.disabledContainer);
    }
    
    if (style) {
      baseStyle.push(style);
    }
    
    return baseStyle;
  };

  const getInputStyle = (): TextStyle[] => {
    const baseStyle: TextStyle[] = [styles.input];
    
    if (isFast) {
      baseStyle.push(styles.fastInput);
    }
    
    if (isGroup) {
      baseStyle.push(styles.groupInput);
    }
    
    if (disabled) {
      baseStyle.push(styles.disabledInput);
    }
    
    if (inputStyle) {
      baseStyle.push(inputStyle);
    }
    
    return baseStyle;
  };

  const getIconStyle = (): ImageStyle[] => {
    const baseStyle: ImageStyle[] = [styles.icon];
    
    if (isFast) {
      baseStyle.push(styles.fastIcon);
    }
    
    return baseStyle;
  };

  return (
    <View style={getContainerStyle()}>
      {/* Left Icon */}
      {icon && (
        <View style={styles.iconContainer}>
          <Image source={icon} style={getIconStyle()} />
        </View>
      )}
      
      {/* Input Container */}
      <View style={styles.inputContainer}>
        {/* Text Input */}
        <TextInput
          ref={inputRef}
          style={getInputStyle()}
          value={internalValue}
          onChangeText={handleChangeText}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={placeholder}
          placeholderTextColor="#999"
          editable={!disabled}
          maxLength={maxLength}
          keyboardType={type === 'number' || type === 'phone' || type === 'tel' ? 'numeric' : type === 'password' ? 'default' : 'default'}
          secureTextEntry={type === 'password'}
          {...textInputProps}
        />
        
        {/* Clear Button */}
        {shouldShowClear && internalValue.length > 0 && !disabled && (
          <TouchableOpacity onPress={handleClear} style={styles.clearButton}>
            <Text style={styles.clearIcon}>×</Text>
          </TouchableOpacity>
        )}
        
        {/* Custom Button Slot */}
        {renderButton && (
          <View style={styles.buttonContainer}>
            {renderButton()}
          </View>
        )}
        
        {/* Children (for AuthCode component) */}
        {children && (
          <View style={styles.buttonContainer}>
            {children}
          </View>
        )}
      </View>
      
      {/* After Button Slot */}
      {renderAfterBtn && (
        <View style={styles.afterBtnContainer}>
          {renderAfterBtn()}
        </View>
      )}
      
      {/* Error Message */}
      {error && (
        <Text style={styles.errorText}>{error}</Text>
      )}
      
      {/* Label - 移到底部以匹配Vue版本布局 */}
      {label && (
        <View style={styles.labelContainer}>
          <Text style={[styles.label, labelStyle]}>
            {label}
            {required && <Text style={styles.required}>*</Text>}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 5,
    paddingHorizontal: 0,
    marginTop: 0,
    marginLeft: 32,
    marginRight: 32,
    borderBottomWidth: 1,
    borderBottomColor: '#c7c7c7',
  },
  fastContainer: {
    backgroundColor: '#f4f3f4',
    marginHorizontal: 20,
    marginBottom: 25,
    marginTop: 0,
    paddingVertical: 6,
    paddingHorizontal: 20,
    borderRadius: 30,
    borderBottomWidth: 0,
  },
  groupContainer: {
    backgroundColor: '#f5f5f5',
    marginTop: 0,
  },
  groupBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#c7c7c7',
  },
  focusedContainer: {
    // 可以添加聚焦时的容器样式
  },
  errorContainer: {
    borderBottomColor: '#FF4444',
  },
  disabledContainer: {
    opacity: 0.6,
  },
  labelContainer: {
    marginBottom: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  required: {
    color: '#FF4444',
    marginLeft: 2,
  },
  inputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 0,
  },
  iconContainer: {
    width: 35,
    marginRight: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    width: 20,
    height: 20,
    resizeMode: 'contain',
    // 移除tintColor以保持图标原始颜色
  },
  fastIcon: {
    tintColor: '#c5c5c5',
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    height: 36,
    paddingVertical: 0,
    paddingHorizontal: 0,
    borderWidth: 0,
    minWidth: 0,
  },
  fastInput: {
    backgroundColor: '#f4f3f4',
    borderRadius: 6,
    paddingLeft: 10,
    textAlignVertical: 'center',
  },
  groupInput: {
    backgroundColor: '#f5f5f5',
  },
  disabledInput: {
    color: '#999',
  },
  clearButton: {
    marginRight: 15,
    padding: 4,
  },
  clearIcon: {
    fontSize: 18,
    color: '#999',
    fontWeight: 'normal',
  },
  buttonContainer: {
    marginLeft: 8,
    flexShrink: 0,
  },
  afterBtnContainer: {
    marginTop: 8,
  },
  errorText: {
    fontSize: 12,
    color: '#FF4444',
    marginTop: 4,
  },
});

export default InputItem;