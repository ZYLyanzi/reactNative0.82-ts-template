// 验证工具函数
export const isEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const isPhoneNumber = (phone: string): boolean => {
  const phoneRegex = /^1[3-9]\d{9}$/;
  return phoneRegex.test(phone);
};

// 验证手机号（与Vue代码保持一致）
export const validateTel = (mobile: string): boolean => {
  return /^1[2-9]\d{9}$/.test(mobile);
};

// 验证验证码
export const validateAuthcode = (authCode: string): boolean => {
  return /^\d{6}$/.test(authCode);
};

// 验证密码（与Vue代码保持一致）
export const validatePwd = (pwdText: string): boolean => {
  return /^([A-Z]|[a-z]|[0-9]){6,16}$/.test(pwdText);
};

// 去除所有空格
export const trim = (str: string): string => {
  return str.replace(/\s/g, '');
};

export const isPassword = (password: string): boolean => {
  // 至少8位，包含字母和数字
  const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{8,}$/;
  return passwordRegex.test(password);
};

export const isEmpty = (value: any): boolean => {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string') return value.trim().length === 0;
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === 'object') return Object.keys(value).length === 0;
  return false;
};

export const isUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};