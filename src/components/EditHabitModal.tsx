import React, { useState, useEffect } from 'react';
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
    Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, FontSizes, Spacing, BorderRadius } from '../theme/colors';
import type { Habit, TriggerType, FrequencyType, HabitUnit, TriggerScene } from '../types';
import { TriggerSceneLabels, FrequencyLabels, UnitLabels } from '../types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface EditHabitModalProps {
    visible: boolean;
    habit: Habit | null;
    onClose: () => void;
    onSave: (habitId: string, updates: Partial<Habit>) => void;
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

const habitIcons = ['📚', '🏃', '💧', '🧘', '✍️', '🎵', '🎨', '💪', '🌱', '⏰', '📝', '🎯'];
const habitColors = [
    '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
    '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE',
    '#85C1E9', '#F8B500', '#00CED1', '#FF6B6B',
];

export const EditHabitModal: React.FC<EditHabitModalProps> = ({
    visible,
    habit,
    onClose,
    onSave,
}) => {
    const insets = useSafeAreaInsets();

    // 表单状态
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [icon, setIcon] = useState('📚');
    const [color, setColor] = useState('#4ECDC4');
    const [minGoal, setMinGoal] = useState('1');
    const [unit, setUnit] = useState<HabitUnit>('times');
    const [customUnit, setCustomUnit] = useState('');
    const [frequency, setFrequency] = useState<FrequencyType>('daily');
    const [customDays, setCustomDays] = useState<number[]>([]);
    const [triggerType, setTriggerType] = useState<TriggerType>('behavioral');
    const [triggerScene, setTriggerScene] = useState<TriggerScene>('morning_wake');

    // 当habit变化时，初始化表单
    useEffect(() => {
        if (habit) {
            setName(habit.name);
            setDescription(habit.description || '');
            setIcon(habit.icon || '📚');
            setColor(habit.color || '#4ECDC4');
            setMinGoal(String(habit.minGoal));
            setUnit(habit.unit);
            setCustomUnit(habit.customUnit || '');
            setFrequency(habit.frequency);
            setCustomDays(habit.customDays || []);
            setTriggerType(habit.triggerType);
            setTriggerScene(habit.trigger?.scene || 'morning_wake');
        }
    }, [habit]);

    const handleClose = () => {
        onClose();
    };

    const handleSave = () => {
        if (!habit) return;

        if (!name.trim()) {
            Alert.alert('提示', '请输入习惯名称');
            return;
        }

        const goalNum = parseInt(minGoal) || 1;
        if (goalNum < 1) {
            Alert.alert('提示', '目标值至少为1');
            return;
        }

        const updates: Partial<Habit> = {
            name: name.trim(),
            description: description.trim() || undefined,
            icon,
            color,
            minGoal: goalNum,
            unit,
            customUnit: unit === 'custom' ? customUnit : undefined,
            frequency,
            customDays: frequency === 'custom' ? customDays : undefined,
            triggerType,
            trigger: triggerType === 'behavioral' ? {
                scene: triggerScene,
            } : undefined,
        };

        onSave(habit.id, updates);
        onClose();
    };

    const toggleCustomDay = (day: number) => {
        if (customDays.includes(day)) {
            setCustomDays(customDays.filter(d => d !== day));
        } else {
            setCustomDays([...customDays, day]);
        }
    };

    const dayNames = ['日', '一', '二', '三', '四', '五', '六'];

    if (!habit) return null;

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
                <View style={[styles.header, { paddingTop: insets.top + Spacing.sm }]}>
                    <TouchableOpacity onPress={handleClose}>
                        <Text style={styles.cancelButton}>取消</Text>
                    </TouchableOpacity>
                    <Text style={styles.title}>编辑习惯</Text>
                    <TouchableOpacity onPress={handleSave}>
                        <Text style={styles.saveButton}>保存</Text>
                    </TouchableOpacity>
                </View>

                <ScrollView
                    style={styles.content}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* 习惯名称 */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>习惯名称</Text>
                        <TextInput
                            style={styles.input}
                            value={name}
                            onChangeText={setName}
                            placeholder="例如：每天阅读"
                            placeholderTextColor={Colors.text.tertiary}
                        />
                    </View>

                    {/* 描述 */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>描述（可选）</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            value={description}
                            onChangeText={setDescription}
                            placeholder="为什么要养成这个习惯？"
                            placeholderTextColor={Colors.text.tertiary}
                            multiline
                            numberOfLines={3}
                        />
                    </View>

                    {/* 图标选择 */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>图标</Text>
                        <View style={styles.iconGrid}>
                            {habitIcons.map((ic) => (
                                <Pressable
                                    key={ic}
                                    style={[
                                        styles.iconItem,
                                        icon === ic && styles.iconItemSelected,
                                    ]}
                                    onPress={() => setIcon(ic)}
                                >
                                    <Text style={styles.iconText}>{ic}</Text>
                                </Pressable>
                            ))}
                        </View>
                    </View>

                    {/* 颜色选择 */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>颜色</Text>
                        <View style={styles.colorGrid}>
                            {habitColors.map((c) => (
                                <Pressable
                                    key={c}
                                    style={[
                                        styles.colorItem,
                                        { backgroundColor: c },
                                        color === c && styles.colorItemSelected,
                                    ]}
                                    onPress={() => setColor(c)}
                                >
                                    {color === c && <Text style={styles.colorCheck}>✓</Text>}
                                </Pressable>
                            ))}
                        </View>
                    </View>

                    {/* 目标设置 */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>每日目标</Text>
                        <View style={styles.goalRow}>
                            <TextInput
                                style={styles.goalInput}
                                value={minGoal}
                                onChangeText={setMinGoal}
                                keyboardType="numeric"
                                placeholder="1"
                                placeholderTextColor={Colors.text.tertiary}
                            />
                            <View style={styles.unitPicker}>
                                {units.map((u) => (
                                    <Pressable
                                        key={u}
                                        style={[
                                            styles.unitItem,
                                            unit === u && styles.unitItemSelected,
                                        ]}
                                        onPress={() => setUnit(u)}
                                    >
                                        <Text style={[
                                            styles.unitText,
                                            unit === u && styles.unitTextSelected,
                                        ]}>
                                            {UnitLabels[u]}
                                        </Text>
                                    </Pressable>
                                ))}
                            </View>
                        </View>
                    </View>

                    {/* 频率设置 */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>频率</Text>
                        <View style={styles.frequencyRow}>
                            {frequencies.map((f) => (
                                <Pressable
                                    key={f}
                                    style={[
                                        styles.frequencyItem,
                                        frequency === f && styles.frequencyItemSelected,
                                    ]}
                                    onPress={() => setFrequency(f)}
                                >
                                    <Text style={[
                                        styles.frequencyText,
                                        frequency === f && styles.frequencyTextSelected,
                                    ]}>
                                        {FrequencyLabels[f]}
                                    </Text>
                                </Pressable>
                            ))}
                        </View>

                        {frequency === 'custom' && (
                            <View style={styles.customDaysRow}>
                                {dayNames.map((day, index) => (
                                    <Pressable
                                        key={index}
                                        style={[
                                            styles.dayItem,
                                            customDays.includes(index) && styles.dayItemSelected,
                                        ]}
                                        onPress={() => toggleCustomDay(index)}
                                    >
                                        <Text style={[
                                            styles.dayText,
                                            customDays.includes(index) && styles.dayTextSelected,
                                        ]}>
                                            {day}
                                        </Text>
                                    </Pressable>
                                ))}
                            </View>
                        )}
                    </View>

                    {/* 触发场景 */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>触发场景</Text>
                        <View style={styles.sceneGrid}>
                            {triggerScenes.map((scene) => (
                                <Pressable
                                    key={scene}
                                    style={[
                                        styles.sceneItem,
                                        triggerScene === scene && styles.sceneItemSelected,
                                    ]}
                                    onPress={() => setTriggerScene(scene)}
                                >
                                    <Text style={[
                                        styles.sceneText,
                                        triggerScene === scene && styles.sceneTextSelected,
                                    ]}>
                                        {TriggerSceneLabels[scene]}
                                    </Text>
                                </Pressable>
                            ))}
                        </View>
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
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Spacing.lg,
        paddingBottom: Spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border.light,
    },
    cancelButton: {
        fontSize: FontSizes.lg,
        color: Colors.text.secondary,
    },
    title: {
        fontSize: FontSizes.xl,
        fontWeight: '600',
        color: Colors.text.primary,
    },
    saveButton: {
        fontSize: FontSizes.lg,
        color: Colors.primary.main,
        fontWeight: '600',
    },
    content: {
        flex: 1,
        paddingHorizontal: Spacing.lg,
    },
    section: {
        marginTop: Spacing.xl,
    },
    sectionTitle: {
        fontSize: FontSizes.sm,
        fontWeight: '600',
        color: Colors.text.secondary,
        marginBottom: Spacing.sm,
        textTransform: 'uppercase',
    },
    input: {
        backgroundColor: Colors.background.secondary,
        borderRadius: BorderRadius.lg,
        padding: Spacing.md,
        fontSize: FontSizes.lg,
        color: Colors.text.primary,
    },
    textArea: {
        height: 80,
        textAlignVertical: 'top',
    },
    iconGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.sm,
    },
    iconItem: {
        width: 48,
        height: 48,
        borderRadius: BorderRadius.lg,
        backgroundColor: Colors.background.secondary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    iconItemSelected: {
        backgroundColor: Colors.primary.light,
        borderWidth: 2,
        borderColor: Colors.primary.main,
    },
    iconText: {
        fontSize: 24,
    },
    colorGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.sm,
    },
    colorItem: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    colorItemSelected: {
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
        gap: Spacing.md,
    },
    goalInput: {
        width: 80,
        backgroundColor: Colors.background.secondary,
        borderRadius: BorderRadius.lg,
        padding: Spacing.md,
        fontSize: FontSizes.xl,
        fontWeight: '600',
        color: Colors.text.primary,
        textAlign: 'center',
    },
    unitPicker: {
        flex: 1,
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.xs,
    },
    unitItem: {
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.full,
        backgroundColor: Colors.background.secondary,
    },
    unitItemSelected: {
        backgroundColor: Colors.primary.main,
    },
    unitText: {
        fontSize: FontSizes.sm,
        color: Colors.text.secondary,
    },
    unitTextSelected: {
        color: Colors.text.inverse,
        fontWeight: '500',
    },
    frequencyRow: {
        flexDirection: 'row',
        gap: Spacing.sm,
    },
    frequencyItem: {
        flex: 1,
        paddingVertical: Spacing.md,
        borderRadius: BorderRadius.lg,
        backgroundColor: Colors.background.secondary,
        alignItems: 'center',
    },
    frequencyItemSelected: {
        backgroundColor: Colors.primary.main,
    },
    frequencyText: {
        fontSize: FontSizes.sm,
        color: Colors.text.secondary,
    },
    frequencyTextSelected: {
        color: Colors.text.inverse,
        fontWeight: '500',
    },
    customDaysRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: Spacing.md,
    },
    dayItem: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: Colors.background.secondary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    dayItemSelected: {
        backgroundColor: Colors.primary.main,
    },
    dayText: {
        fontSize: FontSizes.sm,
        color: Colors.text.secondary,
    },
    dayTextSelected: {
        color: Colors.text.inverse,
        fontWeight: '500',
    },
    sceneGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.sm,
    },
    sceneItem: {
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.full,
        backgroundColor: Colors.background.secondary,
    },
    sceneItemSelected: {
        backgroundColor: Colors.primary.main,
    },
    sceneText: {
        fontSize: FontSizes.sm,
        color: Colors.text.secondary,
    },
    sceneTextSelected: {
        color: Colors.text.inverse,
        fontWeight: '500',
    },
});
