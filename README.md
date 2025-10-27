# FbdProject

# 1. 克隆项目
git clone https://code.fujfu.com/tars/fubaodai_rn.git
cd fubaodai_rn

# 2. 安装依赖
yarn install
# 或者 npm install

# 3. iOS平台（仅macOS）
cd ios && pod install && cd ..
yarn ios

# 4. Android平台
yarn android

# 5. Web平台
yarn web

一个基于 React Native 的现代化移动应用项目，采用 TypeScript、MobX 状态管理、模块化架构设计。

## 📱 项目概述

FbdProject 是一个功能完整的 React Native 应用，具有以下特点：

- 🔐 用户认证系统（登录/登出）
- 📱 跨平台支持（iOS/Android）
- 🎨 现代化 UI 设计
- 🔄 响应式状态管理
- 🌐 HTTP 客户端集成
- 💾 本地数据存储
- 🛠️ 完整的开发工具链

## 🚀 技术栈

### 核心技术
- **React Native** `0.82.0` - 跨平台移动应用框架
- **TypeScript** `5.8.3` - 静态类型检查
- **React** `19.1.1` - UI 组件库

### 状态管理
- **MobX** `6.15.0` - 响应式状态管理
- **mobx-react-lite** `4.1.1` - React 集成

### 网络与存储
- **Axios** `1.12.2` - HTTP 客户端
- **AsyncStorage** `2.2.0` - 本地数据存储

### UI 组件
- **react-native-safe-area-context** `5.5.2` - 安全区域处理

### 开发工具
- **Babel** - JavaScript 编译器，支持装饰器语法
- **ESLint** - 代码质量检查
- **Prettier** - 代码格式化
- **Jest** - 单元测试框架
- **Metro** - React Native 打包工具

## 📁 项目结构

```
FbdProject/
├── src/                          # 源代码目录
│   ├── components/               # 可复用组件
│   │   └── TechStackDemo.tsx    # 技术栈演示组件
│   ├── config/                  # 配置文件
│   │   └── index.ts            # 应用配置
│   ├── screens/                 # 页面组件
│   │   └── LoginScreen.tsx     # 登录页面
│   ├── services/                # 服务层
│   │   ├── httpClient.ts       # HTTP 客户端配置
│   │   ├── storageService.ts   # 本地存储服务
│   │   └── userService.ts      # 用户相关 API
│   ├── stores/                  # 状态管理
│   │   ├── AppStore.ts         # 应用状态
│   │   ├── RootStore.ts        # 根状态
│   │   ├── StoreContext.tsx    # Context 提供者
│   │   └── UserStore.ts        # 用户状态
│   ├── types/                   # 类型定义
│   │   ├── api.ts              # API 相关类型
│   │   ├── common.ts           # 通用类型
│   │   ├── index.ts            # 类型导出
│   │   └── user.ts             # 用户相关类型
│   └── utils/                   # 工具函数
│       ├── device.ts           # 设备信息工具
│       ├── format.ts           # 格式化工具
│       ├── index.ts            # 工具导出
│       ├── storage.ts          # 存储工具
│       └── validation.ts       # 验证工具
├── android/                     # Android 平台代码
├── ios/                         # iOS 平台代码
├── __tests__/                   # 测试文件
├── App.tsx                      # 应用入口组件
├── index.js                     # 应用入口文件
├── package.json                 # 项目依赖配置
├── tsconfig.json               # TypeScript 配置
├── babel.config.js             # Babel 配置
├── metro.config.js             # Metro 打包配置
├── .env                        # 环境变量配置
├── .env.development            # 开发环境配置
├── .env.production             # 生产环境配置
└── README.md                   # 项目文档
```

## 🏗️ 架构设计

### 分层架构

1. **表现层 (Presentation Layer)**
   - `screens/` - 页面组件
   - `components/` - 可复用组件
   - 负责 UI 渲染和用户交互

2. **业务逻辑层 (Business Logic Layer)**
   - `stores/` - MobX 状态管理
   - 负责业务逻辑和状态管理

3. **服务层 (Service Layer)**
   - `services/` - API 调用和数据处理
   - 负责与后端 API 通信

4. **工具层 (Utility Layer)**
   - `utils/` - 通用工具函数
   - `types/` - TypeScript 类型定义
   - `config/` - 应用配置

### 状态管理架构

```
RootStore
├── UserStore (用户状态)
│   ├── user: User | null
│   ├── isLoading: boolean
│   ├── error: string | null
│   └── token: string | null
└── AppStore (应用状态)
    ├── theme: 'light' | 'dark'
    ├── isInitialized: boolean
    └── networkStatus: boolean
```

### 数据流

```
UI Component → Action → Store → Service → API
     ↑                                      ↓
     └── Observer ← State Update ← Response ←
```

