import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, FontSizes, Spacing, BorderRadius } from '../theme/colors';
import { useHabitStore } from '../store/habitStore';

export const RewardsScreen: React.FC = () => {
    const insets = useSafeAreaInsets();
    const { habits, redeemReward } = useHabitStore();

    // 收集所有奖励
    const allRewards = habits.flatMap(habit =>
        habit.rewards.map(reward => ({
            ...reward,
            habitName: habit.name,
            habitIcon: habit.icon || '📌',
        }))
    );

    const unlockedRewards = allRewards.filter(r => r.isUnlocked && !r.isRedeemed);
    const redeemedRewards = allRewards.filter(r => r.isRedeemed);
    const lockedRewards = allRewards.filter(r => !r.isUnlocked);

    const handleRedeem = (rewardId: string) => {
        redeemReward(rewardId);
    };

    return (
        <ScrollView
            style={[styles.container, { paddingTop: insets.top }]}
            showsVerticalScrollIndicator={false}
        >
            {/* 头部 */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>奖励</Text>
                <Text style={styles.headerSubtitle}>
                    完成习惯目标，获得你设定的奖励
                </Text>
            </View>

            {/* 可兑换奖励 */}
            {unlockedRewards.length > 0 && (
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>🎁 可兑换</Text>
                        <View style={styles.countBadge}>
                            <Text style={styles.countText}>{unlockedRewards.length}</Text>
                        </View>
                    </View>

                    {unlockedRewards.map((reward) => (
                        <View key={reward.id} style={styles.rewardCard}>
                            <LinearGradient
                                colors={[Colors.accent.yellow + '30', Colors.accent.orange + '20']}
                                style={styles.rewardGradient}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                            >
                                <View style={styles.rewardHeader}>
                                    <Text style={styles.rewardHabitIcon}>{reward.habitIcon}</Text>
                                    <Text style={styles.rewardHabitName}>{reward.habitName}</Text>
                                </View>

                                <Text style={styles.rewardDescription}>{reward.description}</Text>

                                <View style={styles.rewardCondition}>
                                    <Text style={styles.conditionText}>
                                        {reward.type === 'streak'
                                            ? `连续打卡 ${reward.condition} 天`
                                            : `累计打卡 ${reward.condition} 次`
                                        }
                                    </Text>
                                </View>

                                <TouchableOpacity
                                    style={styles.redeemButton}
                                    onPress={() => handleRedeem(reward.id)}
                                >
                                    <Text style={styles.redeemButtonText}>立即兑换 🎉</Text>
                                </TouchableOpacity>
                            </LinearGradient>
                        </View>
                    ))}
                </View>
            )}

            {/* 已兑换奖励 */}
            {redeemedRewards.length > 0 && (
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>✅ 已兑换</Text>

                    {redeemedRewards.map((reward) => (
                        <View key={reward.id} style={[styles.rewardCard, styles.rewardCardRedeemed]}>
                            <View style={styles.rewardHeader}>
                                <Text style={styles.rewardHabitIcon}>{reward.habitIcon}</Text>
                                <Text style={styles.rewardHabitName}>{reward.habitName}</Text>
                                <View style={styles.redeemedBadge}>
                                    <Text style={styles.redeemedText}>已兑换</Text>
                                </View>
                            </View>
                            <Text style={styles.rewardDescription}>{reward.description}</Text>
                        </View>
                    ))}
                </View>
            )}

            {/* 待解锁奖励 */}
            {lockedRewards.length > 0 && (
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>🔒 待解锁</Text>

                    {lockedRewards.map((reward) => (
                        <View key={reward.id} style={[styles.rewardCard, styles.rewardCardLocked]}>
                            <View style={styles.rewardHeader}>
                                <Text style={styles.rewardHabitIcon}>{reward.habitIcon}</Text>
                                <Text style={styles.rewardHabitName}>{reward.habitName}</Text>
                            </View>
                            <Text style={[styles.rewardDescription, styles.lockedText]}>
                                {reward.description}
                            </Text>
                            <View style={styles.rewardCondition}>
                                <Text style={styles.conditionText}>
                                    {reward.type === 'streak'
                                        ? `连续打卡 ${reward.condition} 天解锁`
                                        : `累计打卡 ${reward.condition} 次解锁`
                                    }
                                </Text>
                            </View>
                        </View>
                    ))}
                </View>
            )}

            {/* 空状态 */}
            {allRewards.length === 0 && (
                <View style={styles.emptyState}>
                    <Text style={styles.emptyIcon}>🎁</Text>
                    <Text style={styles.emptyTitle}>还没有设置奖励</Text>
                    <Text style={styles.emptySubtitle}>
                        在添加习惯时可以设置奖励，{'\n'}
                        激励自己坚持下去
                    </Text>
                </View>
            )}

            {/* 提示 */}
            <View style={styles.tipCard}>
                <Text style={styles.tipIcon}>💡</Text>
                <Text style={styles.tipText}>
                    奖励设定技巧：选择真正想要的奖励，但要确保不会破坏习惯的积极影响。
                    例如：坚持运动7天后，奖励自己一件运动装备。
                </Text>
            </View>

            <View style={styles.footer} />
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background.primary,
    },
    header: {
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
    },
    headerTitle: {
        fontSize: FontSizes.title,
        fontWeight: '700',
        color: Colors.text.primary,
    },
    headerSubtitle: {
        fontSize: FontSizes.md,
        color: Colors.text.secondary,
        marginTop: Spacing.xs,
    },
    section: {
        paddingHorizontal: Spacing.lg,
        marginTop: Spacing.lg,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.md,
    },
    sectionTitle: {
        fontSize: FontSizes.xl,
        fontWeight: '600',
        color: Colors.text.primary,
        marginBottom: Spacing.md,
    },
    countBadge: {
        backgroundColor: Colors.accent.orange,
        borderRadius: BorderRadius.full,
        paddingHorizontal: Spacing.sm,
        paddingVertical: 2,
        marginLeft: Spacing.sm,
    },
    countText: {
        fontSize: FontSizes.sm,
        fontWeight: '600',
        color: Colors.text.inverse,
    },
    rewardCard: {
        borderRadius: BorderRadius.xl,
        marginBottom: Spacing.md,
        overflow: 'hidden',
    },
    rewardCardRedeemed: {
        backgroundColor: Colors.background.secondary,
        padding: Spacing.lg,
    },
    rewardCardLocked: {
        backgroundColor: Colors.background.tertiary,
        padding: Spacing.lg,
        opacity: 0.7,
    },
    rewardGradient: {
        padding: Spacing.lg,
    },
    rewardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.sm,
    },
    rewardHabitIcon: {
        fontSize: 24,
        marginRight: Spacing.sm,
    },
    rewardHabitName: {
        fontSize: FontSizes.md,
        color: Colors.text.secondary,
        flex: 1,
    },
    redeemedBadge: {
        backgroundColor: Colors.primary.light,
        borderRadius: BorderRadius.full,
        paddingHorizontal: Spacing.sm,
        paddingVertical: 2,
    },
    redeemedText: {
        fontSize: FontSizes.xs,
        color: Colors.primary.dark,
        fontWeight: '500',
    },
    rewardDescription: {
        fontSize: FontSizes.xl,
        fontWeight: '600',
        color: Colors.text.primary,
        marginBottom: Spacing.sm,
    },
    lockedText: {
        color: Colors.text.secondary,
    },
    rewardCondition: {
        backgroundColor: 'rgba(0, 0, 0, 0.05)',
        borderRadius: BorderRadius.md,
        padding: Spacing.sm,
        alignSelf: 'flex-start',
        marginBottom: Spacing.md,
    },
    conditionText: {
        fontSize: FontSizes.sm,
        color: Colors.text.secondary,
    },
    redeemButton: {
        backgroundColor: Colors.accent.yellow,
        borderRadius: BorderRadius.lg,
        paddingVertical: Spacing.md,
        alignItems: 'center',
    },
    redeemButtonText: {
        fontSize: FontSizes.lg,
        fontWeight: '600',
        color: Colors.text.primary,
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
    tipCard: {
        flexDirection: 'row',
        margin: Spacing.lg,
        padding: Spacing.md,
        backgroundColor: Colors.secondary.light + '30',
        borderRadius: BorderRadius.lg,
        borderLeftWidth: 4,
        borderLeftColor: Colors.secondary.main,
    },
    tipIcon: {
        fontSize: 20,
        marginRight: Spacing.sm,
    },
    tipText: {
        flex: 1,
        fontSize: FontSizes.sm,
        color: Colors.text.secondary,
        lineHeight: 20,
    },
    footer: {
        height: 120,
    },
});
