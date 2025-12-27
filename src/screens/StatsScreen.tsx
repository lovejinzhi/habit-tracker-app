import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Dimensions,
    TouchableOpacity,
    Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, FontSizes, Spacing, BorderRadius } from '../theme/colors';
import { useHabitStore } from '../store/habitStore';
import { UnitLabels, ExtendedSystemBadges } from '../types';

const { width } = Dimensions.get('window');

export const StatsScreen: React.FC = () => {
    const insets = useSafeAreaInsets();
    const { habits, checkins, getStatistics, getAllInsights, generateWeeklyReport } = useHabitStore();
    const [showWeeklyReport, setShowWeeklyReport] = useState(false);

    const stats = getStatistics();
    const insights = getAllInsights();
    const activeHabits = habits.filter(h => !h.isArchived);

    // 计算总超额完成数量
    const totalOverachieved = checkins.reduce((acc, c) => {
        if (c.isOverachieved) {
            return acc + (c.completedAmount - c.targetAmount);
        }
        return acc;
    }, 0);

    // 获取每周报告
    const weeklyReport = generateWeeklyReport();

    // 获取风险习惯
    const riskHabits = insights.filter(i => i.riskLevel === 'high');

    return (
        <ScrollView
            style={[styles.container, { paddingTop: insets.top }]}
            showsVerticalScrollIndicator={false}
        >
            {/* 头部 */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>统计</Text>
                <TouchableOpacity
                    style={styles.reportButton}
                    onPress={() => setShowWeeklyReport(true)}
                >
                    <Text style={styles.reportButtonText}>📊 周报</Text>
                </TouchableOpacity>
            </View>

            {/* 总览卡片 */}
            <LinearGradient
                colors={Colors.primary.gradient}
                style={styles.overviewCard}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            >
                <View style={styles.overviewRow}>
                    <View style={styles.overviewItem}>
                        <Text style={styles.overviewNumber}>{stats.totalCheckins}</Text>
                        <Text style={styles.overviewLabel}>总打卡次数</Text>
                    </View>
                    <View style={styles.overviewDivider} />
                    <View style={styles.overviewItem}>
                        <Text style={styles.overviewNumber}>{stats.currentOverallStreak}</Text>
                        <Text style={styles.overviewLabel}>当前连续天数</Text>
                    </View>
                    <View style={styles.overviewDivider} />
                    <View style={styles.overviewItem}>
                        <Text style={styles.overviewNumber}>{stats.longestOverallStreak}</Text>
                        <Text style={styles.overviewLabel}>最长连续天数</Text>
                    </View>
                </View>
            </LinearGradient>

            {/* 智能洞察 */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>🧠 智能洞察</Text>

                {riskHabits.length > 0 && (
                    <View style={styles.riskCard}>
                        <Text style={styles.riskIcon}>⚠️</Text>
                        <View style={styles.riskContent}>
                            <Text style={styles.riskTitle}>需要关注的习惯</Text>
                            <Text style={styles.riskText}>
                                {riskHabits.map(h => h.habitName).join('、')} 完成率较低
                            </Text>
                        </View>
                    </View>
                )}

                <View style={styles.insightsGrid}>
                    {insights.slice(0, 4).map((insight) => (
                        <View key={insight.habitId} style={styles.insightCard}>
                            <View style={styles.insightHeader}>
                                <Text style={styles.insightName} numberOfLines={1}>
                                    {insight.habitName}
                                </Text>
                                <View style={[
                                    styles.trendBadge,
                                    insight.trend === 'improving' && styles.trendImproving,
                                    insight.trend === 'declining' && styles.trendDeclining,
                                ]}>
                                    <Text style={styles.trendText}>
                                        {insight.trend === 'improving' ? '📈' :
                                            insight.trend === 'declining' ? '📉' : '➡️'}
                                    </Text>
                                </View>
                            </View>
                            <View style={styles.healthBar}>
                                <View style={[
                                    styles.healthFill,
                                    { width: `${insight.healthScore}%` },
                                    insight.healthScore > 70 && styles.healthGood,
                                    insight.healthScore <= 70 && insight.healthScore > 40 && styles.healthMedium,
                                    insight.healthScore <= 40 && styles.healthBad,
                                ]} />
                            </View>
                            <Text style={styles.healthScore}>健康度 {insight.healthScore}%</Text>
                            <Text style={styles.suggestion} numberOfLines={2}>
                                {insight.suggestions[0]}
                            </Text>
                        </View>
                    ))}
                </View>
            </View>

            {/* 详细统计 */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>📊 详细统计</Text>

                <View style={styles.statsGrid}>
                    <View style={styles.statsCard}>
                        <Text style={styles.statsIcon}>📊</Text>
                        <Text style={styles.statsValue}>{stats.averageCompletionRate}%</Text>
                        <Text style={styles.statsLabel}>完成率</Text>
                    </View>

                    <View style={styles.statsCard}>
                        <Text style={styles.statsIcon}>🎯</Text>
                        <Text style={styles.statsValue}>{stats.activeHabits}</Text>
                        <Text style={styles.statsLabel}>进行中习惯</Text>
                    </View>

                    <View style={[styles.statsCard, styles.statsCardHighlight]}>
                        <Text style={styles.statsIcon}>⭐</Text>
                        <Text style={[styles.statsValue, styles.statsValueHighlight]}>
                            {totalOverachieved}
                        </Text>
                        <Text style={styles.statsLabel}>超额完成总量</Text>
                    </View>

                    <View style={styles.statsCard}>
                        <Text style={styles.statsIcon}>📅</Text>
                        <Text style={styles.statsValue}>{stats.bestDay || '-'}</Text>
                        <Text style={styles.statsLabel}>最佳打卡日</Text>
                    </View>
                </View>
            </View>

            {/* 各习惯统计 */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>🏆 习惯排行</Text>

                {activeHabits.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyText}>还没有创建习惯</Text>
                    </View>
                ) : (
                    activeHabits
                        .sort((a, b) => b.totalCheckins - a.totalCheckins)
                        .map((habit, index) => {
                            const unitLabel = habit.customUnit || UnitLabels[habit.unit] || '';
                            const overachievedAmount = checkins
                                .filter(c => c.habitId === habit.id && c.isOverachieved)
                                .reduce((acc, c) => acc + (c.completedAmount - c.targetAmount), 0);

                            return (
                                <View key={habit.id} style={styles.habitRankItem}>
                                    <View style={styles.rankBadge}>
                                        <Text style={styles.rankNumber}>{index + 1}</Text>
                                    </View>

                                    <View style={styles.habitRankIcon}>
                                        <Text style={styles.habitIcon}>{habit.icon || '📌'}</Text>
                                    </View>

                                    <View style={styles.habitRankInfo}>
                                        <Text style={styles.habitRankName}>{habit.name}</Text>
                                        <View style={styles.habitRankStats}>
                                            <Text style={styles.habitRankStat}>
                                                🔥 {habit.currentStreak}天连续
                                            </Text>
                                            <Text style={styles.habitRankStat}>
                                                📈 {habit.totalCheckins}次
                                            </Text>
                                        </View>
                                    </View>

                                    <View style={styles.habitRankTotal}>
                                        <Text style={styles.habitRankTotalValue}>
                                            {habit.totalCompletedAmount}
                                        </Text>
                                        <Text style={styles.habitRankTotalUnit}>{unitLabel}</Text>
                                        {overachievedAmount > 0 && (
                                            <Text style={styles.overachievedBadge}>
                                                +{overachievedAmount}
                                            </Text>
                                        )}
                                    </View>
                                </View>
                            );
                        })
                )}
            </View>

            {/* 成就徽章 - 扩展版 */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>🎖️ 成就徽章</Text>

                <View style={styles.badgeGrid}>
                    {ExtendedSystemBadges.map((badge) => {
                        // 判断徽章是否解锁
                        let isUnlocked = false;
                        if (badge.condition.type === 'habits_count') {
                            isUnlocked = stats.totalHabits >= badge.condition.value;
                        } else if (badge.condition.type === 'streak') {
                            isUnlocked = stats.currentOverallStreak >= badge.condition.value;
                        } else if (badge.condition.type === 'total') {
                            isUnlocked = stats.totalCheckins >= badge.condition.value;
                        }

                        return (
                            <View
                                key={badge.type}
                                style={[styles.badge, isUnlocked && styles.badgeUnlocked]}
                            >
                                <Text style={styles.badgeIcon}>{badge.icon}</Text>
                                <Text style={styles.badgeName}>{badge.name}</Text>
                                <Text style={styles.badgeCondition}>{badge.description}</Text>
                            </View>
                        );
                    })}
                </View>
            </View>

            <View style={styles.footer} />

            {/* 每周报告弹窗 */}
            <Modal visible={showWeeklyReport} animationType="slide" presentationStyle="pageSheet">
                <View style={[styles.reportContainer, { paddingTop: insets.top }]}>
                    <View style={styles.reportHeader}>
                        <Text style={styles.reportTitle}>📊 每周报告</Text>
                        <TouchableOpacity onPress={() => setShowWeeklyReport(false)}>
                            <Text style={styles.reportClose}>关闭</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.reportContent}>
                        <View style={styles.reportPeriod}>
                            <Text style={styles.reportPeriodText}>
                                {weeklyReport.weekStartDate} ~ {weeklyReport.weekEndDate}
                            </Text>
                        </View>

                        <LinearGradient
                            colors={Colors.primary.gradient}
                            style={styles.reportOverview}
                        >
                            <View style={styles.reportStat}>
                                <Text style={styles.reportStatNumber}>{weeklyReport.totalCheckins}</Text>
                                <Text style={styles.reportStatLabel}>打卡次数</Text>
                            </View>
                            <View style={styles.reportStatDivider} />
                            <View style={styles.reportStat}>
                                <Text style={styles.reportStatNumber}>{weeklyReport.completionRate}%</Text>
                                <Text style={styles.reportStatLabel}>完成率</Text>
                            </View>
                        </LinearGradient>

                        {weeklyReport.highlights.length > 0 && (
                            <View style={styles.reportSection}>
                                <Text style={styles.reportSectionTitle}>✨ 本周亮点</Text>
                                {weeklyReport.highlights.map((h, i) => (
                                    <View key={i} style={styles.reportItem}>
                                        <Text style={styles.reportItemIcon}>•</Text>
                                        <Text style={styles.reportItemText}>{h}</Text>
                                    </View>
                                ))}
                            </View>
                        )}

                        {weeklyReport.improvements.length > 0 && (
                            <View style={styles.reportSection}>
                                <Text style={styles.reportSectionTitle}>💡 改进建议</Text>
                                {weeklyReport.improvements.map((i, idx) => (
                                    <View key={idx} style={styles.reportItem}>
                                        <Text style={styles.reportItemIcon}>•</Text>
                                        <Text style={styles.reportItemText}>{i}</Text>
                                    </View>
                                ))}
                            </View>
                        )}
                    </ScrollView>
                </View>
            </Modal>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background.primary,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
    },
    headerTitle: {
        fontSize: FontSizes.title,
        fontWeight: '700',
        color: Colors.text.primary,
    },
    reportButton: {
        backgroundColor: Colors.primary.light + '30',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.full,
    },
    reportButtonText: {
        fontSize: FontSizes.sm,
        fontWeight: '600',
        color: Colors.primary.main,
    },
    overviewCard: {
        marginHorizontal: Spacing.lg,
        borderRadius: BorderRadius.xl,
        padding: Spacing.lg,
    },
    overviewRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    overviewItem: {
        flex: 1,
        alignItems: 'center',
    },
    overviewDivider: {
        width: 1,
        height: 40,
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
    },
    overviewNumber: {
        fontSize: FontSizes.title,
        fontWeight: '700',
        color: Colors.text.inverse,
    },
    overviewLabel: {
        fontSize: FontSizes.sm,
        color: Colors.text.inverse,
        opacity: 0.9,
        marginTop: Spacing.xs,
    },
    section: {
        paddingHorizontal: Spacing.lg,
        marginTop: Spacing.xl,
    },
    sectionTitle: {
        fontSize: FontSizes.xl,
        fontWeight: '600',
        color: Colors.text.primary,
        marginBottom: Spacing.md,
    },
    riskCard: {
        flexDirection: 'row',
        backgroundColor: Colors.status.error + '15',
        padding: Spacing.md,
        borderRadius: BorderRadius.lg,
        marginBottom: Spacing.md,
        borderLeftWidth: 4,
        borderLeftColor: Colors.status.error,
    },
    riskIcon: {
        fontSize: 24,
        marginRight: Spacing.sm,
    },
    riskContent: {
        flex: 1,
    },
    riskTitle: {
        fontSize: FontSizes.md,
        fontWeight: '600',
        color: Colors.text.primary,
    },
    riskText: {
        fontSize: FontSizes.sm,
        color: Colors.text.secondary,
        marginTop: 2,
    },
    insightsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.sm,
    },
    insightCard: {
        width: (width - Spacing.lg * 2 - Spacing.sm) / 2,
        backgroundColor: Colors.background.secondary,
        borderRadius: BorderRadius.lg,
        padding: Spacing.md,
    },
    insightHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.sm,
    },
    insightName: {
        fontSize: FontSizes.md,
        fontWeight: '600',
        color: Colors.text.primary,
        flex: 1,
    },
    trendBadge: {
        paddingHorizontal: Spacing.xs,
        paddingVertical: 2,
        borderRadius: BorderRadius.sm,
        backgroundColor: Colors.background.tertiary,
    },
    trendImproving: {
        backgroundColor: Colors.calendar.complete + '30',
    },
    trendDeclining: {
        backgroundColor: Colors.status.error + '30',
    },
    trendText: {
        fontSize: 12,
    },
    healthBar: {
        height: 6,
        backgroundColor: Colors.background.tertiary,
        borderRadius: 3,
        overflow: 'hidden',
    },
    healthFill: {
        height: '100%',
        borderRadius: 3,
    },
    healthGood: {
        backgroundColor: Colors.calendar.complete,
    },
    healthMedium: {
        backgroundColor: Colors.calendar.partial,
    },
    healthBad: {
        backgroundColor: Colors.calendar.missed,
    },
    healthScore: {
        fontSize: FontSizes.xs,
        color: Colors.text.secondary,
        marginTop: Spacing.xs,
    },
    suggestion: {
        fontSize: FontSizes.xs,
        color: Colors.text.tertiary,
        marginTop: Spacing.xs,
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.md,
    },
    statsCard: {
        width: (width - Spacing.lg * 2 - Spacing.md) / 2,
        backgroundColor: Colors.background.secondary,
        borderRadius: BorderRadius.lg,
        padding: Spacing.lg,
        alignItems: 'center',
    },
    statsCardHighlight: {
        backgroundColor: Colors.accent.yellow + '20',
        borderWidth: 1,
        borderColor: Colors.accent.yellow,
    },
    statsIcon: {
        fontSize: 28,
        marginBottom: Spacing.sm,
    },
    statsValue: {
        fontSize: FontSizes.xxl,
        fontWeight: '700',
        color: Colors.text.primary,
    },
    statsValueHighlight: {
        color: Colors.accent.orange,
    },
    statsLabel: {
        fontSize: FontSizes.sm,
        color: Colors.text.secondary,
        marginTop: Spacing.xs,
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: Spacing.xxl,
    },
    emptyText: {
        fontSize: FontSizes.md,
        color: Colors.text.tertiary,
    },
    habitRankItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.background.secondary,
        borderRadius: BorderRadius.lg,
        padding: Spacing.md,
        marginBottom: Spacing.sm,
    },
    rankBadge: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: Colors.primary.main,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: Spacing.sm,
    },
    rankNumber: {
        fontSize: FontSizes.sm,
        fontWeight: '600',
        color: Colors.text.inverse,
    },
    habitRankIcon: {
        width: 40,
        height: 40,
        borderRadius: BorderRadius.md,
        backgroundColor: Colors.background.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: Spacing.md,
    },
    habitIcon: {
        fontSize: 20,
    },
    habitRankInfo: {
        flex: 1,
    },
    habitRankName: {
        fontSize: FontSizes.md,
        fontWeight: '500',
        color: Colors.text.primary,
    },
    habitRankStats: {
        flexDirection: 'row',
        marginTop: 4,
    },
    habitRankStat: {
        fontSize: FontSizes.xs,
        color: Colors.text.secondary,
        marginRight: Spacing.md,
    },
    habitRankTotal: {
        alignItems: 'flex-end',
    },
    habitRankTotalValue: {
        fontSize: FontSizes.xl,
        fontWeight: '700',
        color: Colors.primary.main,
    },
    habitRankTotalUnit: {
        fontSize: FontSizes.xs,
        color: Colors.text.secondary,
    },
    overachievedBadge: {
        fontSize: FontSizes.xs,
        color: Colors.accent.orange,
        fontWeight: '500',
        marginTop: 2,
    },
    badgeGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.sm,
    },
    badge: {
        width: (width - Spacing.lg * 2 - Spacing.sm * 2) / 3,
        backgroundColor: Colors.background.tertiary,
        borderRadius: BorderRadius.lg,
        padding: Spacing.sm,
        alignItems: 'center',
        opacity: 0.5,
    },
    badgeUnlocked: {
        opacity: 1,
        backgroundColor: Colors.background.secondary,
        borderWidth: 1,
        borderColor: Colors.primary.light,
    },
    badgeIcon: {
        fontSize: 28,
        marginBottom: Spacing.xs,
    },
    badgeName: {
        fontSize: FontSizes.sm,
        fontWeight: '600',
        color: Colors.text.primary,
    },
    badgeCondition: {
        fontSize: FontSizes.xs,
        color: Colors.text.secondary,
        marginTop: 2,
        textAlign: 'center',
    },
    footer: {
        height: 120,
    },
    // 周报样式
    reportContainer: {
        flex: 1,
        backgroundColor: Colors.background.primary,
    },
    reportHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border.light,
    },
    reportTitle: {
        fontSize: FontSizes.xl,
        fontWeight: '600',
        color: Colors.text.primary,
    },
    reportClose: {
        fontSize: FontSizes.md,
        color: Colors.primary.main,
    },
    reportContent: {
        flex: 1,
        padding: Spacing.lg,
    },
    reportPeriod: {
        alignItems: 'center',
        marginBottom: Spacing.lg,
    },
    reportPeriodText: {
        fontSize: FontSizes.md,
        color: Colors.text.secondary,
    },
    reportOverview: {
        flexDirection: 'row',
        borderRadius: BorderRadius.xl,
        padding: Spacing.lg,
        marginBottom: Spacing.xl,
    },
    reportStat: {
        flex: 1,
        alignItems: 'center',
    },
    reportStatDivider: {
        width: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
    },
    reportStatNumber: {
        fontSize: 36,
        fontWeight: '700',
        color: Colors.text.inverse,
    },
    reportStatLabel: {
        fontSize: FontSizes.sm,
        color: Colors.text.inverse,
        opacity: 0.8,
    },
    reportSection: {
        marginBottom: Spacing.lg,
    },
    reportSectionTitle: {
        fontSize: FontSizes.lg,
        fontWeight: '600',
        color: Colors.text.primary,
        marginBottom: Spacing.sm,
    },
    reportItem: {
        flexDirection: 'row',
        marginBottom: Spacing.xs,
    },
    reportItemIcon: {
        fontSize: FontSizes.md,
        color: Colors.primary.main,
        marginRight: Spacing.sm,
    },
    reportItemText: {
        flex: 1,
        fontSize: FontSizes.md,
        color: Colors.text.secondary,
    },
});
