import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    TextInput,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { format } from 'date-fns';

import { Colors, FontSizes, Spacing, BorderRadius } from '../theme/colors';
import { useHabitStore } from '../store/habitStore';
import type { DailyReflection } from '../types';

interface ReflectionModalProps {
    visible: boolean;
    onClose: () => void;
}

const moodOptions = [
    { value: 'great', emoji: '😊', label: '很棒' },
    { value: 'good', emoji: '🙂', label: '不错' },
    { value: 'okay', emoji: '😐', label: '一般' },
    { value: 'bad', emoji: '😔', label: '不好' },
    { value: 'terrible', emoji: '😢', label: '很差' },
] as const;

export const ReflectionModal: React.FC<ReflectionModalProps> = ({
    visible,
    onClose,
}) => {
    const insets = useSafeAreaInsets();
    const { habits, addReflection, getTodayReflection, getTodayCheckins } = useHabitStore();

    const todayCheckins = getTodayCheckins();
    const completedHabits = habits.filter(h => {
        const checkin = todayCheckins.find(c => c.habitId === h.id);
        return checkin && checkin.completedAmount >= h.minGoal;
    });

    const existingReflection = getTodayReflection();

    const [selectedHabitId, setSelectedHabitId] = useState<string | undefined>(
        existingReflection?.satisfiedHabitId
    );
    const [mood, setMood] = useState<DailyReflection['mood']>(
        existingReflection?.mood || 'good'
    );
    const [difficulty, setDifficulty] = useState(existingReflection?.difficulty || '');
    const [solution, setSolution] = useState(existingReflection?.solution || '');
    const [tomorrowPlan, setTomorrowPlan] = useState(existingReflection?.tomorrowPlan || '');

    const handleSave = () => {
        addReflection({
            date: format(new Date(), 'yyyy-MM-dd'),
            satisfiedHabitId: selectedHabitId,
            mood,
            difficulty: difficulty.trim() || undefined,
            solution: solution.trim() || undefined,
            tomorrowPlan: tomorrowPlan.trim() || undefined,
        });
        onClose();
    };

    return (
        <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={[styles.container, { paddingTop: insets.top }]}
            >
                {/* 头部 */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                        <Text style={styles.closeButtonText}>取消</Text>
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>晚间反思 🌙</Text>
                    <TouchableOpacity onPress={handleSave} style={styles.saveButton}>
                        <Text style={styles.saveButtonText}>保存</Text>
                    </TouchableOpacity>
                </View>

                <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                    {/* 今日心情 */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>今天心情如何？</Text>
                        <View style={styles.moodContainer}>
                            {moodOptions.map((option) => (
                                <TouchableOpacity
                                    key={option.value}
                                    style={[
                                        styles.moodOption,
                                        mood === option.value && styles.moodOptionSelected,
                                    ]}
                                    onPress={() => setMood(option.value)}
                                >
                                    <Text style={styles.moodEmoji}>{option.emoji}</Text>
                                    <Text style={[
                                        styles.moodLabel,
                                        mood === option.value && styles.moodLabelSelected,
                                    ]}>
                                        {option.label}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* 最满意的习惯 */}
                    {completedHabits.length > 0 && (
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>今天最满意完成的习惯</Text>
                            <View style={styles.habitsGrid}>
                                {completedHabits.map((habit) => (
                                    <TouchableOpacity
                                        key={habit.id}
                                        style={[
                                            styles.habitChip,
                                            selectedHabitId === habit.id && styles.habitChipSelected,
                                        ]}
                                        onPress={() => setSelectedHabitId(habit.id)}
                                    >
                                        <Text style={styles.habitChipIcon}>{habit.icon || '📌'}</Text>
                                        <Text style={[
                                            styles.habitChipText,
                                            selectedHabitId === habit.id && styles.habitChipTextSelected,
                                        ]}>
                                            {habit.name}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    )}

                    {/* 遇到的困难 */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>今天遇到什么困难？</Text>
                        <TextInput
                            style={styles.textInput}
                            placeholder="例如: 下午太累了，没有精力运动..."
                            placeholderTextColor={Colors.text.tertiary}
                            value={difficulty}
                            onChangeText={setDifficulty}
                            multiline
                            numberOfLines={3}
                        />
                    </View>

                    {/* 解决办法 */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>有什么解决办法？</Text>
                        <TextInput
                            style={styles.textInput}
                            placeholder="例如: 明天把运动安排在早上..."
                            placeholderTextColor={Colors.text.tertiary}
                            value={solution}
                            onChangeText={setSolution}
                            multiline
                            numberOfLines={3}
                        />
                    </View>

                    {/* 明天计划 */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>明天的小目标</Text>
                        <TextInput
                            style={styles.textInput}
                            placeholder="例如: 早起后先完成最重要的习惯..."
                            placeholderTextColor={Colors.text.tertiary}
                            value={tomorrowPlan}
                            onChangeText={setTomorrowPlan}
                            multiline
                            numberOfLines={3}
                        />
                    </View>

                    <View style={{ height: 100 }} />
                </ScrollView>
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
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border.light,
    },
    closeButton: {
        padding: Spacing.xs,
    },
    closeButtonText: {
        fontSize: FontSizes.md,
        color: Colors.text.secondary,
    },
    headerTitle: {
        fontSize: FontSizes.xl,
        fontWeight: '600',
        color: Colors.text.primary,
    },
    saveButton: {
        backgroundColor: Colors.primary.main,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.md,
    },
    saveButtonText: {
        fontSize: FontSizes.md,
        fontWeight: '600',
        color: Colors.text.inverse,
    },
    content: {
        flex: 1,
        padding: Spacing.lg,
    },
    section: {
        marginBottom: Spacing.xl,
    },
    sectionTitle: {
        fontSize: FontSizes.lg,
        fontWeight: '600',
        color: Colors.text.primary,
        marginBottom: Spacing.md,
    },
    moodContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    moodOption: {
        alignItems: 'center',
        padding: Spacing.sm,
        borderRadius: BorderRadius.lg,
        borderWidth: 2,
        borderColor: 'transparent',
    },
    moodOptionSelected: {
        borderColor: Colors.primary.main,
        backgroundColor: Colors.primary.light + '20',
    },
    moodEmoji: {
        fontSize: 32,
        marginBottom: Spacing.xs,
    },
    moodLabel: {
        fontSize: FontSizes.sm,
        color: Colors.text.secondary,
    },
    moodLabelSelected: {
        color: Colors.primary.main,
        fontWeight: '600',
    },
    habitsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.sm,
    },
    habitChip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.full,
        backgroundColor: Colors.background.secondary,
        borderWidth: 2,
        borderColor: 'transparent',
    },
    habitChipSelected: {
        borderColor: Colors.primary.main,
        backgroundColor: Colors.primary.light + '20',
    },
    habitChipIcon: {
        fontSize: 16,
        marginRight: Spacing.xs,
    },
    habitChipText: {
        fontSize: FontSizes.sm,
        color: Colors.text.primary,
    },
    habitChipTextSelected: {
        color: Colors.primary.main,
        fontWeight: '600',
    },
    textInput: {
        backgroundColor: Colors.background.secondary,
        borderRadius: BorderRadius.lg,
        padding: Spacing.md,
        fontSize: FontSizes.md,
        color: Colors.text.primary,
        minHeight: 80,
        textAlignVertical: 'top',
    },
});
