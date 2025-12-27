# 习惯养成 App - 详细配置指南

## 目录
1. [Supabase 云同步配置](#1-supabase-云同步配置)
2. [邮箱登录功能（已集成）](#2-邮箱登录功能已集成)
3. [APK 打包详细步骤](#3-apk-打包详细步骤)

---

## ✅ 邮箱登录功能已集成

应用已内置邮箱登录功能，只需配置 Supabase 即可使用：
- 设置页面点击"登录账户"
- 支持注册、登录、密码重置
- 不登录也可使用，数据保存在本地

---

## 1. Supabase 云同步配置

### 第一步：创建 Supabase 项目

1. 访问 [https://supabase.com](https://supabase.com)
2. 点击 **Start your project** 注册/登录
3. 点击 **New Project**
4. 填写项目信息：
   - **Name**: `habit-app`
   - **Database Password**: 设置一个强密码（记住它）
   - **Region**: 选择 `Southeast Asia (Singapore)` 或最近的区域
5. 点击 **Create new project**，等待约2分钟

### 第二步：获取 API 密钥

项目创建完成后：

1. 进入项目仪表板
2. 点击左侧 **Project Settings** (齿轮图标)
3. 点击 **API**
4. 复制以下信息：
   - **Project URL**: 形如 `https://xxxxx.supabase.co`
   - **anon public key**: 形如 `eyJhbGciOiJI...`

### 第三步：创建数据库表

1. 点击左侧 **SQL Editor**
2. 点击 **New Query**
3. 粘贴以下 SQL 并运行：

```sql
-- 用户表
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wechat_open_id TEXT UNIQUE,
  nickname TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 习惯表
CREATE TABLE habits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT,
  color TEXT,
  min_goal INTEGER NOT NULL DEFAULT 1,
  unit TEXT NOT NULL DEFAULT 'times',
  custom_unit TEXT,
  frequency TEXT NOT NULL DEFAULT 'daily',
  custom_days INTEGER[],
  trigger_type TEXT NOT NULL DEFAULT 'direct',
  trigger_scene TEXT,
  reminder_enabled BOOLEAN DEFAULT FALSE,
  reminder_time TEXT,
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  total_checkins INTEGER DEFAULT 0,
  total_completed_amount INTEGER DEFAULT 0,
  is_archived BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 打卡记录表
CREATE TABLE checkins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  habit_id UUID REFERENCES habits(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  completed_amount INTEGER NOT NULL,
  target_amount INTEGER NOT NULL,
  is_overachieved BOOLEAN DEFAULT FALSE,
  note TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 奖励表
CREATE TABLE rewards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  habit_id UUID REFERENCES habits(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  condition INTEGER NOT NULL,
  description TEXT NOT NULL,
  is_unlocked BOOLEAN DEFAULT FALSE,
  is_redeemed BOOLEAN DEFAULT FALSE,
  unlocked_at TIMESTAMP WITH TIME ZONE,
  redeemed_at TIMESTAMP WITH TIME ZONE
);

-- 启用行级安全策略
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE rewards ENABLE ROW LEVEL SECURITY;

-- 创建策略：用户只能访问自己的数据
CREATE POLICY "Users can view own data" ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own data" ON users FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can view own habits" ON habits FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can view own checkins" ON checkins FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can view own rewards" ON rewards FOR ALL USING (auth.uid() = user_id);
```

4. 点击 **Run** 执行

### 第四步：在项目中配置 Supabase

1. 安装 Supabase 客户端：

```bash
cd habit-app
npm install @supabase/supabase-js
```

2. 创建配置文件 `src/services/supabase.ts`：

```typescript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = '你的_PROJECT_URL';  // 替换为你的 Project URL
const supabaseAnonKey = '你的_ANON_KEY'; // 替换为你的 anon public key

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

> ⚠️ **重要**：生产环境中，请使用环境变量存储密钥，不要硬编码在代码中。

---

## 2. 微信登录配置

### 第一步：注册微信开放平台

1. 访问 [https://open.weixin.qq.com](https://open.weixin.qq.com)
2. 点击右上角 **注册**
3. 完成开发者资质认证（需要企业资质，个人开发者无法申请）

> ⚠️ **注意**：微信开放平台需要**企业资质**才能创建移动应用并使用登录功能。个人开发者可以考虑：
> - 使用手机号登录替代
> - 使用邮箱登录（Supabase 内置支持）

### 第二步：创建移动应用（需企业资质）

1. 登录微信开放平台
2. 进入 **管理中心** > **移动应用**
3. 点击 **创建移动应用**
4. 填写应用信息：
   - 应用名称
   - 应用简介
   - 应用图标
   - 应用签名（APK 的签名，后面会用到）
5. 提交审核，等待通过

### 第三步：获取 AppID 和 AppSecret

审核通过后：
1. 进入应用详情
2. 复制 **AppID** 和 **AppSecret**

### 第四步：在项目中集成微信登录

1. 安装微信登录 SDK：

```bash
npm install react-native-wechat-lib
npx expo prebuild  # 生成原生代码
```

2. 配置 Android (修改 `android/app/build.gradle`)

3. 创建微信登录服务 `src/services/wechat.ts`：

```typescript
import * as WeChat from 'react-native-wechat-lib';

const WECHAT_APP_ID = '你的_APP_ID';

export const initWechat = async () => {
  await WeChat.registerApp(WECHAT_APP_ID, '');
};

export const wechatLogin = async () => {
  const isInstalled = await WeChat.isWXAppInstalled();
  if (!isInstalled) {
    throw new Error('请先安装微信');
  }
  
  const result = await WeChat.sendAuthRequest('snsapi_userinfo');
  return result;
};
```

### 替代方案：使用邮箱登录

如果没有企业资质，推荐使用 Supabase 内置的邮箱登录：

```typescript
import { supabase } from './supabase';

// 注册
const signUp = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });
  return { data, error };
};

// 登录
const signIn = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  return { data, error };
};
```

---

## 3. APK 打包详细步骤

### 方法一：EAS Build（推荐，云端构建）

这是最简单的方式，无需配置 Android Studio。

#### 步骤 1：安装 EAS CLI

```bash
npm install -g eas-cli
```

#### 步骤 2：登录 Expo 账号

```bash
eas login
```

如果没有账号，访问 [https://expo.dev](https://expo.dev) 免费注册。

#### 步骤 3：初始化 EAS 配置

```bash
cd habit-app
eas build:configure
```

这会创建 `eas.json` 配置文件。

#### 步骤 4：修改 eas.json

```json
{
  "cli": {
    "version": ">= 3.0.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "android": {
        "buildType": "app-bundle"
      }
    }
  }
}
```

#### 步骤 5：构建 APK

```bash
# 构建预览版 APK（直接安装使用）
eas build -p android --profile preview

