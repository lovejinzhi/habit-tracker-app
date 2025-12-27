import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert,
} from 'react-native';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import { format, parseISO, isBefore, startOfDay } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, FontSizes, Spacing, BorderRadius } from '../theme/colors';
import { useHabitStore } from '../store/habitStore';
import { UnitLabels } from '../types';
import type { Habit } from '../types';

// 配置中文
LocaleConfig.locales['zh'] = {
    monthNames: [
        '一月', '二月', '三月', '四月', '五月', '六月',
        '七月', '八月', '九月', '十月', '十一月', '十二月'
    ],
    monthNamesShort: [
        '1月', '2月', '3月', '4月', '5月', '6月',
        '7月', '8月', '9月', '10月', '11月', '12月'
    ],
    dayNames: ['周日', '周一', '周二', '周三', '周四', '周五', '周六'],
    dayNamesShort: ['日', '一', '二', '三', '四', '五', '六'],
    today: '今天'
};
LocaleConfig.defaultLocale = 'zh';

export const CalendarScreen: React.FC = () => {
    const insets = useSafeAreaInsets();
    const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));

    const { habits, checkins, getDayStatus, getCheckinsByDate, checkin } = useHabitStore();
    const activeHabits = habits.filter(h => !h.isArchived);

    // 处理补打卡
    const handleBackfillCheckin = (habit: Habit, date: string) => {
        const selectedDateObj = parseISO(date);
        const today = startOfDay(new Date());

        // 只允许对过去日期补打卡
        if (!isBefore(selectedDateObj, today)) {
            Alert.alert('提示', '只能对过去的日期进行补打卡');
            return;
        }

        // 检查是否已打卡
        const existingCheckin = checkins.find(c => c.habitId === habit.id && c.date === date);
        const completedAmount = existingCheckin?.completedAmount || 0;

        if (completedAmount >= habit.minGoal) {
            Alert.alert('提示', '该日期已完成打卡');
            return;
        }

        const unitLabel = habit.customUnit || UnitLabels[habit.unit] || '';
        const remaining = habit.minGoal - completedAmount;

        Alert.alert(
            '补打卡',
            `确定要为"${habit.name}"补打卡吗？\n\n日期: ${format(selectedDateObj, 'M月d日', { locale: zhCN })}\n目标: ${habit.minGoal} ${unitLabel}\n待完成: ${remaining} ${unitLabel}`,
            [
                { text: '取消', style: 'cancel' },
                {
                    text: '完成打卡',
                    onPress: () => {
                        checkin(habit.id, remaining, date);
                        Alert.alert('成功', '补打卡成功！');
                    }
                },
            ]
        );
    };

    // 生成日历标记 - 使用圆圈包裹日期
    const getMarkedDates = () => {
        const marked: any = {};
        const today = format(new Date(), 'yyyy-MM-dd');

        // 获取最近60天的数据
        for (let i = -30; i <= 30; i++) {
            const date = new Date();
            date.setDate(date.getDate() + i);
            const dateStr = format(date, 'yyyy-MM-dd');

            const status = getDayStatus(dateStr);
            const isToday = dateStr === today;
            const isSelected = dateStr === selectedDate;

            // 根据完成状态设置圆圈颜色
            let containerStyle: any = {};
            let textStyle: any = {};

            if (status.totalHabits > 0) {
                if (status.status === 'complete') {
                    // 全部完成 - 绿色圆圈
                    containerStyle = {
                        backgroundColor: Colors.calendar.complete,
                        borderRadius: 20,
                    };
                    textStyle = { color: '#FFFFFF', fontWeight: '600' };
                } else if (status.status === 'partial') {
                    // 部分完成 - 橙色圆圈
                    containerStyle = {
                        backgroundColor: Colors.calendar.partial,
                        borderRadius: 20,
                    };
                    textStyle = { color: '#FFFFFF', fontWeight: '500' };
                } else if (status.status === 'missed') {
                    // 未完成 - 红色圆圈
                    containerStyle = {
                        backgroundColor: Colors.calendar.missed,
                        borderRadius: 20,
                    };
                    textStyle = { color: '#FFFFFF', fontWeight: '500' };
                }
            }

            // 选中状态覆盖
            if (isSelected) {
                containerStyle = {
                    ...containerStyle,
                    borderWidth: 3,
                    borderColor: Colors.primary.main,
                };
            }

            // 今天特殊标记
            if (isToday && !isSelected) {
                textStyle = {
                    ...textStyle,
                    color: status.status === 'complete' ? '#FFFFFF' : Colors.primary.main,
                    fontWeight: '700',
                };
            }

            marked[dateStr] = {
                customStyles: {
                    container: containerStyle,
                    text: textStyle,
                },
            };
        }

        return marked;
    };

    const selectedDateCheckins = getCheckinsByDate(selectedDate);
    const formattedSelectedDate = format(parseISO(selectedDate), 'M月d日 EEEE', { locale: zhCN });
    const isPastDate = isBefore(parseISO(selectedDate), startOfDay(new Date()));
    const selectedStatus = getDayStatus(selectedDate);

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            {/* 头部 */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>日历</Text>
            </View>

            {/* 日历组件 */}
            <Calendar
                style={styles.calendar}
                current={selectedDate}
                onDayPress={(day: any) => setSelectedDate(day.dateString)}
                markedDates={getMarkedDates()}
                markingType={'custom'}
                theme={{
                    backgroundColor: Colors.background.primary,
                    calendarBackground: Colors.background.primary,
                    textSectionTitleColor: Colors.text.secondary,
                    selectedDayBackgroundColor: Colors.primary.main,
                    selectedDayTextColor: Colors.text.inverse,
                    todayTextColor: Colors.primary.main,
                    dayTextColor: Colors.text.primary,
                    textDisabledColor: Colors.text.tertiary,
                    arrowColor: Colors.primary.main,
                    monthTextColor: Colors.text.primary,
                    textMonthFontWeight: '600',
                    textMonthFontSize: FontSizes.xl,
                    textDayFontSize: FontSizes.md,
                    textDayHeaderFontSize: FontSizes.sm,
                }}
            />

            {/* 图例 */}
            <View style={styles.legend}>
                <View style={styles.legendItem}>
                    <View style={[styles.legendCircle, { backgroundColor: Colors.calendar.complete }]} />
                    <Text style={styles.legendText}>全部完成</Text>
                </View>
                <View style={styles.legendItem}>
                    <View style={[styles.legendCircle, { backgroundColor: Colors.calendar.partial }]} />
                    <Text style={styles.legendText}>部分完成</Text>
                </View>
                <View style={styles.legendItem}>
                    <View style={[styles.legendCircle, { backgroundColor: Colors.calendar.missed }]} />
                    <Text style={styles.legendText}>未完成</Text>
                </View>
            </View>

            {/* 选中日期详情 */}
            <View style={styles.detailSection}>
                <View style={styles.detailHeader}>
                    <View style={styles.detailDateContainer}>
                        <Text style={styles.detailDate}>{formattedSelectedDate}</Text>
                        {selectedStatus.totalHabits > 0 && (
                            <View style={[
                                styles.statusIndicator,
                                selectedStatus.status === 'complete' && { backgroundColor: Colors.calendar.complete },
                                selectedStatus.status === 'partial' && { backgroundColor: Colors.calendar.partial },
                                selectedStatus.status === 'missed' && { backgroundColor: Colors.calendar.missed },
                            ]}>
                                <Text style={styles.statusIndicatorText}>
                                    {selectedStatus.completedHabits}/{selectedStatus.totalHabits}
                                </Text>
                            </View>
                        )}
                    </View>
                    {isPastDate && (
                        <Text style={styles.backfillHint}>点击习惯可补打卡</Text>
                    )}
                </View>

                <ScrollView
                    style={styles.detailScroll}
                    showsVerticalScrollIndicator={false}
                >
                    {activeHabits.length === 0 ? (
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyText}>还没有创建习惯</Text>
                        </View>
                    ) : (
                        activeHabits.map((habit) => {
                            const habitCheckin = selectedDateCheckins.find(c => c.habitId === habit.id);
                            const completedAmount = habitCheckin?.completedAmount || 0;
                            const isCompleted = completedAmount >= habit.minGoal;
                            const isOverachieved = completedAmount > habit.minGoal;
                            const unitLabel = habit.customUnit || UnitLabels[habit.unit] || '';
                            const canBackfill = isPastDate && !isCompleted;

                            return (
                                <TouchableOpacity
                                    key={habit.id}
                                    style={[styles.habitItem, canBackfill && styles.habitItemBackfill]}
                                    onPress={() => canBackfill && handleBackfillCheckin(habit, selectedDate)}
                                    disabled={!canBackfill}
                                >
                                    <View style={[
                                        styles.habitStatus,
                                        isCompleted && styles.habitStatusCompleted,
                                        isOverachieved && styles.habitStatusOverachieved,
                                    ]}>
                                        <Text style={styles.habitIcon}>{habit.icon || '📌'}</Text>
                                    </View>

                                    <View style={styles.habitInfo}>
                                        <Text style={styles.habitName}>{habit.name}</Text>
                                        <Text style={styles.habitProgress}>
                                            {completedAmount}/{habit.minGoal} {unitLabel}
                                            {isOverachieved && (
                                                <Text style={styles.overachievedText}>
                                                    {' '}(+{completedAmount - habit.minGoal} 超额)
                                                </Text>
                                            )}
                                        </Text>
                                    </View>

                                    <View style={[
                                        styles.statusBadge,
                                        isCompleted
                                            ? (isOverachieved ? styles.statusBadgeOverachieved : styles.statusBadgeCompleted)
                                            : (canBackfill ? styles.statusBadgeBackfill : styles.statusBadgeIncomplete)
                                    ]}>
                                        <Text style={[
                                            styles.statusText,
                                            isCompleted && styles.statusTextCompleted,
                                            canBackfill && styles.statusTextBackfill,
                                        ]}>
                                            {isOverachieved ? '超额' : (isCompleted ? '完成' : (canBackfill ? '补打卡' : '待完成'))}
                                        </Text>
                                    </View>
                                </TouchableOpacity>
                            );
                        })
                    )}
                    <View style={{ height: 100 }} />
                </ScrollView>
            </View>
        </View>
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
    calendar: {
        borderBottomWidth: 1,
        borderBottomColor: Colors.border.light,
    },
    legend: {
        flexDirection: 'row',
        justifyContent: 'center',
        paddingVertical: Spacing.md,
        gap: Spacing.lg,
    },
    legendItem: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    legendCircle: {
        width: 18,
        height: 18,
        borderRadius: 9,
        marginRight: Spacing.xs,
    },
    legendText: {
        fontSize: FontSizes.sm,
        color: Colors.text.secondary,
    },
    detailSection: {
        flex: 1,
        paddingHorizontal: Spacing.lg,
    },
    detailHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: Spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border.light,
    },
    detailDateContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    detailDate: {
        fontSize: FontSizes.lg,
        fontWeight: '600',
        color: Colors.text.primary,
    },
    statusIndicator: {
        marginLeft: Spacing.sm,
        paddingHorizontal: Spacing.sm,
        paddingVertical: 2,
        borderRadius: BorderRadius.full,
    },
    statusIndicatorText: {
        fontSize: FontSizes.xs,
        color: '#FFFFFF',
        fontWeight: '600',
    },
    backfillHint: {
        fontSize: FontSizes.xs,
        color: Colors.primary.main,
        fontWeight: '500',
    },
    detailScroll: {
        flex: 1,
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: Spacing.xxxl,
    },
    emptyText: {
        fontSize: FontSizes.md,
        color: Colors.text.tertiary,
    },
    habitItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: Spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border.light,
    },
    habitItemBackfill: {
        backgroundColor: Colors.primary.light + '10',
    },
    habitStatus: {
        width: 44,
        height: 44,
        borderRadius: BorderRadius.lg,
        backgroundColor: Colors.background.tertiary,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: Spacing.md,
    },
    habitStatusCompleted: {
        backgroundColor: Colors.primary.light + '50',
    },
    habitStatusOverachieved: {
        backgroundColor: Colors.accent.yellow + '50',
    },
    habitIcon: {
        fontSize: 20,
    },
    habitInfo: {
        flex: 1,
    },
    habitName: {
        fontSize: FontSizes.md,
        fontWeight: '500',
        color: Colors.text.primary,
    },
    habitProgress: {
        fontSize: FontSizes.sm,
        color: Colors.text.secondary,
        marginTop: 2,
    },
    overachievedText: {
        color: Colors.accent.orange,
        fontWeight: '500',
    },
    statusBadge: {
        paddingHorizontal: Spacing.sm,
        paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.full,
    },
    statusBadgeCompleted: {
        backgroundColor: Colors.primary.light + '50',
    },
    statusBadgeOverachieved: {
        backgroundColor: Colors.accent.yellow + '50',
    },
    statusBadgeIncomplete: {
        backgroundColor: Colors.background.tertiary,
    },
    statusBadgeBackfill: {
        backgroundColor: Colors.primary.main,
    },
    statusText: {
        fontSize: FontSizes.xs,
        color: Colors.text.secondary,
        fontWeight: '500',
    },
    statusTextCompleted: {
        color: Colors.primary.dark,
    },
    statusTextBackfill: {
        color: Colors.text.inverse,
    },
});
