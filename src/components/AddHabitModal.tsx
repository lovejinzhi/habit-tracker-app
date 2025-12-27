import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    TextInput,
    ScrollView,
    Switch,
    Pressable,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, FontSizes, Spacing, BorderRadius, HabitIcons, HabitColors } from '../theme/colors';
import type { Habit, TriggerType, FrequencyType, HabitUnit, TriggerScene } from '../types';
import { TriggerSceneLabels, FrequencyLabels, UnitLabels } from '../types';

// 奖励数据类型
export interface RewardData {
    type: 'streak' | 'total';
    condition: number;
    description: string;
}

interface AddHabitModalProps {
    visible: boolean;
    onClose: () => void;
    onAdd: (habit: Omit<Habit, 'id' | 'createdAt' | 'updatedAt' | 'currentStreak' | 'longestStreak' | 'totalCheckins' | 'totalCompletedAmount' | 'isArchived' | 'rewards'>, rewardData?: RewardData) => void;
}

const triggerScenes: TriggerScene[] = [
    'morning_wake',
    'after_breakfast',
    'before_lunch',
    'after_lunch',
    'afternoon',
    'before_dinner',
    'after_dinner',
    'before_sleep',
];

const frequencies: FrequencyType[] = ['daily', 'weekdays', 'weekends', 'custom'];

const units: HabitUnit[] = ['minutes', 'times', 'ml', 'pages', 'steps'];

