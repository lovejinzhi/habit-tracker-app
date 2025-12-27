// 习惯养成 App 类型定义

// 习惯频率类型
export type FrequencyType = 'daily' | 'weekdays' | 'weekends' | 'custom';

// 习惯触发类型
export type TriggerType = 'direct' | 'behavioral';

// 触发场景
export type TriggerScene =
  | 'morning_wake'      // 早上起床后
  | 'after_breakfast'   // 早餐后
  | 'before_lunch'      // 午餐前
  | 'after_lunch'       // 午餐后
  | 'afternoon'         // 下午
  | 'before_dinner'     // 晚餐前
  | 'after_dinner'      // 晚餐后
  | 'before_sleep'      // 睡前
  | 'custom';           // 自定义

// 场景翻译映射
export const TriggerSceneLabels: Record<TriggerScene, string> = {
  morning_wake: '早上起床后',
  after_breakfast: '早餐后',
  before_lunch: '午餐前',
  after_lunch: '午餐后',
  afternoon: '下午',
  before_dinner: '晚餐前',
  after_dinner: '晚餐后',
  before_sleep: '睡前',
  custom: '自定义时间',
};

// 频率翻译映射
export const FrequencyLabels: Record<FrequencyType, string> = {
  daily: '每天',
  weekdays: '工作日',
  weekends: '周末',
  custom: '自定义',
};

// 习惯单位
export type HabitUnit =
  | 'minutes'   // 分钟
  | 'times'     // 次
  | 'ml'        // 毫升
  | 'pages'     // 页
  | 'steps'     // 步
  | 'custom';   // 自定义

// 单位翻译映射
export const UnitLabels: Record<HabitUnit, string> = {
  minutes: '分钟',
  times: '次',
  ml: '毫升',
  pages: '页',
  steps: '步',
  custom: '',
};

// 习惯触发器
export interface HabitTrigger {
  scene: TriggerScene;
  customSceneName?: string;
  suggestedTime?: string; // HH:mm 格式
}

// 提醒设置
export interface ReminderSettings {
  enabled: boolean;
  time: string; // HH:mm 格式
  customDays?: number[]; // 0-6, 0 = 周日
}

// 奖励类型
export type RewardType = 'streak' | 'total' | 'milestone';

// 奖励
export interface Reward {
  id: string;
  habitId: string;
  type: RewardType;
  condition: number;      // 达成条件（天数/次数）
  description: string;    // 奖励描述
  isUnlocked: boolean;    // 是否已解锁
  isRedeemed: boolean;    // 是否已兑换
  unlockedAt?: string;    // 解锁时间
  redeemedAt?: string;    // 兑换时间
}

// 打卡记录
export interface CheckinRecord {
  id: string;
  habitId: string;
  date: string;           // YYYY-MM-DD 格式
  completedAmount: number; // 实际完成数量
  targetAmount: number;    // 目标数量
  isOverachieved: boolean; // 是否超额完成
  createdAt: string;
  note?: string;          // 备注
}

// 习惯
export interface Habit {
  id: string;
  name: string;           // 习惯名称
  description?: string;   // 习惯描述
  icon?: string;          // 图标 emoji
  color?: string;         // 主题色

  // 目标设置
  minGoal: number;        // 最小目标数值
  unit: HabitUnit;        // 单位
  customUnit?: string;    // 自定义单位名称

  // 频率设置
  frequency: FrequencyType;
  customDays?: number[];  // 自定义重复日（0-6, 0 = 周日）

  // 触发类型
  triggerType: TriggerType;
  trigger?: HabitTrigger;

  // 提醒
  reminder?: ReminderSettings;

  // 奖励
  rewards: Reward[];

  // 弹性目标
  flexibleGoal?: {
    minGoal: number;        // 最低目标
    recommendedGoal: number; // 推荐目标
  };

  // 统计
  currentStreak: number;      // 当前连续天数
  longestStreak: number;      // 最长连续天数
  totalCheckins: number;      // 总打卡次数
  totalCompletedAmount: number; // 总完成数量（含超额）

  // 元数据
  createdAt: string;
  updatedAt: string;
  isArchived: boolean;
}

// 徽章类型
export type BadgeType =
  | 'seedling'    // 🌱 新芽
  | 'flame'       // 🔥 火焰
  | 'star'        // ⭐ 明星
  | 'crown'       // 👑 王者
  | 'diamond'     // 💎 钻石
  | 'rocket';     // 🚀 火箭

// 徽章
export interface Badge {
  id: string;
  type: BadgeType;
  name: string;
  description: string;
  icon: string;
  condition: {
    type: 'streak' | 'total' | 'habits_count';
    value: number;
  };
  isUnlocked: boolean;
  unlockedAt?: string;
}

