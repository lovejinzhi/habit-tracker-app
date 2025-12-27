# 🌱 习惯养成 App (Habit Tracker)

一款基于微习惯理论和行为科学设计的习惯养成应用，帮助用户通过极小目标、行为触发和即时反馈建立持久的好习惯。

![版本](https://img.shields.io/badge/版本-2.0.0-green)
![平台](https://img.shields.io/badge/平台-Android%20%7C%20iOS-blue)
![框架](https://img.shields.io/badge/框架-React%20Native%20%2B%20Expo-purple)

## 📥 下载安装

| 平台        | 下载方式                                                                       |
| ----------- | ------------------------------------------------------------------------------ |
| **Android** | [📦 下载 APK](https://github.com/lovejinzhi/habit-tracker-app/releases/latest) |
| **iOS**     | 暂未上架 App Store，可通过 Expo Go 扫码体验                                    |

---

## 📖 目录

- [设计理念](#-设计理念)
- [核心功能](#-核心功能)
- [技术架构](#-技术架构)
- [技术选型及优势](#-技术选型及优势)
- [项目结构](#-项目结构)
- [快速开始](#-快速开始)
- [构建发布](#-构建发布)
- [使用指南](#-使用指南)
- [贡献指南](#-贡献指南)

---

## 💡 设计理念

本应用的设计深受以下两本经典著作的影响：

### 《微习惯》- Stephen Guise

> "微习惯是一种非常小的积极行为，小到不可能失败。"

**核心原则：**

- **极小目标**：将习惯分解到不可能失败的程度（如"每天做 1 个俯卧撑"而非"每天运动 30 分钟"）
- **超额完成**：设定最小目标后，你往往会自然地超额完成
- **零阻力启动**：当目标足够小，大脑不会产生抗拒心理

### 《掌控习惯》- James Clear

> "习惯是自我提升的复利。"

**四大法则：**

| 法则         | 核心思想               | App 实现                         |
| ------------ | ---------------------- | -------------------------------- |
| **显而易见** | 让好习惯的提示更明显   | 桌面小组件、可视化进度、彩色日历 |
| **简便易行** | 降低行动的阻力         | 一键打卡、手势操作、极简界面     |
| **令人愉悦** | 增加即时满足感         | 成就徽章、连续天数火焰、分享卡片 |
| **习惯堆叠** | 将新习惯与现有行为绑定 | 习惯链功能、触发场景绑定         |

### 本地优先设计哲学

我们采用了 **Local-First** 架构设计：

- **隐私保护**：所有数据存储在用户设备上，不上传到任何服务器
- **离线可用**：无需网络即可使用所有功能
- **响应迅速**：本地操作没有网络延迟
- **完全掌控**：用户可随时导出或删除自己的数据

---

## 🎯 核心功能

### 习惯管理

- ✅ 创建自定义习惯（支持多种单位：分钟、次数、毫升等）
- ✅ 弹性目标设置（最低目标 + 推荐目标）
- ✅ 行为触发绑定（与现有习惯关联，如"早餐后"）
- ✅ 自定义图标和颜色

### 打卡系统

- ✅ 一键快速打卡
- ✅ 手势操作（左滑编辑、右滑打卡）
- ✅ 超额完成记录
- ✅ 补打历史日期

### 智能分析

- ✅ 习惯健康度评分
- ✅ 趋势分析（上升/稳定/下降）
- ✅ 风险预警（连续未完成提醒）
- ✅ 每周报告生成

### 习惯链

- ✅ 将多个习惯按顺序链接
- ✅ 完成一个后自动提示下一个
- ✅ 建立晨间/晚间例程

### 激励系统

- ✅ 20 个成就徽章
- ✅ 每日激励语
- ✅ 晚间反思记录
- ✅ 打卡分享卡片

### 数据管理

- ✅ JSON 完整备份
- ✅ CSV 导出（可用 Excel 分析）
- ✅ 数据导入恢复

---

## 🏗 技术架构

```
┌─────────────────────────────────────────────────────────┐
│                      UI Layer                            │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐        │
│  │HomeScreen│ │Calendar │ │  Stats  │ │Settings │        │
│  └────┬────┘ └────┬────┘ └────┬────┘ └────┬────┘        │
│       │           │           │           │              │
├───────┴───────────┴───────────┴───────────┴──────────────┤
│                   Components Layer                        │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐     │
│  │HabitCard │ │AddModal  │ │ShareCard │ │Reflection│     │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘     │
├──────────────────────────────────────────────────────────┤
│                   State Management                        │
│  ┌────────────────────────────────────────────────┐      │
│  │           Zustand + Persist Middleware          │      │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐        │      │
│  │  │ Habits   │ │ Checkins │ │ Insights │        │      │
│  │  └──────────┘ └──────────┘ └──────────┘        │      │
│  └────────────────────────────────────────────────┘      │
├──────────────────────────────────────────────────────────┤
│                   Persistence Layer                       │
│  ┌────────────────────────────────────────────────┐      │
│  │              AsyncStorage (Local)               │      │
│  └────────────────────────────────────────────────┘      │
└──────────────────────────────────────────────────────────┘
```

---

## 🔧 技术选型及优势

### 核心框架

| 技术             | 选择理由   | 优势                                           |
| ---------------- | ---------- | ---------------------------------------------- |
| **React Native** | 跨平台开发 | 一套代码同时支持 iOS 和 Android，开发效率高    |
| **Expo SDK 54**  | 开发工具链 | 零配置开发环境，内置原生模块，热重载，OTA 更新 |
| **TypeScript**   | 类型安全   | 编译时错误检查，更好的代码提示，重构更安全     |

#### 为什么选择 React Native + Expo？

1. **开发效率**：相比原生开发，代码复用率达 95% 以上
2. **热重载**：修改代码后立即看到效果，无需重新编译
3. **丰富生态**：npm 上有海量可用的包
4. **EAS Build**：云端构建，无需配置 Android Studio 或 Xcode
5. **OTA 更新**：无需发版即可推送小更新

### 状态管理

| 技术                   | 选择理由       | 优势                              |
| ---------------------- | -------------- | --------------------------------- |
| **Zustand**            | 轻量级状态管理 | 仅 1KB，API 简单，支持中间件      |
| **Persist Middleware** | 数据持久化     | 自动同步状态到本地存储            |
| **AsyncStorage**       | 本地存储       | React Native 官方推荐，异步非阻塞 |

#### 为什么选择 Zustand 而不是 Redux？

```typescript
// Redux 需要写很多样板代码
const ADD_HABIT = "ADD_HABIT";
const addHabit = (habit) => ({ type: ADD_HABIT, payload: habit });
const reducer = (state, action) => {
  switch (action.type) {
    case ADD_HABIT:
      return { ...state, habits: [...state.habits, action.payload] };
    default:
      return state;
  }
};

// Zustand 简洁直观
const useStore = create((set) => ({
  habits: [],
  addHabit: (habit) =>
    set((state) => ({
      habits: [...state.habits, habit],
    })),
}));
```

**优势：**

- 减少 70% 的样板代码
- 无需 Provider 包裹
- 支持 React 之外使用（可在工具函数中调用）
- 内置 devtools 支持

### UI 组件

| 技术                             | 用途     | 优势                     |
| -------------------------------- | -------- | ------------------------ |
| **expo-linear-gradient**         | 渐变背景 | 视觉效果更精美           |
| **react-native-calendars**       | 日历组件 | 高度可定制，支持标记     |
| **react-native-gesture-handler** | 手势操作 | 原生性能，流畅的滑动体验 |
| **react-native-view-shot**       | 截图分享 | 将组件渲染为图片         |

### 日期处理

| 技术         | 选择理由 | 优势                                                 |
| ------------ | -------- | ---------------------------------------------------- |
| **date-fns** | 日期处理 | 模块化设计，Tree-shaking 友好，比 Moment.js 小 10 倍 |

```typescript
// date-fns 按需导入
import { format, subDays, startOfWeek } from "date-fns";
import { zhCN } from "date-fns/locale";

format(new Date(), "yyyy年M月d日 EEEE", { locale: zhCN });
// 输出: 2025年12月27日 星期五
```

### 导航

| 技术                   | 用途       | 优势                             |
| ---------------------- | ---------- | -------------------------------- |
| **React Navigation 7** | 页面导航   | 声明式 API，支持手势返回，深链接 |
| **Bottom Tabs**        | 底部导航栏 | 常见的移动端导航模式             |
| **Native Stack**       | 页面堆栈   | 原生动画性能                     |

---

## 📁 项目结构

```
habit-app/
├── App.tsx                    # 应用入口
├── app.json                   # Expo 配置
├── eas.json                   # EAS Build 配置
├── package.json               # 依赖管理
├── tsconfig.json              # TypeScript 配置
│
├── src/
│   ├── components/            # 可复用组件
│   │   ├── HabitCard.tsx      # 习惯卡片（支持手势）
│   │   ├── AddHabitModal.tsx  # 添加习惯弹窗
│   │   ├── CheckinModal.tsx   # 打卡确认弹窗
│   │   ├── EditHabitModal.tsx # 编辑习惯弹窗
│   │   ├── ReflectionModal.tsx# 晚间反思弹窗
│   │   ├── ShareCardModal.tsx # 分享卡片
│   │   ├── HabitChainModal.tsx# 习惯链编辑
│   │   └── WelcomeModal.tsx   # 首次启动欢迎页
│   │
│   ├── screens/               # 页面组件
│   │   ├── HomeScreen.tsx     # 首页（习惯列表）
│   │   ├── CalendarScreen.tsx # 日历页（打卡统计）
│   │   ├── StatsScreen.tsx    # 统计页（数据分析）
│   │   ├── SettingsScreen.tsx # 设置页（数据管理）
│   │   └── UserGuideScreen.tsx# 使用指南
│   │
│   ├── navigation/            # 导航配置
│   │   └── AppNavigator.tsx   # 主导航器
│   │
│   ├── store/                 # 状态管理
│   │   └── habitStore.ts      # Zustand Store
│   │
│   ├── theme/                 # 主题配置
│   │   └── colors.ts          # 颜色、字体、间距
│   │
│   └── types/                 # 类型定义
│       └── index.ts           # 所有 TypeScript 类型
│
└── assets/                    # 静态资源
    ├── icon.png               # 应用图标
    └── splash.png             # 启动屏
```

---

## 🚀 快速开始

### 环境要求

- Node.js 18+
- npm 或 yarn
- Expo Go 应用（手机扫码调试）

### 安装步骤

```bash
# 1. 克隆项目
git clone https://github.com/lovejinzhi/habit-tracker-app.git
cd habit-tracker-app

# 2. 安装依赖
npm install

# 3. 启动开发服务器
npm start

# 4. 扫描二维码
# 使用 Expo Go 扫描终端中显示的二维码
```

### 开发命令

```bash
# 启动开发服务器
npm start

# 只在 Android 运行
npm run android

# 只在 iOS 运行
npm run ios

# 类型检查
npx tsc --noEmit
```

---

## 📦 构建发布

本项目使用 **EAS Build** 进行云端构建。

### 1. 安装 EAS CLI

```bash
npm install -g eas-cli
```

### 2. 登录 Expo 账号

```bash
eas login
```

### 3. 构建 APK（预览版）

```bash
# 构建 Android APK
eas build --platform android --profile preview

# 构建完成后会显示下载链接
```

### 4. 构建正式版

```bash
# 构建 Android AAB（上传 Google Play）
eas build --platform android --profile production

# 构建 iOS IPA（上传 App Store）
eas build --platform ios --profile production
```

### EAS 配置说明（eas.json）

```json
{
  "build": {
    "preview": {
      "android": {
        "buildType": "apk"
      },
      "autoIncrement": true
    },
    "production": {
      "android": {
        "buildType": "app-bundle"
      },
      "autoIncrement": true
    }
  }
}
```

### 5. 版本管理

项目版本号由以下文件控制：

| 文件           | 字段                  | 说明                                         |
| -------------- | --------------------- | -------------------------------------------- |
| `package.json` | `version`             | npm 包版本                                   |
| `app.json`     | `expo.version`        | 显示版本（如 "2.0.0"）                       |
| `app.json`     | `android.versionCode` | Android 内部版本号（整数，每次发布必须递增） |

`eas.json` 中的 `autoIncrement: true` 会在每次构建时自动递增 `versionCode`。

### 6. 一键发布脚本

项目提供了 PowerShell 发布脚本 `release.ps1`，可一键完成版本更新、Git 提交和构建：

```powershell
# 小版本更新 (2.0.0 → 2.0.1)
.\release.ps1 patch

# 中版本更新 (2.0.0 → 2.1.0)
.\release.ps1 minor

# 大版本更新 (2.0.0 → 3.0.0)
.\release.ps1 major
```

脚本会自动执行：

1. ✅ 更新 `package.json` 版本号
2. ✅ 同步更新 `app.json` 版本号
3. ✅ 更新 `README.md` 版本徽章
4. ✅ 提交到 Git 并创建版本标签
5. ✅ 推送到 GitHub
6. ✅ 启动 EAS Build 构建 APK

### 7. 手动更新版本

如果不使用脚本，也可以手动更新：

```bash
# 更新 package.json 版本
npm version patch  # 或 minor / major

# 然后手动修改 app.json 中的 version 字段
# 提交并推送
git add .
git commit -m "release: v2.0.1"
git push

# 构建
eas build --platform android --profile preview
```

---

## 📱 使用指南

### 创建第一个习惯

1. 点击首页右下角的 **+** 按钮
2. 选择添加方式：
   - **直接添加**：设定明确目标（如"每天阅读 10 分钟"）
   - **行为模式**：绑定到现有习惯（如"早餐后喝水"）
3. 设置习惯详情：名称、图标、颜色、目标
4. 可选：开启**弹性目标**，设置最低和推荐两个目标
5. 点击"开始培养这个习惯"

### 日常打卡

- **快速打卡**：点击习惯卡片右侧的 ✓ 按钮
- **滑动打卡**：向右滑动习惯卡片
- **超额记录**：长按习惯卡片 → 选择"记录超额"

### 手势操作

| 手势         | 操作             |
| ------------ | ---------------- |
| **向左滑动** | 显示编辑按钮     |
| **向右滑动** | 快速打卡         |
| **长按**     | 显示更多选项菜单 |

### 习惯链使用

1. 进入设置 → 习惯链管理
2. 创建新链，例如"晨间例程"
3. 选择习惯并排序：起床 → 喝水 → 冥想
4. 完成一个后会自动提示下一个

### 数据备份

1. 进入设置 → 数据管理
2. 选择导出格式：
   - **JSON**：完整备份，可恢复
   - **CSV**：表格格式，可用 Excel 分析
3. 通过分享功能保存到云盘或发送到邮箱

---

## 🎨 主题定制

所有颜色和样式定义在 `src/theme/colors.ts`：

```typescript
export const Colors = {
  primary: {
    light: "#86EFAC",
    main: "#22C55E",
    dark: "#15803D",
    gradient: ["#86EFAC", "#22C55E", "#15803D"],
  },
  // ...
};

export const FontSizes = {
  xs: 10,
  sm: 12,
  md: 14,
  lg: 16,
  xl: 18,
  xxl: 20,
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
};
```

修改这些值可快速改变整个应用的视觉风格。

---

## 🤝 贡献指南

欢迎提交 Pull Request！请遵循以下规范：

1. **代码风格**：使用 TypeScript，遵循 ESLint 规则
2. **提交规范**：使用语义化提交信息
   - `feat: 新增功能`
   - `fix: 修复问题`
   - `docs: 文档更新`
   - `refactor: 代码重构`
3. **组件规范**：每个组件单独文件，使用 React.FC 类型

---

## 📄 许可证

MIT License

---

## 🙏 致谢

- 《微习惯》- Stephen Guise
- 《掌控习惯》- James Clear
- React Native 社区
- Expo 团队

---

**用心陪伴你的每一个小进步 💚**
