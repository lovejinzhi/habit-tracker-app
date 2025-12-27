import React, { useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Animated,
    Alert,
} from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, FontSizes, Spacing, BorderRadius } from '../theme/colors';
import type { Habit, CheckinRecord } from '../types';
import { UnitLabels } from '../types';

interface HabitCardProps {
    habit: Habit;
    todayCheckin?: CheckinRecord;
    onPress: () => void;
    onLongPress: () => void;
    onCheckin: () => void;
    onEdit?: () => void;
}

export const HabitCard: React.FC<HabitCardProps> = ({
    habit,
    todayCheckin,
    onPress,
    onLongPress,
    onCheckin,
    onEdit,
}) => {
    const swipeableRef = useRef<Swipeable>(null);

    const completedAmount = todayCheckin?.completedAmount || 0;
    const progress = Math.min(completedAmount / habit.minGoal, 1);
    const isCompleted = completedAmount >= habit.minGoal;
    const isOverachieved = completedAmount > habit.minGoal;

    const unitLabel = habit.customUnit || UnitLabels[habit.unit] || '';

    // 计算弹性目标状态
    const flexibleGoal = habit.flexibleGoal;
    const hasFlexibleGoal = flexibleGoal && flexibleGoal.minGoal !== flexibleGoal.recommendedGoal;
    const minGoalMet = flexibleGoal ? completedAmount >= flexibleGoal.minGoal : isCompleted;
    const recommendedGoalMet = flexibleGoal ? completedAmount >= flexibleGoal.recommendedGoal : isCompleted;

    // 左滑显示编辑按钮
    const renderLeftActions = (
        progress: Animated.AnimatedInterpolation<number>,
        dragX: Animated.AnimatedInterpolation<number>
    ) => {
        const scale = dragX.interpolate({
            inputRange: [0, 80],
            outputRange: [0, 1],
            extrapolate: 'clamp',
        });

        return (
            <TouchableOpacity
                style={styles.leftAction}
                onPress={() => {
                    swipeableRef.current?.close();
                    onEdit?.();
                }}
            >
                <Animated.View style={[styles.actionContent, { transform: [{ scale }] }]}>
                    <Text style={styles.actionIcon}>✏️</Text>
                    <Text style={styles.actionText}>编辑</Text>
                </Animated.View>
            </TouchableOpacity>
        );
    };

    // 右滑显示快速打卡按钮
    const renderRightActions = (
        progress: Animated.AnimatedInterpolation<number>,
        dragX: Animated.AnimatedInterpolation<number>
    ) => {
        const scale = dragX.interpolate({
            inputRange: [-80, 0],
            outputRange: [1, 0],
            extrapolate: 'clamp',
        });

        return (
            <TouchableOpacity
                style={[
                    styles.rightAction,
                    isCompleted ? styles.rightActionCompleted : null,
                ]}
                onPress={() => {
                    swipeableRef.current?.close();
                    if (!isCompleted) {
                        onCheckin();
                    } else {
                        Alert.alert('已完成', '今日已完成该习惯，长按可记录超额完成');
                    }
                }}
            >
                <Animated.View style={[styles.actionContent, { transform: [{ scale }] }]}>
                    <Text style={styles.actionIcon}>{isCompleted ? '✓' : '✅'}</Text>
                    <Text style={styles.actionText}>{isCompleted ? '已完成' : '打卡'}</Text>
                </Animated.View>
            </TouchableOpacity>
        );
    };

    return (
        <Swipeable
            ref={swipeableRef}
            renderLeftActions={onEdit ? renderLeftActions : undefined}
            renderRightActions={renderRightActions}
            leftThreshold={40}
            rightThreshold={40}
            overshootLeft={false}
            overshootRight={false}
        >
            <TouchableOpacity
                onPress={onPress}
                onLongPress={onLongPress}
                activeOpacity={0.9}
                style={styles.container}
            >
                <LinearGradient
                    colors={
                        isCompleted
                            ? [Colors.primary.light, Colors.primary.main]
                            : [Colors.background.secondary, Colors.background.tertiary]
                    }
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.gradient}
                >
                    {/* 左侧图标 */}
                    <View style={[
                        styles.iconContainer,
                        isCompleted && styles.iconCompleted
                    ]}>
                        <Text style={styles.icon}>{habit.icon || '📌'}</Text>
                    </View>

                    {/* 中间内容 */}
                    <View style={styles.content}>
                        <View style={styles.nameRow}>
                            <Text style={[
                                styles.name,
                                isCompleted && styles.nameCompleted
                            ]}>
                                {habit.name}
                            </Text>
                            {/* 弹性目标标识 */}
                            {hasFlexibleGoal && (
                                <View style={[
                                    styles.flexibleBadge,
                                    minGoalMet && !recommendedGoalMet && styles.flexibleBadgeMin,
                                    recommendedGoalMet && styles.flexibleBadgeRecommended,
                                ]}>
                                    <Text style={styles.flexibleBadgeText}>
                                        {recommendedGoalMet ? '推荐' : (minGoalMet ? '最低' : '弹性')}
                                    </Text>
                                </View>
                            )}
                        </View>

                        <View style={styles.progressContainer}>
                            <View style={styles.progressBar}>
                                <View
                                    style={[
                                        styles.progressFill,
                                        { width: `${progress * 100}%` },
                                        isOverachieved && styles.progressOverachieved,
                                    ]}
                                />
                                {/* 弹性目标分割线 */}
                                {hasFlexibleGoal && flexibleGoal && (
                                    <View
                                        style={[
                                            styles.minGoalMarker,
                                            { left: `${(flexibleGoal.minGoal / habit.minGoal) * 100}%` }
                                        ]}
                                    />
                                )}
                            </View>
                            <Text style={[
                                styles.progressText,
                                isCompleted && styles.progressTextCompleted
                            ]}>
                                {completedAmount}/{habit.minGoal} {unitLabel}
                            </Text>
                        </View>

                        {/* 连续天数 */}
                        {habit.currentStreak > 0 && (
                            <View style={styles.streakContainer}>
                                <Text style={styles.streakIcon}>🔥</Text>
                                <Text style={[
                                    styles.streakText,
                                    isCompleted && styles.streakTextCompleted
                                ]}>
                                    连续 {habit.currentStreak} 天
                                </Text>
                            </View>
                        )}
                    </View>

                    {/* 右侧打卡按钮 */}
                    <TouchableOpacity
                        style={[
                            styles.checkinButton,
                            isCompleted && styles.checkinButtonCompleted,
                        ]}
                        onPress={onCheckin}
                        activeOpacity={0.7}
                    >
                        {isCompleted ? (
                            <Text style={styles.checkinIcon}>✓</Text>
                        ) : (
                            <Text style={styles.checkinIcon}>+</Text>
                        )}
                    </TouchableOpacity>
                </LinearGradient>
            </TouchableOpacity>

            {/* 滑动提示 - 首次使用时显示 */}
        </Swipeable>
    );
};