// 系统徽章定义
export const SystemBadges: Omit<Badge, 'id' | 'isUnlocked' | 'unlockedAt'>[] = [
  {
    type: 'seedling',
    name: '新芽',
    description: '创建第一个习惯',
    icon: '🌱',
    condition: { type: 'habits_count', value: 1 },
  },
  {
    type: 'flame',
    name: '火焰',
    description: '连续打卡7天',
    icon: '🔥',
    condition: { type: 'streak', value: 7 },
  },
  {
    type: 'star',
    name: '明星',
    description: '连续打卡30天',
    icon: '⭐',
    condition: { type: 'streak', value: 30 },
  },
  {
    type: 'crown',
    name: '王者',
    description: '连续打卡100天',
    icon: '👑',
    condition: { type: 'streak', value: 100 },
  },
  {
    type: 'diamond',
    name: '钻石',
    description: '累计打卡500次',
    icon: '💎',
    condition: { type: 'total', value: 500 },
  },
  {
    type: 'rocket',
    name: '火箭',
    description: '累计打卡1000次',
    icon: '🚀',
    condition: { type: 'total', value: 1000 },
  },
];

// 用户信息
export interface User {
  id: string;
  nickname?: string;
  avatar?: string;
  wechatOpenId?: string;
  createdAt: string;
  lastSyncAt?: string;
}

// 日期打卡状态
export interface DayStatus {
  date: string;
  totalHabits: number;
  completedHabits: number;
  status: 'complete' | 'partial' | 'none' | 'missed';
}

// 统计数据
export interface Statistics {
  totalHabits: number;
  activeHabits: number;
  totalCheckins: number;
  currentOverallStreak: number;
  longestOverallStreak: number;
  totalOverachievedAmount: number; // 总超额完成数量
  averageCompletionRate: number;   // 平均完成率
  bestDay: string | null;          // 最佳打卡日
  weeklyData: {
    day: string;
    completionRate: number;
  }[];
  monthlyData: {
    month: string;
    completionRate: number;
  }[];
}

// ============ 新增功能类型定义 ============

// 弹性目标设置
export interface FlexibleGoal {
  minGoal: number;      // 最低目标（保持连续记录）
  recommendedGoal: number; // 推荐目标
  maxGoal?: number;     // 最高目标（可选）
}

// 习惯链关系
export interface HabitChain {
  id: string;
  name: string;         // 习惯链名称，如"早晨例程"
  habitIds: string[];   // 按顺序排列的习惯ID
  createdAt: string;
}

// 每日反思记录
export interface DailyReflection {
  id: string;
  date: string;         // YYYY-MM-DD
  satisfiedHabitId?: string;  // 最满意的习惯
  difficulty?: string;   // 遇到的困难
  solution?: string;     // 解决办法
  tomorrowPlan?: string; // 明天计划
  mood?: 'great' | 'good' | 'okay' | 'bad' | 'terrible';
  createdAt: string;
}

// 激励语
export interface MotivationalQuote {
  id: string;
  text: string;
  author?: string;
  category: 'morning' | 'encouragement' | 'persistence' | 'achievement';
}

// 激励语库
export const MotivationalQuotes: MotivationalQuote[] = [
  // 早晨激励
  { id: 'm1', text: '每一个早晨都是新的开始，把握今天！', category: 'morning' },
  { id: 'm2', text: '今天的努力，是明天的礼物。', category: 'morning' },
  { id: 'm3', text: '美好的一天从一个小习惯开始。', category: 'morning' },
  { id: 'm4', text: '醒来就是最好的时机，开始行动吧！', category: 'morning' },
  { id: 'm5', text: '昨天的你会羡慕今天坚持的你。', category: 'morning' },
  // 鼓励类
  { id: 'e1', text: '不要追求完美，追求进步。', category: 'encouragement' },
  { id: 'e2', text: '小步前进也是前进。', category: 'encouragement' },
  { id: 'e3', text: '你比想象中更强大。', category: 'encouragement' },
  { id: 'e4', text: '每一次尝试都是成功的一部分。', category: 'encouragement' },
  { id: 'e5', text: '相信过程，结果自然会来。', category: 'encouragement' },
  // 坚持类
  { id: 'p1', text: '坚持不是因为容易，而是因为值得。', category: 'persistence' },
  { id: 'p2', text: '习惯决定命运，小事成就大事。', category: 'persistence' },
  { id: 'p3', text: '滴水穿石，非一日之功。', category: 'persistence' },
  { id: 'p4', text: '成功的秘诀就是每天都比昨天好一点。', category: 'persistence' },
  { id: 'p5', text: '21天养成习惯，66天巩固习惯。', category: 'persistence' },
  // 成就类
  { id: 'a1', text: '你已经迈出了最难的那一步！', category: 'achievement' },
  { id: 'a2', text: '坚持到现在，你已经超越了大多数人。', category: 'achievement' },
  { id: 'a3', text: '每一天的坚持都在改变你的未来。', category: 'achievement' },
  { id: 'a4', text: '今天的坚持，是未来的感谢。', category: 'achievement' },
  { id: 'a5', text: '看看你走了多远，为自己骄傲吧！', category: 'achievement' },
];