import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const AddHabitModal: React.FC<AddHabitModalProps> = ({
    visible,
    onClose,
    onAdd,
}) => {
    const insets = useSafeAreaInsets();
    // 表单状态
    const [triggerType, setTriggerType] = useState<TriggerType>('direct');
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [icon, setIcon] = useState('📌');
    const [color, setColor] = useState(HabitColors[0]);
    const [minGoal, setMinGoal] = useState('1');
    const [unit, setUnit] = useState<HabitUnit>('times');
    const [customUnit, setCustomUnit] = useState('');
    const [frequency, setFrequency] = useState<FrequencyType>('daily');
    const [customDays, setCustomDays] = useState<number[]>([]);
    const [triggerScene, setTriggerScene] = useState<TriggerScene>('morning_wake');
    const [reminderEnabled, setReminderEnabled] = useState(false);
    const [reminderTime, setReminderTime] = useState('08:00');

    // 弹性目标设置
    const [flexibleGoalEnabled, setFlexibleGoalEnabled] = useState(false);
    const [recommendedGoal, setRecommendedGoal] = useState('3');

    // 奖励设置
    const [rewardEnabled, setRewardEnabled] = useState(false);
    const [rewardDescription, setRewardDescription] = useState('');
    const [rewardCondition, setRewardCondition] = useState('7');
    const [rewardType, setRewardType] = useState<'streak' | 'total'>('streak');

    const [step, setStep] = useState(1);

    const resetForm = () => {
        setTriggerType('direct');
        setName('');
        setDescription('');
        setIcon('📌');
        setColor(HabitColors[0]);
        setMinGoal('1');
        setUnit('times');
        setCustomUnit('');
        setFrequency('daily');
        setCustomDays([]);
        setTriggerScene('morning_wake');
        setReminderEnabled(false);
        setReminderTime('08:00');
        setFlexibleGoalEnabled(false);
        setRecommendedGoal('3');
        setRewardEnabled(false);
        setRewardDescription('');
        setRewardCondition('7');
        setRewardType('streak');
        setStep(1);
    };

    const handleClose = () => {
        resetForm();
        onClose();
    };

    const handleSubmit = () => {
        if (!name.trim()) return;

        const minGoalValue = parseInt(minGoal) || 1;
        const recommendedGoalValue = parseInt(recommendedGoal) || minGoalValue * 3;

        const habit: Omit<Habit, 'id' | 'createdAt' | 'updatedAt' | 'currentStreak' | 'longestStreak' | 'totalCheckins' | 'totalCompletedAmount' | 'isArchived' | 'rewards'> = {
            name: name.trim(),
            description: description.trim() || undefined,
            icon,
            color,
            minGoal: flexibleGoalEnabled ? recommendedGoalValue : minGoalValue,
            unit,
            customUnit: unit === 'custom' ? customUnit : undefined,
            frequency,
            customDays: frequency === 'custom' ? customDays : undefined,
            triggerType,
            trigger: triggerType === 'behavioral' ? {
                scene: triggerScene,
            } : undefined,
            reminder: reminderEnabled ? {
                enabled: true,
                time: reminderTime,
            } : undefined,
            flexibleGoal: flexibleGoalEnabled ? {
                minGoal: minGoalValue,
                recommendedGoal: recommendedGoalValue,
            } : undefined,
        };

        const rewardData: RewardData | undefined = rewardEnabled && rewardDescription.trim()
            ? {
                type: rewardType,
                condition: parseInt(rewardCondition) || 7,
                description: rewardDescription.trim(),
            }
            : undefined;

        onAdd(habit, rewardData);
        handleClose();
    };

    const toggleCustomDay = (day: number) => {
        if (customDays.includes(day)) {
            setCustomDays(customDays.filter(d => d !== day));
        } else {
            setCustomDays([...customDays, day]);
        }
    };

    const renderStep1 = () => (
        <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>选择添加方式</Text>
            <Text style={styles.stepSubtitle}>选择最适合你的习惯建立方式</Text>

            <TouchableOpacity
                style={[
                    styles.typeCard,
                    triggerType === 'direct' && styles.typeCardSelected,
                ]}
                onPress={() => setTriggerType('direct')}
            >
                <Text style={styles.typeIcon}>🎯</Text>
                <View style={styles.typeContent}>
                    <Text style={styles.typeName}>直接添加</Text>
                    <Text style={styles.typeDescription}>设定明确的习惯目标</Text>
                    <Text style={styles.typeExample}>例如：每天阅读10分钟</Text>
                </View>
                {triggerType === 'direct' && (
                    <View style={styles.checkMark}>
                        <Text style={styles.checkMarkText}>✓</Text>
                    </View>
                )}
            </TouchableOpacity>

            <TouchableOpacity
                style={[
                    styles.typeCard,
                    triggerType === 'behavioral' && styles.typeCardSelected,
                ]}
                onPress={() => setTriggerType('behavioral')}
            >
                <Text style={styles.typeIcon}>⚡</Text>
                <View style={styles.typeContent}>
                    <Text style={styles.typeName}>行为模式</Text>
                    <Text style={styles.typeDescription}>绑定到现有习惯上</Text>
                    <Text style={styles.typeExample}>例如：起床后喝300ml水</Text>
                </View>
                {triggerType === 'behavioral' && (
                    <View style={styles.checkMark}>
                        <Text style={styles.checkMarkText}>✓</Text>
                    </View>
                )}
            </TouchableOpacity>
        </View>
    );

    const renderStep2 = () => (
        <ScrollView style={styles.stepContent} showsVerticalScrollIndicator={false}>
            <Text style={styles.stepTitle}>设置习惯详情</Text>

            {/* 习惯名称 */}
            <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>习惯名称 *</Text>
                <TextInput
                    style={styles.textInput}
                    value={name}
                    onChangeText={setName}
                    placeholder="例如：阅读、运动、喝水"
                    placeholderTextColor={Colors.text.tertiary}
                />
            </View>

            {/* 行为触发场景 */}
            {triggerType === 'behavioral' && (
                <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>触发场景</Text>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        style={styles.sceneScroll}
                    >
                        {triggerScenes.map((scene) => (
                            <TouchableOpacity
                                key={scene}
                                style={[
                                    styles.sceneChip,
                                    triggerScene === scene && styles.sceneChipSelected,
                                ]}
                                onPress={() => setTriggerScene(scene)}
                            >
                                <Text style={[
                                    styles.sceneChipText,
                                    triggerScene === scene && styles.sceneChipTextSelected,
                                ]}>
                                    {TriggerSceneLabels[scene]}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>
            )}

            {/* 图标选择 */}
            <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>选择图标</Text>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.iconScroll}
                >
                    {HabitIcons.map((i) => (
                        <TouchableOpacity
                            key={i}
                            style={[
                                styles.iconOption,
                                icon === i && styles.iconOptionSelected,
                            ]}
                            onPress={() => setIcon(i)}
                        >
                            <Text style={styles.iconOptionText}>{i}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            {/* 颜色选择 */}
            <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>主题色</Text>
                <View style={styles.colorRow}>
                    {HabitColors.map((c) => (
                        <TouchableOpacity
                            key={c}
                            style={[
                                styles.colorOption,
                                { backgroundColor: c },
                                color === c && styles.colorOptionSelected,
                            ]}
                            onPress={() => setColor(c)}
                        >
                            {color === c && (
                                <Text style={styles.colorCheck}>✓</Text>
                            )}
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            {/* 目标设置 */}
            <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>{flexibleGoalEnabled ? '最低目标（每日必须完成）' : '目标（微习惯原则：越小越好）'}</Text>
                <View style={styles.goalRow}>
                    <TextInput
                        style={[styles.textInput, styles.goalInput]}
                        value={minGoal}
                        onChangeText={setMinGoal}
                        keyboardType="numeric"
                        placeholder="1"
                    />
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        style={styles.unitScroll}
                    >
                        {units.map((u) => (
                            <TouchableOpacity
                                key={u}
                                style={[
                                    styles.unitChip,
                                    unit === u && styles.unitChipSelected,
                                ]}
                                onPress={() => setUnit(u)}
                            >
                                <Text style={[
                                    styles.unitChipText,
                                    unit === u && styles.unitChipTextSelected,
                                ]}>
                                    {UnitLabels[u]}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>
            </View>

            {/* 弹性目标设置 */}
            <View style={styles.inputGroup}>
                <View style={styles.switchRow}>
                    <View>
                        <Text style={styles.inputLabel}>🎯 弹性目标</Text>
                        <Text style={styles.inputHint}>设置最低和推荐两个目标</Text>
                    </View>
                    <Switch
                        value={flexibleGoalEnabled}
                        onValueChange={setFlexibleGoalEnabled}
                        trackColor={{ false: Colors.border.light, true: Colors.primary.light }}
                        thumbColor={flexibleGoalEnabled ? Colors.primary.main : Colors.background.primary}
                    />
                </View>
                {flexibleGoalEnabled && (
                    <View style={styles.flexibleGoalContainer}>
                        <View style={styles.flexibleGoalHint}>
                            <Text style={styles.flexibleGoalHintIcon}>💡</Text>
                            <Text style={styles.flexibleGoalHintText}>
                                最低目标保证连续性，推荐目标追求效果
                            </Text>
                        </View>
                        <View style={styles.flexibleGoalRow}>
                            <View style={styles.flexibleGoalItem}>
                                <Text style={styles.flexibleGoalLabel}>推荐目标</Text>
                                <TextInput
                                    style={[styles.textInput, styles.flexibleGoalInput]}
                                    value={recommendedGoal}
                                    onChangeText={setRecommendedGoal}
                                    keyboardType="numeric"
                                    placeholder="3"
                                />
                            </View>
                        </View>
                    </View>
                )}
            </View>

            {/* 频率设置 */}
            <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>重复频率</Text>
                <View style={styles.frequencyRow}>
                    {frequencies.map((f) => (
                        <TouchableOpacity
                            key={f}
                            style={[
                                styles.frequencyChip,
                                frequency === f && styles.frequencyChipSelected,
                            ]}
                            onPress={() => setFrequency(f)}
                        >
                            <Text style={[
                                styles.frequencyChipText,
                                frequency === f && styles.frequencyChipTextSelected,
                            ]}>
                                {FrequencyLabels[f]}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* 自定义日期 */}
                {frequency === 'custom' && (
                    <View style={styles.customDaysRow}>
                        {['日', '一', '二', '三', '四', '五', '六'].map((day, index) => (
                            <TouchableOpacity
                                key={index}
                                style={[
                                    styles.dayChip,
                                    customDays.includes(index) && styles.dayChipSelected,
                                ]}
                                onPress={() => toggleCustomDay(index)}
                            >
                                <Text style={[
                                    styles.dayChipText,
                                    customDays.includes(index) && styles.dayChipTextSelected,
                                ]}>
                                    {day}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                )}
            </View>

            {/* 提醒设置 */}
            <View style={styles.inputGroup}>
                <View style={styles.switchRow}>
                    <Text style={styles.inputLabel}>设置提醒</Text>
                    <Switch
                        value={reminderEnabled}
                        onValueChange={setReminderEnabled}
                        trackColor={{ false: Colors.border.light, true: Colors.primary.light }}
                        thumbColor={reminderEnabled ? Colors.primary.main : Colors.background.primary}
                    />
                </View>
                {reminderEnabled && (
                    <TextInput
                        style={styles.textInput}
                        value={reminderTime}
                        onChangeText={setReminderTime}
                        placeholder="08:00"
                    />
                )}
            </View>

            {/* 奖励设置 */}
            <View style={styles.inputGroup}>
                <View style={styles.switchRow}>
                    <Text style={styles.inputLabel}>🎁 设置达成奖励</Text>
                    <Switch
                        value={rewardEnabled}
                        onValueChange={setRewardEnabled}
                        trackColor={{ false: Colors.border.light, true: Colors.accent.yellow }}
                        thumbColor={rewardEnabled ? Colors.accent.orange : Colors.background.primary}
                    />
                </View>
                {rewardEnabled && (
                    <View style={styles.rewardInputContainer}>
                        <TextInput
                            style={styles.textInput}
                            value={rewardDescription}
                            onChangeText={setRewardDescription}
                            placeholder="例如：吃一顿大餐、买心仪的书"
                            placeholderTextColor={Colors.text.tertiary}
                        />
                        <View style={styles.rewardConditionRow}>
                            <TouchableOpacity
                                style={[styles.rewardTypeChip, rewardType === 'streak' && styles.rewardTypeChipSelected]}
                                onPress={() => setRewardType('streak')}
                            >
                                <Text style={[styles.rewardTypeText, rewardType === 'streak' && styles.rewardTypeTextSelected]}>连续打卡</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.rewardTypeChip, rewardType === 'total' && styles.rewardTypeChipSelected]}
                                onPress={() => setRewardType('total')}
                            >
                                <Text style={[styles.rewardTypeText, rewardType === 'total' && styles.rewardTypeTextSelected]}>累计打卡</Text>
                            </TouchableOpacity>
                            <TextInput
                                style={[styles.textInput, styles.rewardConditionInput]}
                                value={rewardCondition}
                                onChangeText={setRewardCondition}
                                keyboardType="numeric"
                                placeholder="7"
                            />
                            <Text style={styles.rewardConditionLabel}>{rewardType === 'streak' ? '天' : '次'}</Text>
                        </View>
                    </View>
                )}
            </View>

            <View style={styles.spacer} />
        </ScrollView>
    );

    return (
        <Modal
            visible={visible}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={handleClose}
        >
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.container}
            >
                {/* 头部 */}
                <View style={[styles.header, { paddingTop: Math.max(Spacing.lg, insets.top) }]}>
                    <TouchableOpacity onPress={handleClose}>
                        <Text style={styles.cancelText}>取消</Text>
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>添加习惯</Text>
                    <TouchableOpacity
                        onPress={step === 1 ? () => setStep(2) : handleSubmit}
                        disabled={step === 2 && !name.trim()}
                    >
                        <Text style={[
                            styles.nextText,
                            step === 2 && !name.trim() && styles.nextTextDisabled,
                        ]}>
                            {step === 1 ? '下一步' : '完成'}
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* 进度指示器 */}
                <View style={styles.progressIndicator}>
                    <View style={[styles.progressDot, step >= 1 && styles.progressDotActive]} />
                    <View style={styles.progressLine} />
                    <View style={[styles.progressDot, step >= 2 && styles.progressDotActive]} />
                </View>

                {/* 步骤内容 */}
                {step === 1 ? renderStep1() : renderStep2()}

                {/* 底部按钮 */}
                {step === 2 && (
                    <TouchableOpacity
                        style={[
                            styles.submitButton,
                            !name.trim() && styles.submitButtonDisabled,
                        ]}
                        onPress={handleSubmit}
                        disabled={!name.trim()}
                    >
                        <LinearGradient
                            colors={name.trim() ? Colors.primary.gradient : [Colors.border.light, Colors.border.medium]}
                            style={styles.submitGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                        >
                            <Text style={styles.submitText}>开始培养这个习惯 🌱</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                )}
            </KeyboardAvoidingView>
        </Modal>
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
        paddingTop: Spacing.lg,
        paddingBottom: Spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border.light,
    },
    cancelText: {
        fontSize: FontSizes.lg,
        color: Colors.text.secondary,
    },
    headerTitle: {
        fontSize: FontSizes.xl,
        fontWeight: '600',
        color: Colors.text.primary,
    },
    nextText: {
        fontSize: FontSizes.lg,
        color: Colors.primary.main,
        fontWeight: '600',
    },
    nextTextDisabled: {
        color: Colors.text.tertiary,
    },
    progressIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.md,
    },
    progressDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: Colors.border.light,
    },
    progressDotActive: {
        backgroundColor: Colors.primary.main,
    },
    progressLine: {
        width: 60,
        height: 2,
        backgroundColor: Colors.border.light,
        marginHorizontal: Spacing.sm,
    },
    stepContent: {
        flex: 1,
        padding: Spacing.lg,
    },
    stepTitle: {
        fontSize: FontSizes.xxl,
        fontWeight: '700',
        color: Colors.text.primary,
        marginBottom: Spacing.xs,
    },
    stepSubtitle: {
        fontSize: FontSizes.md,
        color: Colors.text.secondary,
        marginBottom: Spacing.xl,
    },
    typeCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: Spacing.lg,
        borderRadius: BorderRadius.xl,
        backgroundColor: Colors.background.secondary,
        marginBottom: Spacing.md,
        borderWidth: 2,
        borderColor: 'transparent',
    },
    typeCardSelected: {
        borderColor: Colors.primary.main,
        backgroundColor: Colors.primary.light + '20',
    },
    typeIcon: {
        fontSize: 32,
        marginRight: Spacing.md,
    },
    typeContent: {
        flex: 1,
    },
    typeName: {
        fontSize: FontSizes.lg,
        fontWeight: '600',
        color: Colors.text.primary,
    },
    typeDescription: {
        fontSize: FontSizes.sm,
        color: Colors.text.secondary,
        marginTop: 2,
    },
    typeExample: {
        fontSize: FontSizes.xs,
        color: Colors.text.tertiary,
        marginTop: 4,
        fontStyle: 'italic',
    },
    checkMark: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: Colors.primary.main,
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkMarkText: {
        color: Colors.text.inverse,
        fontWeight: 'bold',
        fontSize: 14,
    },
    inputGroup: {
        marginBottom: Spacing.lg,
    },
    inputLabel: {
        fontSize: FontSizes.md,
        fontWeight: '500',
        color: Colors.text.primary,
        marginBottom: Spacing.sm,
    },
    textInput: {
        borderWidth: 1,
        borderColor: Colors.border.medium,
        borderRadius: BorderRadius.lg,
        padding: Spacing.md,
        fontSize: FontSizes.lg,
        color: Colors.text.primary,
        backgroundColor: Colors.background.secondary,
    },
    sceneScroll: {
        marginTop: Spacing.xs,
    },
    sceneChip: {
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.full,
        backgroundColor: Colors.background.secondary,
        marginRight: Spacing.sm,
        borderWidth: 1,
        borderColor: Colors.border.light,
    },
    sceneChipSelected: {
        backgroundColor: Colors.primary.main,
        borderColor: Colors.primary.main,
    },
    sceneChipText: {
        fontSize: FontSizes.sm,
        color: Colors.text.secondary,
    },
    sceneChipTextSelected: {
        color: Colors.text.inverse,
    },
    iconScroll: {
        marginTop: Spacing.xs,
    },
    iconOption: {
        width: 44,
        height: 44,
        borderRadius: BorderRadius.lg,
        backgroundColor: Colors.background.secondary,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: Spacing.sm,
        borderWidth: 2,
        borderColor: 'transparent',
    },
    iconOptionSelected: {
        borderColor: Colors.primary.main,
        backgroundColor: Colors.primary.light + '30',
    },
    iconOptionText: {
        fontSize: 22,
    },
    colorRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.sm,
    },
    colorOption: {
        width: 36,
        height: 36,
        borderRadius: BorderRadius.full,
        justifyContent: 'center',
        alignItems: 'center',
    },
    colorOptionSelected: {
        borderWidth: 3,
        borderColor: Colors.text.primary,
    },
    colorCheck: {
        color: Colors.text.inverse,
        fontWeight: 'bold',
    },
    goalRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    goalInput: {
        width: 80,
        marginRight: Spacing.md,
        textAlign: 'center',
    },
    unitScroll: {
        flex: 1,
    },
    unitChip: {
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.full,
        backgroundColor: Colors.background.secondary,
        marginRight: Spacing.sm,
        borderWidth: 1,
        borderColor: Colors.border.light,
    },
    unitChipSelected: {
        backgroundColor: Colors.primary.main,
        borderColor: Colors.primary.main,
    },
    unitChipText: {
        fontSize: FontSizes.sm,
        color: Colors.text.secondary,
    },
    unitChipTextSelected: {
        color: Colors.text.inverse,
    },
    frequencyRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.sm,
    },
    frequencyChip: {
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.full,
        backgroundColor: Colors.background.secondary,
        borderWidth: 1,
        borderColor: Colors.border.light,
    },
    frequencyChipSelected: {
        backgroundColor: Colors.primary.main,
        borderColor: Colors.primary.main,
    },
    frequencyChipText: {
        fontSize: FontSizes.md,
        color: Colors.text.secondary,
    },
    frequencyChipTextSelected: {
        color: Colors.text.inverse,
    },
    customDaysRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: Spacing.md,
    },
    dayChip: {
        width: 40,
        height: 40,
        borderRadius: BorderRadius.full,
        backgroundColor: Colors.background.secondary,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.border.light,
    },
    dayChipSelected: {
        backgroundColor: Colors.primary.main,
        borderColor: Colors.primary.main,
    },
    dayChipText: {
        fontSize: FontSizes.sm,
        color: Colors.text.secondary,
    },
    dayChipTextSelected: {
        color: Colors.text.inverse,
    },
    switchRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    spacer: {
        height: 100,
    },
    submitButton: {
        marginHorizontal: Spacing.lg,
        marginBottom: Spacing.xxl,
        borderRadius: BorderRadius.xl,
        overflow: 'hidden',
    },
    submitButtonDisabled: {
        opacity: 0.5,
    },
    submitGradient: {
        paddingVertical: Spacing.lg,
        alignItems: 'center',
    },
    submitText: {
        fontSize: FontSizes.lg,
        fontWeight: '600',
        color: Colors.text.inverse,
    },
    rewardInputContainer: {
        marginTop: Spacing.sm,
    },
    rewardConditionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: Spacing.sm,
    },
    rewardTypeChip: {
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.full,
        backgroundColor: Colors.background.secondary,
        marginRight: Spacing.sm,
        borderWidth: 1,
        borderColor: Colors.border.light,
    },
    rewardTypeChipSelected: {
        backgroundColor: Colors.accent.yellow,
        borderColor: Colors.accent.orange,
    },
    rewardTypeText: {
        fontSize: FontSizes.sm,
        color: Colors.text.secondary,
    },
    rewardTypeTextSelected: {
        color: Colors.text.primary,
        fontWeight: '600',
    },
    rewardConditionInput: {
        width: 60,
        marginRight: Spacing.xs,
        textAlign: 'center',
    },
    rewardConditionLabel: {
        fontSize: FontSizes.md,
        color: Colors.text.secondary,
    },
    // 弹性目标样式
    inputHint: {
        fontSize: FontSizes.xs,
        color: Colors.text.tertiary,
        marginTop: 2,
    },
    flexibleGoalContainer: {
        marginTop: Spacing.md,
        padding: Spacing.md,
        backgroundColor: Colors.primary.light + '15',
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        borderColor: Colors.primary.light,
    },
    flexibleGoalHint: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.md,
    },
    flexibleGoalHintIcon: {
        fontSize: 16,
        marginRight: Spacing.xs,
    },
    flexibleGoalHintText: {
        flex: 1,
        fontSize: FontSizes.sm,
        color: Colors.text.secondary,
    },
    flexibleGoalRow: {
        flexDirection: 'row',
    },
    flexibleGoalItem: {
        flex: 1,
    },
    flexibleGoalLabel: {
        fontSize: FontSizes.sm,
        fontWeight: '500',
        color: Colors.text.primary,
        marginBottom: Spacing.xs,
    },
    flexibleGoalInput: {
        flex: 1,
    },
});
