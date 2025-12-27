import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    TextInput,
} from 'react-native';
import { Colors, FontSizes, Spacing, BorderRadius } from '../theme/colors';
import type { Habit } from '../types';
import { UnitLabels } from '../types';

interface CheckinModalProps {
    visible: boolean;
    habit: Habit | null;
    currentAmount: number;
    onClose: () => void;
    onCheckin: (amount: number, note?: string) => void;
}

export const CheckinModal: React.FC<CheckinModalProps> = ({
    visible,
    habit,
    currentAmount,
    onClose,
    onCheckin,
}) => {
    const [amount, setAmount] = useState('');
    const [note, setNote] = useState('');
    const [mode, setMode] = useState<'quick' | 'extra'>('quick');

    if (!habit) return null;

    const unitLabel = habit.customUnit || UnitLabels[habit.unit] || '';
    const remaining = Math.max(0, habit.minGoal - currentAmount);

    const handleQuickCheckin = () => {
        onCheckin(remaining);
        resetAndClose();
    };

    const handleExtraCheckin = () => {
        const extraAmount = parseInt(amount) || 0;
        if (extraAmount > 0) {
            onCheckin(extraAmount, note || undefined);
        }
        resetAndClose();
    };

    const resetAndClose = () => {
        setAmount('');
        setNote('');
        setMode('quick');
        onClose();
    };

    const presetAmounts = [1, 5, 10, 15, 30];

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            onRequestClose={resetAndClose}
        >
            <View style={styles.overlay}>
                <View style={styles.container}>
                    {/* 头部 */}
                    <View style={styles.header}>
                        <Text style={styles.habitIcon}>{habit.icon || '📌'}</Text>
                        <Text style={styles.habitName}>{habit.name}</Text>
                        <TouchableOpacity onPress={resetAndClose} style={styles.closeButton}>
                            <Text style={styles.closeText}>✕</Text>
                        </TouchableOpacity>
                    </View>

                    {/* 当前进度 */}
                    <View style={styles.progressSection}>
                        <Text style={styles.progressLabel}>今日进度</Text>
                        <Text style={styles.progressValue}>
                            {currentAmount} / {habit.minGoal} {unitLabel}
                        </Text>
                        <View style={styles.progressBar}>
                            <View
                                style={[
                                    styles.progressFill,
                                    { width: `${Math.min(currentAmount / habit.minGoal * 100, 100)}%` },
                                    currentAmount > habit.minGoal && styles.progressOverachieved,
                                ]}
                            />
                        </View>
                    </View>

                    {/* 模式选择 */}
                    <View style={styles.modeSelector}>
                        <TouchableOpacity
                            style={[styles.modeButton, mode === 'quick' && styles.modeButtonActive]}
                            onPress={() => setMode('quick')}
                        >
                            <Text style={[styles.modeText, mode === 'quick' && styles.modeTextActive]}>
                                快速打卡
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.modeButton, mode === 'extra' && styles.modeButtonActive]}
                            onPress={() => setMode('extra')}
                        >
                            <Text style={[styles.modeText, mode === 'extra' && styles.modeTextActive]}>
                                超额记录 ⭐
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {mode === 'quick' ? (
                        /* 快速打卡 */
                        <View style={styles.quickSection}>
                            {currentAmount >= habit.minGoal ? (
                                <View style={styles.completedSection}>
                                    <Text style={styles.completedIcon}>🎉</Text>
                                    <Text style={styles.completedText}>今日目标已完成！</Text>
                                    <Text style={styles.completedSubtext}>
                                        继续挑战自己，记录超额完成
                                    </Text>
                                </View>
                            ) : (
                                <>
                                    <Text style={styles.quickLabel}>
                                        还需完成 {remaining} {unitLabel}
                                    </Text>
                                    <TouchableOpacity
                                        style={styles.quickButton}
                                        onPress={handleQuickCheckin}
                                    >
                                        <Text style={styles.quickButtonText}>完成今日目标 ✓</Text>
                                    </TouchableOpacity>
                                </>
                            )}
                        </View>
                    ) : (
                        /* 超额记录 */
                        <View style={styles.extraSection}>
                            <Text style={styles.extraLabel}>输入超额完成数量</Text>

                            {/* 预设选项 */}
                            <View style={styles.presetRow}>
                                {presetAmounts.map((num) => (
                                    <TouchableOpacity
                                        key={num}
                                        style={[
                                            styles.presetButton,
                                            amount === String(num) && styles.presetButtonActive,
                                        ]}
                                        onPress={() => setAmount(String(num))}
                                    >
                                        <Text style={[
                                            styles.presetText,
                                            amount === String(num) && styles.presetTextActive,
                                        ]}>
                                            +{num}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            {/* 自定义输入 */}
                            <View style={styles.inputRow}>
                                <TextInput
                                    style={styles.amountInput}
                                    value={amount}
                                    onChangeText={setAmount}
                                    keyboardType="numeric"
                                    placeholder="自定义数量"
                                    placeholderTextColor={Colors.text.tertiary}
                                />
                                <Text style={styles.unitText}>{unitLabel}</Text>
                            </View>

                            {/* 备注 */}
                            <TextInput
                                style={styles.noteInput}
                                value={note}
                                onChangeText={setNote}
                                placeholder="添加备注（可选）"
                                placeholderTextColor={Colors.text.tertiary}
                                multiline
                            />

                            {/* 提交按钮 */}
                            <TouchableOpacity
                                style={[
                                    styles.submitButton,
                                    !amount && styles.submitButtonDisabled,
                                ]}
                                onPress={handleExtraCheckin}
                                disabled={!amount}
                            >
                                <Text style={styles.submitText}>
                                    记录 +{amount || 0} {unitLabel}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    container: {
        backgroundColor: Colors.background.primary,
        borderTopLeftRadius: BorderRadius.xxl,
        borderTopRightRadius: BorderRadius.xxl,
        paddingHorizontal: Spacing.lg,
        paddingBottom: Spacing.xxxl,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: Spacing.lg,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border.light,
    },
    habitIcon: {
        fontSize: 28,
        marginRight: Spacing.sm,
    },
    habitName: {
        flex: 1,
        fontSize: FontSizes.xl,
        fontWeight: '600',
        color: Colors.text.primary,
    },
    closeButton: {
        padding: Spacing.sm,
    },
    closeText: {
        fontSize: FontSizes.xl,
        color: Colors.text.secondary,
    },
    progressSection: {
        paddingVertical: Spacing.lg,
    },
    progressLabel: {
        fontSize: FontSizes.sm,
        color: Colors.text.secondary,
        marginBottom: Spacing.xs,
    },
    progressValue: {
        fontSize: FontSizes.xxl,
        fontWeight: '700',
        color: Colors.text.primary,
        marginBottom: Spacing.sm,
    },
    progressBar: {
        height: 8,
        backgroundColor: Colors.border.light,
        borderRadius: BorderRadius.full,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: Colors.primary.main,
        borderRadius: BorderRadius.full,
    },
    progressOverachieved: {
        backgroundColor: Colors.accent.yellow,
    },
    modeSelector: {
        flexDirection: 'row',
        backgroundColor: Colors.background.secondary,
        borderRadius: BorderRadius.lg,
        padding: 4,
        marginBottom: Spacing.lg,
    },
    modeButton: {
        flex: 1,
        paddingVertical: Spacing.sm,
        alignItems: 'center',
        borderRadius: BorderRadius.md,
    },
    modeButtonActive: {
        backgroundColor: Colors.background.primary,
        shadowColor: Colors.shadow.dark,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    modeText: {
        fontSize: FontSizes.md,
        color: Colors.text.secondary,
    },
    modeTextActive: {
        color: Colors.text.primary,
        fontWeight: '600',
    },
    quickSection: {
        alignItems: 'center',
        paddingVertical: Spacing.lg,
    },
    quickLabel: {
        fontSize: FontSizes.lg,
        color: Colors.text.secondary,
        marginBottom: Spacing.lg,
    },
    quickButton: {
        backgroundColor: Colors.primary.main,
        paddingHorizontal: Spacing.xxxl,
        paddingVertical: Spacing.lg,
        borderRadius: BorderRadius.xl,
    },
    quickButtonText: {
        fontSize: FontSizes.lg,
        fontWeight: '600',
        color: Colors.text.inverse,
    },
    completedSection: {
        alignItems: 'center',
        paddingVertical: Spacing.lg,
    },
    completedIcon: {
        fontSize: 48,
        marginBottom: Spacing.md,
    },
    completedText: {
        fontSize: FontSizes.xl,
        fontWeight: '600',
        color: Colors.primary.main,
    },
    completedSubtext: {
        fontSize: FontSizes.md,
        color: Colors.text.secondary,
        marginTop: Spacing.xs,
    },
    extraSection: {
        paddingTop: Spacing.sm,
    },
    extraLabel: {
        fontSize: FontSizes.md,
        fontWeight: '500',
        color: Colors.text.primary,
        marginBottom: Spacing.md,
    },
    presetRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: Spacing.md,
    },
    presetButton: {
        flex: 1,
        marginHorizontal: 4,
        paddingVertical: Spacing.sm,
        alignItems: 'center',
        borderRadius: BorderRadius.lg,
        backgroundColor: Colors.background.secondary,
        borderWidth: 1,
        borderColor: Colors.border.light,
    },
    presetButtonActive: {
        backgroundColor: Colors.primary.light + '30',
        borderColor: Colors.primary.main,
    },
    presetText: {
        fontSize: FontSizes.md,
        color: Colors.text.secondary,
        fontWeight: '500',
    },
    presetTextActive: {
        color: Colors.primary.main,
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.md,
    },
    amountInput: {
        flex: 1,
        borderWidth: 1,
        borderColor: Colors.border.medium,
        borderRadius: BorderRadius.lg,
        padding: Spacing.md,
        fontSize: FontSizes.xl,
        color: Colors.text.primary,
        textAlign: 'center',
    },
    unitText: {
        fontSize: FontSizes.lg,
        color: Colors.text.secondary,
        marginLeft: Spacing.md,
        minWidth: 40,
    },
    noteInput: {
        borderWidth: 1,
        borderColor: Colors.border.medium,
        borderRadius: BorderRadius.lg,
        padding: Spacing.md,
        fontSize: FontSizes.md,
        color: Colors.text.primary,
        minHeight: 60,
        textAlignVertical: 'top',
        marginBottom: Spacing.lg,
    },
    submitButton: {
        backgroundColor: Colors.accent.yellow,
        paddingVertical: Spacing.lg,
        borderRadius: BorderRadius.xl,
        alignItems: 'center',
    },
    submitButtonDisabled: {
        backgroundColor: Colors.border.light,
    },
    submitText: {
        fontSize: FontSizes.lg,
        fontWeight: '600',
        color: Colors.text.primary,
    },
});