// 扩展徽章类型
export type ExtendedBadgeType =
  | 'seedling'    // 🌱 新芽 - 创建第一个习惯
  | 'flame'       // 🔥 火焰 - 连续7天
  | 'star'        // ⭐ 明星 - 连续30天
  | 'crown'       // 👑 王者 - 连续100天
  | 'diamond'     // 💎 钻石 - 累计500次
  | 'rocket'      // 🚀 火箭 - 累计1000次
  // 新增徽章
  | 'early_bird'  // 🐦 早鸟 - 连续7天6点前完成
  | 'night_owl'   // 🦉 夜猫 - 连续7天22点后打卡
  | 'perfect_week' // ✨ 完美周 - 连续7天全勤
  | 'perfect_month' // 🌟 完美月 - 连续30天全勤
  | 'overachiever' // 💪 努力者 - 累计超额100次
  | 'champion'    // 🏆 卷王 - 累计超额500次
  | 'phoenix'     // 🔄 复活者 - 断链后恢复7天连续
  | 'multi_tasker' // 🎯 全能 - 同时保持3个7天习惯
  | 'habit_master' // 📚 习惯大师 - 创建10个习惯
  | 'week_warrior' // ⚔️ 周战士 - 累计打卡50次
  | 'month_hero'  // 🦸 月英雄 - 一个月内打卡200次
  | 'streak_saver' // 🛡️ 守护者 - 使用补打卡保持连续
  | 'chain_builder' // 🔗 链接者 - 创建第一个习惯链
  | 'reflector';   // 🪞 反思者 - 完成7次晚间反思

// 扩展系统徽章定义
export const ExtendedSystemBadges: Omit<Badge, 'id' | 'isUnlocked' | 'unlockedAt'>[] = [
  // 原有徽章
  { type: 'seedling', name: '新芽', description: '创建第一个习惯', icon: '🌱', condition: { type: 'habits_count', value: 1 } },
  { type: 'flame', name: '火焰', description: '连续打卡7天', icon: '🔥', condition: { type: 'streak', value: 7 } },
  { type: 'star', name: '明星', description: '连续打卡30天', icon: '⭐', condition: { type: 'streak', value: 30 } },
  { type: 'crown', name: '王者', description: '连续打卡100天', icon: '👑', condition: { type: 'streak', value: 100 } },
  { type: 'diamond', name: '钻石', description: '累计打卡500次', icon: '💎', condition: { type: 'total', value: 500 } },
  { type: 'rocket', name: '火箭', description: '累计打卡1000次', icon: '🚀', condition: { type: 'total', value: 1000 } },
  // 新增徽章
  { type: 'early_bird' as any, name: '早鸟', description: '连续7天6点前完成', icon: '🐦', condition: { type: 'streak', value: 7 } },
  { type: 'night_owl' as any, name: '夜猫', description: '连续7天22点后打卡', icon: '🦉', condition: { type: 'streak', value: 7 } },
  { type: 'perfect_week' as any, name: '完美周', description: '连续7天全勤', icon: '✨', condition: { type: 'streak', value: 7 } },
  { type: 'perfect_month' as any, name: '完美月', description: '连续30天全勤', icon: '🌟', condition: { type: 'streak', value: 30 } },
  { type: 'overachiever' as any, name: '努力者', description: '累计超额完成100次', icon: '💪', condition: { type: 'total', value: 100 } },
  { type: 'champion' as any, name: '卷王', description: '累计超额完成500次', icon: '🏆', condition: { type: 'total', value: 500 } },
  { type: 'phoenix' as any, name: '复活者', description: '断链后恢复7天连续', icon: '🔄', condition: { type: 'streak', value: 7 } },
  { type: 'multi_tasker' as any, name: '全能', description: '同时保持3个7天习惯', icon: '🎯', condition: { type: 'habits_count', value: 3 } },
  { type: 'habit_master' as any, name: '习惯大师', description: '创建10个习惯', icon: '📚', condition: { type: 'habits_count', value: 10 } },
  { type: 'week_warrior' as any, name: '周战士', description: '累计打卡50次', icon: '⚔️', condition: { type: 'total', value: 50 } },
  { type: 'month_hero' as any, name: '月英雄', description: '一个月内打卡200次', icon: '🦸', condition: { type: 'total', value: 200 } },
  { type: 'streak_saver' as any, name: '守护者', description: '使用补打卡保持连续', icon: '🛡️', condition: { type: 'total', value: 1 } },
  { type: 'chain_builder' as any, name: '链接者', description: '创建第一个习惯链', icon: '🔗', condition: { type: 'habits_count', value: 1 } },
  { type: 'reflector' as any, name: '反思者', description: '完成7次晚间反思', icon: '🪞', condition: { type: 'total', value: 7 } },
];

// 智能洞察类型
export interface HabitInsight {
  habitId: string;
  habitName: string;
  healthScore: number;      // 0-100 习惯健康度
  trend: 'improving' | 'stable' | 'declining';
  riskLevel: 'low' | 'medium' | 'high';
  suggestions: string[];
}

// 每周报告
export interface WeeklyReport {
  id: string;
  weekStartDate: string;   // YYYY-MM-DD
  weekEndDate: string;
  totalCheckins: number;
  completionRate: number;
  bestHabitId?: string;
  worstHabitId?: string;
  highlights: string[];
  improvements: string[];
  createdAt: string;
}