const styles = StyleSheet.create({
    container: {
        marginHorizontal: Spacing.lg,
        marginVertical: Spacing.sm,
        borderRadius: BorderRadius.xl,
        shadowColor: Colors.shadow.dark,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
        backgroundColor: Colors.background.primary,
    },
    gradient: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: Spacing.lg,
        borderRadius: BorderRadius.xl,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: BorderRadius.lg,
        backgroundColor: Colors.background.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: Spacing.md,
    },
    iconCompleted: {
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
    },
    icon: {
        fontSize: 24,
    },
    content: {
        flex: 1,
    },
    nameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.xs,
    },
    name: {
        fontSize: FontSizes.lg,
        fontWeight: '600',
        color: Colors.text.primary,
    },
    nameCompleted: {
        color: Colors.text.inverse,
    },
    flexibleBadge: {
        marginLeft: Spacing.sm,
        paddingHorizontal: Spacing.xs,
        paddingVertical: 2,
        borderRadius: BorderRadius.sm,
        backgroundColor: Colors.background.tertiary,
    },
    flexibleBadgeMin: {
        backgroundColor: Colors.accent.yellow + '40',
    },
    flexibleBadgeRecommended: {
        backgroundColor: Colors.primary.main + '40',
    },
    flexibleBadgeText: {
        fontSize: FontSizes.xs,
        color: Colors.text.secondary,
        fontWeight: '500',
    },
    progressContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    progressBar: {
        flex: 1,
        height: 6,
        backgroundColor: 'rgba(0, 0, 0, 0.1)',
        borderRadius: BorderRadius.full,
        marginRight: Spacing.sm,
        overflow: 'hidden',
        position: 'relative',
    },
    progressFill: {
        height: '100%',
        backgroundColor: Colors.primary.main,
        borderRadius: BorderRadius.full,
    },
    progressOverachieved: {
        backgroundColor: Colors.accent.yellow,
    },
    minGoalMarker: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        width: 2,
        backgroundColor: Colors.accent.orange,
    },
    progressText: {
        fontSize: FontSizes.sm,
        color: Colors.text.secondary,
        minWidth: 60,
    },
    progressTextCompleted: {
        color: 'rgba(255, 255, 255, 0.9)',
    },
    streakContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: Spacing.xs,
    },
    streakIcon: {
        fontSize: 12,
        marginRight: 4,
    },
    streakText: {
        fontSize: FontSizes.xs,
        color: Colors.accent.orange,
        fontWeight: '500',
    },
    streakTextCompleted: {
        color: 'rgba(255, 255, 255, 0.9)',
    },
    checkinButton: {
        width: 44,
        height: 44,
        borderRadius: BorderRadius.full,
        backgroundColor: Colors.primary.main,
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: Spacing.sm,
    },
    checkinButtonCompleted: {
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
    },
    checkinIcon: {
        fontSize: 20,
        color: Colors.text.inverse,
        fontWeight: 'bold',
    },
    // 滑动操作样式
    leftAction: {
        backgroundColor: Colors.secondary.main,
        justifyContent: 'center',
        alignItems: 'flex-end',
        paddingHorizontal: Spacing.lg,
        marginVertical: Spacing.sm,
        borderTopLeftRadius: BorderRadius.xl,
        borderBottomLeftRadius: BorderRadius.xl,
    },
    rightAction: {
        backgroundColor: Colors.primary.main,
        justifyContent: 'center',
        alignItems: 'flex-start',
        paddingHorizontal: Spacing.lg,
        marginVertical: Spacing.sm,
        borderTopRightRadius: BorderRadius.xl,
        borderBottomRightRadius: BorderRadius.xl,
    },
    rightActionCompleted: {
        backgroundColor: Colors.text.tertiary,
    },
    actionContent: {
        alignItems: 'center',
    },
    actionIcon: {
        fontSize: 20,
        marginBottom: 2,
    },
    actionText: {
        fontSize: FontSizes.xs,
        color: Colors.text.inverse,
        fontWeight: '500',
    },
});
