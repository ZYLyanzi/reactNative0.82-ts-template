// 导出所有工具函数
// 暂时简化导出，避免模块解析问题
export const utils = {
  // 验证函数将在这里定义
  validation: {
    isEmail: (email: string): boolean => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailRegex.test(email);
    },
    isPhoneNumber: (phone: string): boolean => {
      const phoneRegex = /^1[3-9]\d{9}$/;
      return phoneRegex.test(phone);
    },
    isPassword: (password: string): boolean => {
      const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{8,}$/;
      return passwordRegex.test(password);
    },
    isEmpty: (value: any): boolean => {
      if (value === null || value === undefined) return true;
      if (typeof value === 'string') return value.trim().length === 0;
      if (Array.isArray(value)) return value.length === 0;
      if (typeof value === 'object') return Object.keys(value).length === 0;
      return false;
    }
  },
  
  // 格式化函数
  format: {
    formatDate: (date: Date | string, format: string = 'YYYY-MM-DD'): string => {
      const d = new Date(date);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return format
        .replace('YYYY', String(year))
        .replace('MM', month)
        .replace('DD', day);
    },
    formatCurrency: (amount: number, currency: string = 'CNY'): string => {
      return new Intl.NumberFormat('zh-CN', {
        style: 'currency',
        currency,
      }).format(amount);
    }
  }
};