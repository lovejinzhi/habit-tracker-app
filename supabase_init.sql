-- =============================================
-- 习惯养成 App - Supabase 数据库初始化脚本
-- =============================================
-- 使用方法：
-- 1. 登录 Supabase 项目
-- 2. 进入 SQL Editor
-- 3. 复制粘贴此脚本
-- 4. 点击 Run 执行
-- =============================================

-- 用户表（扩展 Supabase 内置 auth.users）
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nickname TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 习惯表
CREATE TABLE IF NOT EXISTS public.habits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT DEFAULT '📌',
  color TEXT DEFAULT '#22C55E',
  min_goal INTEGER NOT NULL DEFAULT 1,
  unit TEXT NOT NULL DEFAULT 'times',
  custom_unit TEXT,
  frequency TEXT NOT NULL DEFAULT 'daily',
  custom_days INTEGER[],
  trigger_type TEXT NOT NULL DEFAULT 'direct',
  trigger_scene TEXT,
  trigger_custom_scene_name TEXT,
  trigger_suggested_time TEXT,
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
CREATE TABLE IF NOT EXISTS public.checkins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  habit_id UUID REFERENCES public.habits(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  completed_amount INTEGER NOT NULL,
  target_amount INTEGER NOT NULL,
  is_overachieved BOOLEAN DEFAULT FALSE,
  note TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 奖励表
CREATE TABLE IF NOT EXISTS public.rewards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  habit_id UUID REFERENCES public.habits(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('streak', 'total', 'milestone')),
  condition INTEGER NOT NULL,
  description TEXT NOT NULL,
  is_unlocked BOOLEAN DEFAULT FALSE,
  is_redeemed BOOLEAN DEFAULT FALSE,
  unlocked_at TIMESTAMP WITH TIME ZONE,
  redeemed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 徽章表
CREATE TABLE IF NOT EXISTS public.badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  badge_type TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT,
  is_unlocked BOOLEAN DEFAULT FALSE,
  unlocked_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- 创建索引（提高查询性能）
-- =============================================

CREATE INDEX IF NOT EXISTS idx_habits_user_id ON public.habits(user_id);
CREATE INDEX IF NOT EXISTS idx_checkins_user_id ON public.checkins(user_id);
CREATE INDEX IF NOT EXISTS idx_checkins_habit_id ON public.checkins(habit_id);
CREATE INDEX IF NOT EXISTS idx_checkins_date ON public.checkins(date);
CREATE INDEX IF NOT EXISTS idx_rewards_habit_id ON public.rewards(habit_id);

-- =============================================
-- 启用行级安全策略 (RLS)
-- =============================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.badges ENABLE ROW LEVEL SECURITY;

-- =============================================
-- 创建安全策略（用户只能访问自己的数据）
-- =============================================

-- Profiles 策略
CREATE POLICY "Users can view own profile" 
  ON public.profiles FOR SELECT 
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" 
  ON public.profiles FOR UPDATE 
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" 
  ON public.profiles FOR INSERT 
  WITH CHECK (auth.uid() = id);

-- Habits 策略
CREATE POLICY "Users can view own habits" 
  ON public.habits FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own habits" 
  ON public.habits FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own habits" 
  ON public.habits FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own habits" 
  ON public.habits FOR DELETE 
  USING (auth.uid() = user_id);

-- Checkins 策略
CREATE POLICY "Users can view own checkins" 
  ON public.checkins FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own checkins" 
  ON public.checkins FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own checkins" 
  ON public.checkins FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own checkins" 
  ON public.checkins FOR DELETE 
  USING (auth.uid() = user_id);

-- Rewards 策略
CREATE POLICY "Users can view own rewards" 
  ON public.rewards FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own rewards" 
  ON public.rewards FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own rewards" 
  ON public.rewards FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own rewards" 
  ON public.rewards FOR DELETE 
  USING (auth.uid() = user_id);

-- Badges 策略
CREATE POLICY "Users can view own badges" 
  ON public.badges FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own badges" 
  ON public.badges FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own badges" 
  ON public.badges FOR UPDATE 
  USING (auth.uid() = user_id);

-- =============================================
-- 创建触发器（自动更新 updated_at）
-- =============================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_habits_updated_at
  BEFORE UPDATE ON public.habits
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =============================================
-- 创建用户注册时自动创建 profile 的触发器
-- =============================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id)
  VALUES (NEW.id);
  RETURN NEW;
END;
$$ language 'plpgsql' security definer;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- =============================================
-- 完成！
-- =============================================
-- 执行成功后，你的 Supabase 数据库就配置好了！
-- 接下来去 Project Settings > API 获取密钥
