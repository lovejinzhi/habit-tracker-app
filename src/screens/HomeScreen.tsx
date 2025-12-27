import React, { useState, useCallback, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
    Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { format, getHours } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Swipeable } from 'react-native-gesture-handler';

import { Colors, FontSizes, Spacing, BorderRadius } from '../theme/colors';
import { HabitCard } from '../components/HabitCard';
import { AddHabitModal } from '../components/AddHabitModal';
import { CheckinModal } from '../components/CheckinModal';
import { EditHabitModal } from '../components/EditHabitModal';
import { ReflectionModal } from '../components/ReflectionModal';
import { ShareCardModal } from '../components/ShareCardModal';
import { useHabitStore } from '../store/habitStore';
import { MotivationalQuotes } from '../types';
import type { Habit } from '../types';
import type { RewardData } from '../components/AddHabitModal';

export const HomeScreen: React.FC = () => {
    const insets = useSafeAreaInsets();
    const [showAddModal, setShowAddModal] = useState(false);
    const [showCheckinModal, setShowCheckinModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showReflectionModal, setShowReflectionModal] = useState(false);
    const [showShareModal, setShowShareModal] = useState(false);
    const [selectedHabit, setSelectedHabit] = useState<Habit | null>(null);
    const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
    const [refreshing, setRefreshing] = useState(false);
    const [motivationalQuote, setMotivationalQuote] = useState('');

    const { habits, checkins, addHabit, addReward, deleteHabit, updateHabit, checkin, getTodayCheckins, getNextHabitInChain } = useHabitStore();

    const activeHabits = habits.filter(h => !h.isArchived);
    const todayCheckins = getTodayCheckins();
    const today = format(new Date(), 'yyyy年M月d日 EEEE', { locale: zhCN });
    const currentHour = getHours(new Date());

    // 计算今日完成情况
    const completedCount = activeHabits.filter(habit => {
        const habitCheckin = todayCheckins.find(c => c.habitId === habit.id);
        return habitCheckin && habitCheckin.completedAmount >= habit.minGoal;
    }).length;

    const isAllCompleted = completedCount === activeHabits.length && activeHabits.length > 0;
    const isEvening = currentHour >= 21;

    // 获取随机激励语
    useEffect(() => {
        const category = currentHour < 12 ? 'morning' :
            isAllCompleted ? 'achievement' : 'encouragement';
        const quotes = MotivationalQuotes.filter(q => q.category === category);
        const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
        setMotivationalQuote(randomQuote?.text || '每一天都是新的开始！');
    }, [currentHour, isAllCompleted]);

    // 获取需要特别关注的习惯（连续未完成的）
    const { getAllInsights } = useHabitStore.getState();
    const insights = getAllInsights();
    const riskHabits = insights.filter(i => i.riskLevel === 'high' || i.riskLevel === 'medium');
    const highRiskHabits = insights.filter(i => i.riskLevel === 'high');
    const needsAttention = highRiskHabits.length > 0;

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(() => setRefreshing(false), 500);
    }, []);

    const handleAddHabit = (habitData: any, rewardData?: RewardData) => {
        const newHabit = addHabit(habitData);
        if (rewardData && newHabit) {
            addReward(newHabit.id, {
                type: rewardData.type,
                condition: rewardData.condition,
                description: rewardData.description,
            });
        }
    };

    const handleCheckin = (habit: Habit) => {
        const habitCheckin = todayCheckins.find(c => c.habitId === habit.id);
        const currentAmount = habitCheckin?.completedAmount || 0;

        if (currentAmount < habit.minGoal) {
            // 快速打卡：完成剩余目标
            checkin(habit.id, habit.minGoal - currentAmount);

            // 检查是否有习惯链中的下一个习惯
            const nextHabit = getNextHabitInChain(habit.id);
            if (nextHabit) {
                setTimeout(() => {
                    Alert.alert(
                        '习惯链提示 🔗',
                        `"${habit.name}" 完成！接下来是 "${nextHabit.name}"`,
                        [
                            { text: '稍后', style: 'cancel' },
                            {
                                text: '立即打卡',
                                onPress: () => handleCheckin(nextHabit)
                            },
                        ]
                    );
                }, 500);
            }
        } else {
            // 已完成，打开超额记录
            setSelectedHabit(habit);
            setShowCheckinModal(true);
        }
    };

    const handleEditHabit = (habit: Habit) => {
        setEditingHabit(habit);
        setShowEditModal(true);
    };

    const handleSaveHabit = (habitId: string, updates: Partial<Habit>) => {
        updateHabit(habitId, updates);
        Alert.alert('成功', '习惯已更新');
    };

    const handleLongPress = (habit: Habit) => {
        Alert.alert(
            habit.name,
            '请选择操作',
            [
                {
                    text: '编辑习惯',
                    onPress: () => handleEditHabit(habit),
                },
                {
                    text: '记录超额',
                    onPress: () => {
                        setSelectedHabit(habit);
                        setShowCheckinModal(true);
                    },
                },
                {
                    text: '删除习惯',
                    style: 'destructive',
                    onPress: () => {
                        Alert.alert(
                            '确认删除',
                            `确定要删除"${habit.name}"吗？所有打卡记录也将被删除，此操作不可撤销。`,
                            [
                                { text: '取消', style: 'cancel' },
                                {
                                    text: '删除',
                                    style: 'destructive',
                                    onPress: () => deleteHabit(habit.id),
                                },
                            ]
                        );
                    },
                },
                { text: '取消', style: 'cancel' },
            ]
        );
    };

    const handleCheckinSubmit = (amount: number, note?: string) => {
        if (selectedHabit) {
            checkin(selectedHabit.id, amount, undefined, note);
        }
    };

    const getHabitCheckin = (habitId: string) => {
        return todayCheckins.find(c => c.habitId === habitId);
    };

    // 获取问候语
    const getGreeting = () => {
        if (currentHour < 6) return '夜深了';
        if (currentHour < 12) return '早上好';
        if (currentHour < 18) return '下午好';
        return '晚上好';
    };

    return (
        <View style={styles.container}>
            <StatusBar style="dark" />

            {/* 头部渐变区域 */}
            <LinearGradient
                colors={[Colors.primary.light + '40', Colors.background.primary]}
                style={[styles.headerGradient, { paddingTop: insets.top }]}
            >
                <View style={styles.header}>
                    <View>
                        <Text style={styles.greeting}>{getGreeting()}！</Text>
                        <Text style={styles.date}>{today}</Text>
                    </View>
                    <View style={styles.headerActions}>
                        {/* 分享按钮 */}
                        <TouchableOpacity
                            style={styles.headerButton}
                            onPress={() => setShowShareModal(true)}
                        >
                            <Text style={styles.headerButtonIcon}>📤</Text>
                        </TouchableOpacity>
                        {/* 完成统计 */}
                        <View style={styles.statsCircle}>
                            <Text style={styles.statsNumber}>{completedCount}/{activeHabits.length}</Text>
                            <Text style={styles.statsLabel}>已完成</Text>
                        </View>
                    </View>
                </View>

                {/* 激励语卡片 */}
                <View style={styles.motivationCard}>
                    <Text style={styles.motivationIcon}>
                        {isAllCompleted ? '🎉' : (currentHour < 12 ? '🌅' : '💪')}
                    </Text>
                    <View style={styles.motivationContent}>
                        <Text style={styles.motivationText}>
                            {isAllCompleted
                                ? '太棒了！今日习惯全部完成！'
                                : activeHabits.length === 0
                                    ? '添加你的第一个微习惯吧'
                                    : motivationalQuote}
                        </Text>
                    </View>
                </View>

                {/* 风险习惯警告 */}
                {needsAttention && (
                    <TouchableOpacity style={styles.riskBanner}>
                        <Text style={styles.riskIcon}>⚠️</Text>
                        <View style={styles.riskContent}>
                            <Text style={styles.riskTitle}>需要关注</Text>
                            <Text style={styles.riskText}>
                                {highRiskHabits.map(h => h.habitName).join('、')} 连续未完成
                            </Text>
                        </View>
                        <Text style={styles.riskArrow}>›</Text>
                    </TouchableOpacity>
                )}

                {/* 晚间反思入口 */}
                {isEvening && (
                    <TouchableOpacity
                        style={styles.reflectionBanner}
                        onPress={() => setShowReflectionModal(true)}
                    >
                        <LinearGradient
                            colors={['#667eea', '#764ba2']}
                            style={styles.reflectionGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                        >
                            <Text style={styles.reflectionIcon}>🌙</Text>
                            <View style={styles.reflectionContent}>
                                <Text style={styles.reflectionTitle}>晚间反思</Text>
                                <Text style={styles.reflectionHint}>记录今天的收获与感悟</Text>
                            </View>
                            <Text style={styles.reflectionArrow}>→</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                )}
            </LinearGradient>

            {/* 习惯列表 */}
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={Colors.primary.main}
                    />
                }
            >
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>今日习惯</Text>
                    <TouchableOpacity
                        style={styles.addButton}
                        onPress={() => setShowAddModal(true)}
                    >
                        <LinearGradient
                            colors={Colors.primary.gradient}
                            style={styles.addButtonGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            <Text style={styles.addButtonText}>+ 添加</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </View>

                {activeHabits.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyIcon}>🌱</Text>
                        <Text style={styles.emptyTitle}>还没有习惯</Text>
                        <Text style={styles.emptySubtitle}>
                            点击上方"添加"按钮{'\n'}创建你的第一个微习惯
                        </Text>
                        <TouchableOpacity
                            style={styles.emptyButton}
                            onPress={() => setShowAddModal(true)}
                        >
                            <Text style={styles.emptyButtonText}>立即创建</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    activeHabits.map((habit) => (
                        <HabitCard
                            key={habit.id}
                            habit={habit}
                            todayCheckin={getHabitCheckin(habit.id)}
                            onPress={() => { }}
                            onLongPress={() => handleLongPress(habit)}
                            onCheckin={() => handleCheckin(habit)}
                            onEdit={() => handleEditHabit(habit)}
                        />
                    ))
                )}

                <View style={styles.footer}>
                    <Text style={styles.footerText}>
                        👉 左滑编辑  |  右滑打卡  |  长按更多
                    </Text>
                </View>
            </ScrollView>

            {/* 浮动添加按钮 */}
            <TouchableOpacity
                style={[styles.fab, { bottom: insets.bottom + 80 }]}
                onPress={() => setShowAddModal(true)}
            >
                <LinearGradient
                    colors={Colors.primary.gradient}
                    style={styles.fabGradient}
                >
                    <Text style={styles.fabIcon}>+</Text>
                </LinearGradient>
            </TouchableOpacity>

            {/* 添加习惯模态框 */}
            <AddHabitModal
                visible={showAddModal}
                onClose={() => setShowAddModal(false)}
                onAdd={handleAddHabit}
            />

            {/* 打卡模态框 */}
            <CheckinModal
                visible={showCheckinModal}
                habit={selectedHabit}
                currentAmount={
                    selectedHabit
                        ? getHabitCheckin(selectedHabit.id)?.completedAmount || 0
                        : 0
                }
                onClose={() => {
                    setShowCheckinModal(false);
                    setSelectedHabit(null);
                }}
                onCheckin={handleCheckinSubmit}
            />

            {/* 编辑习惯模态框 */}
            <EditHabitModal
                visible={showEditModal}
                habit={editingHabit}
                onClose={() => {
                    setShowEditModal(false);
                    setEditingHabit(null);
                }}
                onSave={handleSaveHabit}
            />

            {/* 反思模态框 */}
            <ReflectionModal
                visible={showReflectionModal}
                onClose={() => setShowReflectionModal(false)}
            />

            {/* 分享卡片模态框 */}
            <ShareCardModal
                visible={showShareModal}
                onClose={() => setShowShareModal(false)}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background.primary,
    },
    headerGradient: {
        paddingHorizontal: Spacing.lg,
        paddingBottom: Spacing.lg,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: Spacing.md,
    },
    greeting: {
        fontSize: FontSizes.hero,
        fontWeight: '700',
        color: Colors.text.primary,
    },
    date: {
        fontSize: FontSizes.md,
        color: Colors.text.secondary,
        marginTop: Spacing.xs,
    },
    headerActions: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    headerButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: Colors.background.secondary,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: Spacing.sm,
    },
    headerButtonIcon: {
        fontSize: 18,
    },
    statsCircle: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: Colors.primary.main,
        justifyContent: 'center',
        alignItems: 'center',
    },
    statsNumber: {
        fontSize: FontSizes.lg,
        fontWeight: '700',
        color: Colors.text.inverse,
    },
    statsLabel: {
        fontSize: FontSizes.xs,
        color: Colors.text.inverse,
        opacity: 0.9,
    },
    motivationCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.background.secondary,
        padding: Spacing.md,
        borderRadius: BorderRadius.lg,
        marginTop: Spacing.lg,
    },
    motivationIcon: {
        fontSize: 24,
        marginRight: Spacing.sm,
    },
    motivationContent: {
        flex: 1,
    },
    motivationText: {
        fontSize: FontSizes.md,
        color: Colors.text.primary,
        fontWeight: '500',
    },
    reflectionBanner: {
        marginTop: Spacing.md,
        borderRadius: BorderRadius.lg,
        overflow: 'hidden',
    },
    reflectionGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: Spacing.md,
    },
    reflectionIcon: {
        fontSize: 24,
        marginRight: Spacing.sm,
    },
    reflectionContent: {
        flex: 1,
    },
    reflectionTitle: {
        fontSize: FontSizes.md,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    reflectionHint: {
        fontSize: FontSizes.sm,
        color: 'rgba(255, 255, 255, 0.8)',
    },
    reflectionArrow: {
        fontSize: FontSizes.xl,
        color: '#FFFFFF',
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 150,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
    },
    sectionTitle: {
        fontSize: FontSizes.xl,
        fontWeight: '600',
        color: Colors.text.primary,
    },
    addButton: {
        borderRadius: BorderRadius.full,
        overflow: 'hidden',
    },
    addButtonGradient: {
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.sm,
    },
    addButtonText: {
        fontSize: FontSizes.md,
        fontWeight: '600',
        color: Colors.text.inverse,
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: Spacing.xxxl * 2,
        paddingHorizontal: Spacing.xl,
    },
    emptyIcon: {
        fontSize: 64,
        marginBottom: Spacing.lg,
    },
    emptyTitle: {
        fontSize: FontSizes.xxl,
        fontWeight: '600',
        color: Colors.text.primary,
        marginBottom: Spacing.sm,
    },
    emptySubtitle: {
        fontSize: FontSizes.md,
        color: Colors.text.secondary,
        textAlign: 'center',
        lineHeight: 22,
    },
    emptyButton: {
        marginTop: Spacing.xl,
        backgroundColor: Colors.primary.main,
        paddingHorizontal: Spacing.xxl,
        paddingVertical: Spacing.md,
        borderRadius: BorderRadius.full,
    },
    emptyButtonText: {
        fontSize: FontSizes.lg,
        fontWeight: '600',
        color: Colors.text.inverse,
    },
    footer: {
        alignItems: 'center',
        paddingVertical: Spacing.xl,
    },
    footerText: {
        fontSize: FontSizes.sm,
        color: Colors.text.tertiary,
    },
    fab: {
        position: 'absolute',
        right: Spacing.lg,
        width: 56,
        height: 56,
        borderRadius: 28,
        shadowColor: Colors.primary.main,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    fabGradient: {
        width: '100%',
        height: '100%',
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
    },
    fabIcon: {
        fontSize: 28,
        color: Colors.text.inverse,
        fontWeight: '300',
    },
    // 风险警告样式
    riskBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.status.warning + '20',
        padding: Spacing.md,
        borderRadius: BorderRadius.lg,
        marginTop: Spacing.md,
        borderLeftWidth: 4,
        borderLeftColor: Colors.status.warning,
    },
    riskIcon: {
        fontSize: 20,
        marginRight: Spacing.sm,
    },
    riskContent: {
        flex: 1,
    },
    riskTitle: {
        fontSize: FontSizes.sm,
        fontWeight: '600',
        color: Colors.text.primary,
    },
    riskText: {
        fontSize: FontSizes.xs,
        color: Colors.text.secondary,
    },
    riskArrow: {
        fontSize: FontSizes.xl,
        color: Colors.text.tertiary,
    },
});
