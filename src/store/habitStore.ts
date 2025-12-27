import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { format, isToday, parseISO, differenceInDays, startOfDay, subDays, getHours } from 'date-fns';
import type {
    Habit,
    CheckinRecord,
    Reward,
    Badge,
    DayStatus,
    Statistics,
    HabitChain,
    DailyReflection,
    HabitInsight,
    WeeklyReport,
    FlexibleGoal,
} from '../types';

// 生成 UUID - 使用可靠的内置方法
const generateId = (): string => {
    const timestamp = Date.now().toString(36);
    const randomPart = Math.random().toString(36).substring(2, 15);
    const randomPart2 = Math.random().toString(36).substring(2, 15);
    return `${timestamp}-${randomPart}-${randomPart2}`;
};

interface HabitState {
    // 数据
    habits: Habit[];
    checkins: CheckinRecord[];
    badges: Badge[];
    habitChains: HabitChain[];
    reflections: DailyReflection[];

    // 习惯操作
    addHabit: (habit: Omit<Habit, 'id' | 'createdAt' | 'updatedAt' | 'currentStreak' | 'longestStreak' | 'totalCheckins' | 'totalCompletedAmount' | 'isArchived' | 'rewards'> & { flexibleGoal?: FlexibleGoal }) => Habit;
    updateHabit: (id: string, updates: Partial<Habit>) => void;
    deleteHabit: (id: string) => void;
    archiveHabit: (id: string) => void;

    // 打卡操作
    checkin: (habitId: string, amount: number, date?: string, note?: string) => CheckinRecord | null;
    getCheckinsByHabit: (habitId: string) => CheckinRecord[];
    getCheckinsByDate: (date: string) => CheckinRecord[];
    getTodayCheckins: () => CheckinRecord[];

    // 奖励操作
    addReward: (habitId: string, reward: Omit<Reward, 'id' | 'habitId' | 'isUnlocked' | 'isRedeemed'>) => void;
    redeemReward: (rewardId: string) => void;

    // 习惯链操作
    addHabitChain: (name: string, habitIds: string[]) => HabitChain;
    updateHabitChain: (id: string, updates: Partial<HabitChain>) => void;
    deleteHabitChain: (id: string) => void;
    getNextHabitInChain: (currentHabitId: string) => Habit | null;

    // 反思操作
    addReflection: (reflection: Omit<DailyReflection, 'id' | 'createdAt'>) => DailyReflection;
    getTodayReflection: () => DailyReflection | null;
    getReflectionByDate: (date: string) => DailyReflection | null;

    // 智能洞察
    getHabitInsight: (habitId: string) => HabitInsight;
    getAllInsights: () => HabitInsight[];
    generateWeeklyReport: () => WeeklyReport;

    // 统计
    getHabitStats: (habitId: string) => { streak: number; total: number; totalAmount: number };
    getDayStatus: (date: string) => DayStatus;
    getStatistics: () => Statistics;

    // 徽章
    checkAndUnlockBadges: () => void;

    // 数据导入导出
    exportData: () => { habits: Habit[]; checkins: CheckinRecord[]; habitChains: HabitChain[]; reflections: DailyReflection[] };
    importData: (data: { habits: Habit[]; checkins: CheckinRecord[]; habitChains?: HabitChain[]; reflections?: DailyReflection[] }) => void;
}

