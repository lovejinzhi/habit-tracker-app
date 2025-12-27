import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    TextInput,
    ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, FontSizes, Spacing, BorderRadius } from '../theme/colors';
import { useHabitStore } from '../store/habitStore';
import type { HabitChain } from '../types';

interface HabitChainModalProps {
    visible: boolean;
    onClose: () => void;
    editingChain?: HabitChain | null;
}

export const HabitChainModal: React.FC<HabitChainModalProps> = ({
    visible,
    onClose,
    editingChain,
}) => {
    const insets = useSafeAreaInsets();
    const { habits, addHabitChain, updateHabitChain, deleteHabitChain } = useHabitStore();

    const activeHabits = habits.filter(h => !h.isArchived);

    const [name, setName] = useState(editingChain?.name || '');
    const [selectedHabitIds, setSelectedHabitIds] = useState<string[]>(
        editingChain?.habitIds || []
    );

    const handleToggleHabit = (habitId: string) => {
        if (selectedHabitIds.includes(habitId)) {
            setSelectedHabitIds(selectedHabitIds.filter(id => id !== habitId));
        } else {
            setSelectedHabitIds([...selectedHabitIds, habitId]);
        }
    };

    const handleMoveUp = (index: number) => {
        if (index === 0) return;
        const newOrder = [...selectedHabitIds];
        [newOrder[index - 1], newOrder[index]] = [newOrder[index], newOrder[index - 1]];
        setSelectedHabitIds(newOrder);
    };

    const handleMoveDown = (index: number) => {
        if (index === selectedHabitIds.length - 1) return;
        const newOrder = [...selectedHabitIds];
        [newOrder[index], newOrder[index + 1]] = [newOrder[index + 1], newOrder[index]];
        setSelectedHabitIds(newOrder);
    };

    const handleSave = () => {
        if (!name.trim() || selectedHabitIds.length < 2) return;

        if (editingChain) {
            updateHabitChain(editingChain.id, {
                name: name.trim(),
                habitIds: selectedHabitIds,
            });
        } else {
            addHabitChain(name.trim(), selectedHabitIds);
        }
        onClose();
    };

    const handleDelete = () => {
        if (editingChain) {
            deleteHabitChain(editingChain.id);
            onClose();
        }
    };

    const selectedHabits = selectedHabitIds
        .map(id => habits.find(h => h.id === id))
        .filter(Boolean);

    return (
        <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
            <View style={[styles.container, { paddingTop: insets.top }]}>
                {/* 头部 */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                        <Text style={styles.closeButtonText}>取消</Text>
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>
                        {editingChain ? '编辑习惯链' : '创建习惯链'} 🔗
                    </Text>
                    <TouchableOpacity
                        onPress={handleSave}
                        style={[
                            styles.saveButton,
                            (!name.trim() || selectedHabitIds.length < 2) && styles.saveButtonDisabled,
                        ]}
                        disabled={!name.trim() || selectedHabitIds.length < 2}
                    >
                        <Text style={styles.saveButtonText}>保存</Text>
                    </TouchableOpacity>
                </View>

                <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                    {/* 名称输入 */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>习惯链名称</Text>
                        <TextInput
                            style={styles.textInput}
                            placeholder="例如: 早晨例程、睡前流程..."
                            placeholderTextColor={Colors.text.tertiary}
                            value={name}
                            onChangeText={setName}
                        />
                    </View>

                    {/* 选择习惯 */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>选择习惯 (至少2个)</Text>
                        <Text style={styles.sectionHint}>
                            选择要连接的习惯，完成一个后会自动提示下一个
                        </Text>
                        <View style={styles.habitsGrid}>
                            {activeHabits.map((habit) => {
                                const isSelected = selectedHabitIds.includes(habit.id);
                                const order = selectedHabitIds.indexOf(habit.id) + 1;

                                return (
                                    <TouchableOpacity
                                        key={habit.id}
                                        style={[
                                            styles.habitChip,
                                            isSelected && styles.habitChipSelected,
                                        ]}
                                        onPress={() => handleToggleHabit(habit.id)}
                                    >
                                        {isSelected && (
                                            <View style={styles.orderBadge}>
                                                <Text style={styles.orderText}>{order}</Text>
                                            </View>
                                        )}
                                        <Text style={styles.habitChipIcon}>{habit.icon || '📌'}</Text>
                                        <Text style={[
                                            styles.habitChipText,
                                            isSelected && styles.habitChipTextSelected,
                                        ]}>
                                            {habit.name}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </View>

                    {/* 链顺序预览 */}
                    {selectedHabits.length >= 2 && (
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>习惯链顺序</Text>
                            <Text style={styles.sectionHint}>拖动调整顺序</Text>
                            {selectedHabits.map((habit, index) => habit && (
                                <View key={habit.id} style={styles.chainItem}>
                                    <View style={styles.chainOrder}>
                                        <Text style={styles.chainOrderText}>{index + 1}</Text>
                                    </View>
                                    <Text style={styles.chainIcon}>{habit.icon || '📌'}</Text>
                                    <Text style={styles.chainName}>{habit.name}</Text>
                                    <View style={styles.chainActions}>
                                        <TouchableOpacity
                                            onPress={() => handleMoveUp(index)}
                                            disabled={index === 0}
                                            style={styles.chainButton}
                                        >
                                            <Text style={[
                                                styles.chainButtonText,
                                                index === 0 && styles.chainButtonDisabled,
                                            ]}>▲</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity
                                            onPress={() => handleMoveDown(index)}
                                            disabled={index === selectedHabitIds.length - 1}
                                            style={styles.chainButton}
                                        >
                                            <Text style={[
                                                styles.chainButtonText,
                                                index === selectedHabitIds.length - 1 && styles.chainButtonDisabled,
                                            ]}>▼</Text>
                                        </TouchableOpacity>
                                    </View>
                                    {index < selectedHabits.length - 1 && (
                                        <View style={styles.chainConnector}>
                                            <Text style={styles.chainConnectorIcon}>↓</Text>
                                        </View>
                                    )}
                                </View>
                            ))}
                        </View>
                    )}

                    {/* 删除按钮 */}
                    {editingChain && (
                        <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
                            <Text style={styles.deleteButtonText}>删除习惯链</Text>
                        </TouchableOpacity>
                    )}

                    <View style={{ height: 100 }} />
                </ScrollView>
            </View>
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
    saveButtonDisabled: {
        backgroundColor: Colors.text.tertiary,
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
        marginBottom: Spacing.xs,
    },
    sectionHint: {
        fontSize: FontSizes.sm,
        color: Colors.text.secondary,
        marginBottom: Spacing.md,
    },
    textInput: {
        backgroundColor: Colors.background.secondary,
        borderRadius: BorderRadius.lg,
        padding: Spacing.md,
        fontSize: FontSizes.md,
        color: Colors.text.primary,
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
    orderBadge: {
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: Colors.primary.main,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: Spacing.xs,
    },
    orderText: {
        fontSize: FontSizes.xs,
        color: Colors.text.inverse,
        fontWeight: '600',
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
    chainItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.background.secondary,
        padding: Spacing.md,
        borderRadius: BorderRadius.lg,
        marginBottom: Spacing.sm,
    },
    chainOrder: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: Colors.primary.main,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: Spacing.sm,
    },
    chainOrderText: {
        fontSize: FontSizes.sm,
        fontWeight: '600',
        color: Colors.text.inverse,
    },
    chainIcon: {
        fontSize: 20,
        marginRight: Spacing.sm,
    },
    chainName: {
        flex: 1,
        fontSize: FontSizes.md,
        color: Colors.text.primary,
    },
    chainActions: {
        flexDirection: 'row',
    },
    chainButton: {
        padding: Spacing.xs,
        marginLeft: Spacing.xs,
    },
    chainButtonText: {
        fontSize: FontSizes.md,
        color: Colors.primary.main,
    },
    chainButtonDisabled: {
        color: Colors.text.tertiary,
    },
    chainConnector: {
        position: 'absolute',
        bottom: -16,
        left: 20,
    },
    chainConnectorIcon: {
        fontSize: 12,
        color: Colors.primary.main,
    },
    deleteButton: {
        backgroundColor: Colors.status.error + '20',
        padding: Spacing.md,
        borderRadius: BorderRadius.lg,
        alignItems: 'center',
        marginTop: Spacing.lg,
    },
    deleteButtonText: {
        fontSize: FontSizes.md,
        color: Colors.status.error,
        fontWeight: '600',
    },
});