# 或构建生产版 AAB（用于上传应用商店）
eas build -p android --profile production
```

#### 步骤 6：下载 APK

构建完成后（约10-20分钟），终端会显示下载链接：

```
✔ Build finished.

🤖 Android app:
https://expo.dev/artifacts/eas/xxxxx.apk
```

点击链接下载 APK 文件。

---

### 方法二：本地构建（需要安装 Android Studio）

#### 前置要求

1. 安装 [Android Studio](https://developer.android.com/studio)
2. 安装 JDK 17 或更高版本
3. 配置环境变量 `ANDROID_HOME`

#### 步骤 1：生成原生项目

```bash
cd habit-app
npx expo prebuild
```

这会在项目中生成 `android` 文件夹。

#### 步骤 2：使用 Android Studio 打开

1. 打开 Android Studio
2. 选择 **Open**
3. 选择 `habit-app/android` 文件夹
4. 等待 Gradle 同步完成

#### 步骤 3：生成签名密钥

在终端运行：

```bash
keytool -genkeypair -v -storetype PKCS12 -keystore habit-app.keystore -alias habit-app -keyalg RSA -keysize 2048 -validity 10000
```

按提示输入：
- 密钥库密码（记住它！）
- 你的姓名
- 组织单位
- 组织名称
- 城市
- 省份
- 国家代码（CN）

这会生成 `habit-app.keystore` 文件。

#### 步骤 4：配置签名

修改 `android/app/build.gradle`：

```gradle
android {
    ...
    signingConfigs {
        release {
            storeFile file('../../habit-app.keystore')
            storePassword '你的密钥库密码'
            keyAlias 'habit-app'
            keyPassword '你的密钥密码'
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled true
            proguardFiles getDefaultProguardFile('proguard-android.txt'), 'proguard-rules.pro'
        }
    }
}
```

#### 步骤 5：构建 APK

在 Android Studio 中：

1. 点击菜单 **Build** > **Build Bundle(s) / APK(s)** > **Build APK(s)**
2. 等待构建完成
3. 点击通知中的 **locate** 找到 APK 文件

APK 位于：`android/app/build/outputs/apk/release/app-release.apk`

---

### 方法三：Expo Go（仅用于开发测试）

这种方式不生成 APK，但可以快速在手机上测试：

1. 手机安装 **Expo Go** App（应用商店搜索）
2. 运行开发服务器：
   ```bash
   cd habit-app
   npx expo start
   ```
3. 用手机扫描终端中的二维码
4. 在 Expo Go 中打开应用

---

## 常见问题

### Q: EAS Build 收费吗？
A: 免费账户每月有 30 次构建额度，个人使用足够。

### Q: 没有企业资质能用微信登录吗？
A: 不能。建议使用邮箱登录或手机验证码登录替代。

### Q: APK 太大怎么办？
A: 
1. 使用 `proguardFiles` 开启代码混淆
2. 构建时启用 `minifyEnabled true`
3. 使用 AAB 格式上传应用商店会自动优化

### Q: 如何更新应用？
A: 修改 `app.json` 中的 `version` 字段，然后重新构建。