export const useHabitStore = create<HabitState>()(
    persist(
        (set, get) => ({
            habits: [],
            checkins: [],
            badges: [],
            habitChains: [],
            reflections: [],

            addHabit: (habitData) => {
                const now = new Date().toISOString();
                const newHabit: Habit = {
                    ...habitData,
                    id: generateId(),
                    currentStreak: 0,
                    longestStreak: 0,
                    totalCheckins: 0,
                    totalCompletedAmount: 0,
                    isArchived: false,
                    rewards: [],
                    createdAt: now,
                    updatedAt: now,
                };

                set((state) => ({
                    habits: [...state.habits, newHabit],
                }));

                get().checkAndUnlockBadges();
                return newHabit;
            },

            updateHabit: (id, updates) => {
                set((state) => ({
                    habits: state.habits.map((habit) =>
                        habit.id === id
                            ? { ...habit, ...updates, updatedAt: new Date().toISOString() }
                            : habit
                    ),
                }));
            },

            deleteHabit: (id) => {
                set((state) => ({
                    habits: state.habits.filter((habit) => habit.id !== id),
                    checkins: state.checkins.filter((checkin) => checkin.habitId !== id),
                    habitChains: state.habitChains.map(chain => ({
                        ...chain,
                        habitIds: chain.habitIds.filter(hId => hId !== id)
                    })).filter(chain => chain.habitIds.length > 0),
                }));
            },

            archiveHabit: (id) => {
                set((state) => ({
                    habits: state.habits.map((habit) =>
                        habit.id === id
                            ? { ...habit, isArchived: true, updatedAt: new Date().toISOString() }
                            : habit
                    ),
                }));
            },

            checkin: (habitId, amount, date, note) => {
                const habit = get().habits.find((h) => h.id === habitId);
                if (!habit) return null;

                const checkinDate = date || format(new Date(), 'yyyy-MM-dd');
                const existingCheckin = get().checkins.find(
                    (c) => c.habitId === habitId && c.date === checkinDate
                );

                if (existingCheckin) {
                    const newAmount = existingCheckin.completedAmount + amount;
                    set((state) => ({
                        checkins: state.checkins.map((c) =>
                            c.id === existingCheckin.id
                                ? {
                                    ...c,
                                    completedAmount: newAmount,
                                    isOverachieved: newAmount > habit.minGoal,
                                    note: note || c.note,
                                }
                                : c
                        ),
                    }));

                    get().updateHabit(habitId, {
                        totalCompletedAmount: habit.totalCompletedAmount + amount,
                    });

                    return get().checkins.find((c) => c.id === existingCheckin.id) || null;
                }

                const newCheckin: CheckinRecord = {
                    id: generateId(),
                    habitId,
                    date: checkinDate,
                    completedAmount: amount,
                    targetAmount: habit.minGoal,
                    isOverachieved: amount > habit.minGoal,
                    createdAt: new Date().toISOString(),
                    note,
                };

                set((state) => ({
                    checkins: [...state.checkins, newCheckin],
                }));

                // 计算连续打卡天数
                const allCheckins = get().getCheckinsByHabit(habitId);
                const sortedDates = allCheckins
                    .filter((c) => c.completedAmount >= habit.minGoal)
                    .map((c) => c.date)
                    .sort()
                    .reverse();

                let streak = 0;
                const today = format(new Date(), 'yyyy-MM-dd');

                if (sortedDates[0] === today) {
                    streak = 1;
                    for (let i = 1; i < sortedDates.length; i++) {
                        const diff = differenceInDays(
                            parseISO(sortedDates[i - 1]),
                            parseISO(sortedDates[i])
                        );
                        if (diff === 1) {
                            streak++;
                        } else {
                            break;
                        }
                    }
                }

                get().updateHabit(habitId, {
                    currentStreak: streak,
                    longestStreak: Math.max(streak, habit.longestStreak),
                    totalCheckins: habit.totalCheckins + 1,
                    totalCompletedAmount: habit.totalCompletedAmount + amount,
                });

                get().checkAndUnlockBadges();

                // 检查奖励解锁
                const updatedHabit = get().habits.find((h) => h.id === habitId);
                if (updatedHabit) {
                    const updatedRewards = updatedHabit.rewards.map((reward) => {
                        if (reward.isUnlocked) return reward;

                        let shouldUnlock = false;
                        if (reward.type === 'streak' && updatedHabit.currentStreak >= reward.condition) {
                            shouldUnlock = true;
                        } else if (reward.type === 'total' && updatedHabit.totalCheckins >= reward.condition) {
                            shouldUnlock = true;
                        }

                        if (shouldUnlock) {
                            return { ...reward, isUnlocked: true, unlockedAt: new Date().toISOString() };
                        }
                        return reward;
                    });

                    get().updateHabit(habitId, { rewards: updatedRewards });
                }

                return newCheckin;
            },

            getCheckinsByHabit: (habitId) => {
                return get().checkins.filter((c) => c.habitId === habitId);
            },

            getCheckinsByDate: (date) => {
                return get().checkins.filter((c) => c.date === date);
            },

            getTodayCheckins: () => {
                const today = format(new Date(), 'yyyy-MM-dd');
                return get().checkins.filter((c) => c.date === today);
            },

            addReward: (habitId, rewardData) => {
                const newReward: Reward = {
                    ...rewardData,
                    id: generateId(),
                    habitId,
                    isUnlocked: false,
                    isRedeemed: false,
                };

                set((state) => ({
                    habits: state.habits.map((habit) =>
                        habit.id === habitId
                            ? { ...habit, rewards: [...habit.rewards, newReward] }
                            : habit
                    ),
                }));
            },

            redeemReward: (rewardId) => {
                set((state) => ({
                    habits: state.habits.map((habit) => ({
                        ...habit,
                        rewards: habit.rewards.map((reward) =>
                            reward.id === rewardId
                                ? { ...reward, isRedeemed: true, redeemedAt: new Date().toISOString() }
                                : reward
                        ),
                    })),
                }));
            },

            // 习惯链操作
            addHabitChain: (name, habitIds) => {
                const newChain: HabitChain = {
                    id: generateId(),
                    name,
                    habitIds,
                    createdAt: new Date().toISOString(),
                };

                set((state) => ({
                    habitChains: [...state.habitChains, newChain],
                }));

                return newChain;
            },

            updateHabitChain: (id, updates) => {
                set((state) => ({
                    habitChains: state.habitChains.map((chain) =>
                        chain.id === id ? { ...chain, ...updates } : chain
                    ),
                }));
            },

            deleteHabitChain: (id) => {
                set((state) => ({
                    habitChains: state.habitChains.filter((chain) => chain.id !== id),
                }));
            },

            getNextHabitInChain: (currentHabitId) => {
                const chains = get().habitChains;
                for (const chain of chains) {
                    const index = chain.habitIds.indexOf(currentHabitId);
                    if (index !== -1 && index < chain.habitIds.length - 1) {
                        const nextHabitId = chain.habitIds[index + 1];
                        return get().habits.find(h => h.id === nextHabitId) || null;
                    }
                }
                return null;
            },

            // 反思操作
            addReflection: (reflectionData) => {
                const newReflection: DailyReflection = {
                    ...reflectionData,
                    id: generateId(),
                    createdAt: new Date().toISOString(),
                };

                // 如果当天已有反思，则更新
                const existingIndex = get().reflections.findIndex(r => r.date === reflectionData.date);
                if (existingIndex !== -1) {
                    set((state) => ({
                        reflections: state.reflections.map((r, i) =>
                            i === existingIndex ? newReflection : r
                        ),
                    }));
                } else {
                    set((state) => ({
                        reflections: [...state.reflections, newReflection],
                    }));
                }

                return newReflection;
            },

            getTodayReflection: () => {
                const today = format(new Date(), 'yyyy-MM-dd');
                return get().reflections.find(r => r.date === today) || null;
            },

            getReflectionByDate: (date) => {
                return get().reflections.find(r => r.date === date) || null;
            },

            // 智能洞察
            getHabitInsight: (habitId) => {
                const habit = get().habits.find(h => h.id === habitId);
                if (!habit) {
                    return {
                        habitId,
                        habitName: '未知习惯',
                        healthScore: 0,
                        trend: 'stable' as const,
                        riskLevel: 'high' as const,
                        suggestions: ['习惯不存在'],
                    };
                }

                const checkins = get().getCheckinsByHabit(habitId);
                const last7Days: string[] = [];
                const last14Days: string[] = [];

                for (let i = 0; i < 7; i++) {
                    last7Days.push(format(subDays(new Date(), i), 'yyyy-MM-dd'));
                }
                for (let i = 0; i < 14; i++) {
                    last14Days.push(format(subDays(new Date(), i), 'yyyy-MM-dd'));
                }

                const recent7Checkins = checkins.filter(c => last7Days.includes(c.date) && c.completedAmount >= habit.minGoal);
                const recent14Checkins = checkins.filter(c => last14Days.includes(c.date) && c.completedAmount >= habit.minGoal);

                const weekCompletionRate = (recent7Checkins.length / 7) * 100;
                const prevWeekCompletionRate = ((recent14Checkins.length - recent7Checkins.length) / 7) * 100;

                // 计算健康度分数
                let healthScore = Math.round(weekCompletionRate * 0.5 + habit.currentStreak * 2);
                healthScore = Math.min(100, Math.max(0, healthScore));

                // 判断趋势
                let trend: 'improving' | 'stable' | 'declining' = 'stable';
                if (weekCompletionRate > prevWeekCompletionRate + 15) {
                    trend = 'improving';
                } else if (weekCompletionRate < prevWeekCompletionRate - 15) {
                    trend = 'declining';
                }

                // 判断风险等级
                let riskLevel: 'low' | 'medium' | 'high' = 'low';
                if (weekCompletionRate < 30) {
                    riskLevel = 'high';
                } else if (weekCompletionRate < 60) {
                    riskLevel = 'medium';
                }

                // 生成建议
                const suggestions: string[] = [];
                if (riskLevel === 'high') {
                    suggestions.push('尝试降低目标，让习惯更容易完成');
                    suggestions.push('设置更明确的触发场景');
                }
                if (trend === 'declining') {
                    suggestions.push('最近完成率有所下降，需要重新激励自己');
                    suggestions.push('考虑设置新的奖励来增加动力');
                }
                if (habit.currentStreak === 0) {
                    suggestions.push('今天是重新开始的好机会！');
                }
                if (healthScore > 80) {
                    suggestions.push('表现优秀！继续保持');
                }
                if (suggestions.length === 0) {
                    suggestions.push('保持稳定的节奏，你做得很好');
                }

                return {
                    habitId,
                    habitName: habit.name,
                    healthScore,
                    trend,
                    riskLevel,
                    suggestions,
                };
            },

            getAllInsights: () => {
                const activeHabits = get().habits.filter(h => !h.isArchived);
                return activeHabits.map(h => get().getHabitInsight(h.id));
            },

            generateWeeklyReport: () => {
                const today = new Date();
                const weekStart = format(subDays(today, 6), 'yyyy-MM-dd');
                const weekEnd = format(today, 'yyyy-MM-dd');

                const last7Days: string[] = [];
                for (let i = 0; i < 7; i++) {
                    last7Days.push(format(subDays(today, i), 'yyyy-MM-dd'));
                }

                const weekCheckins = get().checkins.filter(c => last7Days.includes(c.date));
                const activeHabits = get().habits.filter(h => !h.isArchived);

                // 计算完成率
                let totalPossible = 0;
                let totalCompleted = 0;
                last7Days.forEach(date => {
                    const status = get().getDayStatus(date);
                    totalPossible += status.totalHabits;
                    totalCompleted += status.completedHabits;
                });
                const completionRate = totalPossible > 0 ? Math.round((totalCompleted / totalPossible) * 100) : 0;

                // 找出最佳和最差习惯
                const habitPerformance = activeHabits.map(h => {
                    const habitCheckins = weekCheckins.filter(c => c.habitId === h.id && c.completedAmount >= h.minGoal);
                    return { habitId: h.id, completions: habitCheckins.length };
                });

                habitPerformance.sort((a, b) => b.completions - a.completions);
                const bestHabitId = habitPerformance[0]?.habitId;
                const worstHabitId = habitPerformance[habitPerformance.length - 1]?.habitId;

                // 生成亮点
                const highlights: string[] = [];
                if (completionRate >= 80) {
                    highlights.push('本周完成率超过80%，表现优秀！');
                }
                if (weekCheckins.filter(c => c.isOverachieved).length > 0) {
                    highlights.push(`本周超额完成 ${weekCheckins.filter(c => c.isOverachieved).length} 次`);
                }
                const maxStreak = Math.max(...activeHabits.map(h => h.currentStreak), 0);
                if (maxStreak >= 7) {
                    highlights.push(`最长连续记录达到 ${maxStreak} 天`);
                }

                // 生成改进建议
                const improvements: string[] = [];
                if (completionRate < 50) {
                    improvements.push('下周尝试设置更小的目标');
                }
                const lowPerformingHabits = habitPerformance.filter(p => p.completions <= 2);
                if (lowPerformingHabits.length > 0) {
                    improvements.push('有些习惯完成率较低，考虑调整或暂时归档');
                }

                return {
                    id: generateId(),
                    weekStartDate: weekStart,
                    weekEndDate: weekEnd,
                    totalCheckins: weekCheckins.length,
                    completionRate,
                    bestHabitId,
                    worstHabitId,
                    highlights,
                    improvements,
                    createdAt: new Date().toISOString(),
                };
            },

            getHabitStats: (habitId) => {
                const habit = get().habits.find((h) => h.id === habitId);
                if (!habit) return { streak: 0, total: 0, totalAmount: 0 };

                return {
                    streak: habit.currentStreak,
                    total: habit.totalCheckins,
                    totalAmount: habit.totalCompletedAmount,
                };
            },

            getDayStatus: (date) => {
                const habits = get().habits.filter((h) => !h.isArchived);
                const checkins = get().getCheckinsByDate(date);
                const checkDateStr = date;

                const dayOfWeek = parseISO(date).getDay();
                const applicableHabits = habits.filter((habit) => {
                    const habitCreatedDate = format(parseISO(habit.createdAt), 'yyyy-MM-dd');
                    if (checkDateStr < habitCreatedDate) return false;

                    if (habit.frequency === 'daily') return true;
                    if (habit.frequency === 'weekdays') return dayOfWeek >= 1 && dayOfWeek <= 5;
                    if (habit.frequency === 'weekends') return dayOfWeek === 0 || dayOfWeek === 6;
                    if (habit.frequency === 'custom' && habit.customDays) {
                        return habit.customDays.includes(dayOfWeek);
                    }
                    return true;
                });

                const completedHabits = applicableHabits.filter((habit) => {
                    const checkin = checkins.find((c) => c.habitId === habit.id);
                    return checkin && checkin.completedAmount >= habit.minGoal;
                });

                let status: DayStatus['status'] = 'none';
                if (completedHabits.length === applicableHabits.length && applicableHabits.length > 0) {
                    status = 'complete';
                } else if (completedHabits.length > 0) {
                    status = 'partial';
                } else if (parseISO(date) < startOfDay(new Date()) && applicableHabits.length > 0) {
                    status = 'missed';
                }

                return {
                    date,
                    totalHabits: applicableHabits.length,
                    completedHabits: completedHabits.length,
                    status,
                };
            },

            getStatistics: () => {
                const habits = get().habits;
                const checkins = get().checkins;
                const activeHabits = habits.filter((h) => !h.isArchived);

                let totalOverachievedAmount = 0;
                checkins.forEach((checkin) => {
                    if (checkin.isOverachieved) {
                        totalOverachievedAmount += checkin.completedAmount - checkin.targetAmount;
                    }
                });

                const maxStreak = Math.max(...habits.map((h) => h.longestStreak), 0);
                const currentMaxStreak = Math.max(...habits.map((h) => h.currentStreak), 0);

                const last30Days: string[] = [];
                for (let i = 0; i < 30; i++) {
                    const date = new Date();
                    date.setDate(date.getDate() - i);
                    last30Days.push(format(date, 'yyyy-MM-dd'));
                }

                let totalPossible = 0;
                let totalCompleted = 0;
                last30Days.forEach((date) => {
                    const status = get().getDayStatus(date);
                    totalPossible += status.totalHabits;
                    totalCompleted += status.completedHabits;
                });

                const averageCompletionRate = totalPossible > 0
                    ? Math.round((totalCompleted / totalPossible) * 100)
                    : 0;

                const dayStats: Record<string, { total: number; completed: number }> = {};
                checkins.forEach((checkin) => {
                    const dayOfWeek = format(parseISO(checkin.date), 'EEEE');
                    if (!dayStats[dayOfWeek]) {
                        dayStats[dayOfWeek] = { total: 0, completed: 0 };
                    }
                    dayStats[dayOfWeek].total++;
                    if (checkin.completedAmount >= checkin.targetAmount) {
                        dayStats[dayOfWeek].completed++;
                    }
                });

                let bestDay: string | null = null;
                let bestRate = 0;
                Object.entries(dayStats).forEach(([day, stats]) => {
                    const rate = stats.total > 0 ? stats.completed / stats.total : 0;
                    if (rate > bestRate) {
                        bestRate = rate;
                        bestDay = day;
                    }
                });

                return {
                    totalHabits: habits.length,
                    activeHabits: activeHabits.length,
                    totalCheckins: checkins.length,
                    currentOverallStreak: currentMaxStreak,
                    longestOverallStreak: maxStreak,
                    totalOverachievedAmount,
                    averageCompletionRate,
                    bestDay,
                    weeklyData: [],
                    monthlyData: [],
                };
            },

            checkAndUnlockBadges: () => {
                // 徽章解锁逻辑可根据 ExtendedSystemBadges 进行扩展
            },

            // 数据导入导出
            exportData: () => {
                return {
                    habits: get().habits,
                    checkins: get().checkins,
                    habitChains: get().habitChains,
                    reflections: get().reflections,
                };
            },

            importData: (data) => {
                set({
                    habits: data.habits || [],
                    checkins: data.checkins || [],
                    habitChains: data.habitChains || [],
                    reflections: data.reflections || [],
                });
            },
        }),
        {
            name: 'habit-storage',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);