## 🛠️ 开发环境设置

### 前置要求

- **Node.js** >= 20.0.0
- **npm** 或 **yarn**
- **React Native CLI**
- **Android Studio** (Android 开发)
- **Xcode** (iOS 开发，仅 macOS)

### 安装步骤

1. **克隆项目**
   ```bash
   git clone <repository-url>
   cd FbdProject
   ```

2. **安装依赖**
   ```bash
   yarn install
   # 或
   npm install
   ```

3. **iOS 依赖安装** (仅 macOS)
   ```bash
   cd ios && pod install && cd ..
   ```

4. **环境配置**
   ```bash
   # 复制环境配置文件
   cp .env.development .env
   ```

## 🚀 运行项目

### 启动 Metro 服务器
```bash
yarn start
# 或
npm start
```

### 运行 Android 应用
```bash
yarn android
# 或
npm run android
```

### 运行 iOS 应用 (仅 macOS)
```bash
yarn ios
# 或
npm run ios
```

## 📱 功能特性

### 用户认证
- ✅ 用户登录
- ✅ 用户登出
- ✅ 登录状态持久化
- ✅ Token 自动刷新
- ✅ 错误处理

### 状态管理
- ✅ MobX 响应式状态
- ✅ 持久化存储
- ✅ 类型安全
- ✅ 装饰器语法支持

### 网络请求
- ✅ Axios HTTP 客户端
- ✅ 请求/响应拦截器
- ✅ 错误处理
- ✅ 超时配置

### 本地存储
- ✅ AsyncStorage 封装
- ✅ 类型安全的存储接口
- ✅ 错误处理

### 工具函数
- ✅ 表单验证（邮箱、手机号、密码）
- ✅ 日期格式化
- ✅ 货币格式化
- ✅ 设备信息获取

## 🧪 测试

### 运行测试
```bash
yarn test
# 或
npm test
```

### 测试覆盖率
```bash
yarn test --coverage
```

## 📝 代码规范

### ESLint 检查
```bash
yarn lint
# 或
npm run lint
```

### 代码格式化
```bash
yarn prettier --write .
```

## 🔧 配置说明

### 环境变量

项目支持多环境配置：

- `.env` - 默认配置
- `.env.development` - 开发环境
- `.env.production` - 生产环境

主要配置项：
```env
API_BASE_URL=https://api-dev.example.com
API_TIMEOUT=10000
DEBUG_MODE=true
LOG_LEVEL=debug
APP_ENV=development
```

### TypeScript 配置

项目启用了以下 TypeScript 特性：
- 装饰器支持 (`experimentalDecorators`)
- 装饰器元数据 (`emitDecoratorMetadata`)
- 类字段定义 (`useDefineForClassFields: false`)
- 严格属性初始化 (`strictPropertyInitialization: false`)

### Babel 配置

支持的插件：
- 装饰器语法 (`@babel/plugin-proposal-decorators`)
- 类属性转换 (`@babel/plugin-transform-class-properties`)

## 📚 API 文档

### 用户服务 (UserService)

#### 登录
```typescript
userService.login(credentials: LoginRequest): Promise<ApiResponse<LoginResponse>>
```

#### 登出
```typescript
userService.logout(): Promise<ApiResponse<void>>
```

#### 获取用户信息
```typescript
userService.getUserProfile(): Promise<ApiResponse<UserProfile>>
```

#### 更新用户信息
```typescript
userService.updateProfile(profile: Partial<UserProfile>): Promise<ApiResponse<UserProfile>>
```

#### 刷新 Token
```typescript
userService.refreshToken(): Promise<ApiResponse<{ token: string }>>
```

## 🔍 故障排除

### 常见问题

1. **Metro 服务器启动失败**
   ```bash
   yarn start --reset-cache
   ```

2. **Android 构建失败**
   ```bash
   cd android && ./gradlew clean && cd ..
   yarn android
   ```

3. **iOS 构建失败**
   ```bash
   cd ios && pod install && cd ..
   yarn ios
   ```

4. **依赖安装问题**
   ```bash
   rm -rf node_modules yarn.lock
   yarn install
   ```

### 调试工具

- **React Native Debugger** - 推荐的调试工具
- **Flipper** - Facebook 官方调试工具
- **Chrome DevTools** - 浏览器调试

## 🤝 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 📞 联系方式

如有问题或建议，请通过以下方式联系：

- 项目 Issues: [GitHub Issues](https://github.com/your-username/FbdProject/issues)
- 邮箱: your-email@example.com

## 🙏 致谢

感谢以下开源项目：

- [React Native](https://reactnative.dev/)
- [MobX](https://mobx.js.org/)
- [Axios](https://axios-http.com/)
- [TypeScript](https://www.typescriptlang.org/)

---

**Happy Coding! 🎉**
