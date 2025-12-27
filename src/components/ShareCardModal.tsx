import React, { useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    Alert,
    Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
// @ts-ignore - expo-file-system类型定义与SDK 54不完全兼容
import * as FileSystem from 'expo-file-system';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';

import { Colors, FontSizes, Spacing, BorderRadius } from '../theme/colors';
import { useHabitStore } from '../store/habitStore';

interface ShareCardModalProps {
    visible: boolean;
    onClose: () => void;
}

const { width } = Dimensions.get('window');

export const ShareCardModal: React.FC<ShareCardModalProps> = ({
    visible,
    onClose,
}) => {
    const insets = useSafeAreaInsets();
    const cardRef = useRef<View>(null);
    const { habits, checkins, getStatistics, getTodayCheckins } = useHabitStore();

    const stats = getStatistics();
    const todayCheckins = getTodayCheckins();
    const activeHabits = habits.filter(h => !h.isArchived);

    const completedToday = activeHabits.filter(h => {
        const checkin = todayCheckins.find(c => c.habitId === h.id);
        return checkin && checkin.completedAmount >= h.minGoal;
    }).length;

    const today = format(new Date(), 'yyyy年M月d日', { locale: zhCN });
    const maxStreak = Math.max(...habits.map(h => h.currentStreak), 0);

    const handleShare = async () => {
        try {
            if (!cardRef.current) return;

            const uri = await captureRef(cardRef, {
                format: 'png',
                quality: 1,
            });

            const fileName = `habit_share_${format(new Date(), 'yyyyMMdd_HHmmss')}.png`;
            const newPath = `${FileSystem.cacheDirectory || ''}${fileName}`;
            await FileSystem.copyAsync({ from: uri, to: newPath });

            if (await Sharing.isAvailableAsync()) {
                await Sharing.shareAsync(newPath, {
                    mimeType: 'image/png',
                    dialogTitle: '分享打卡成就',
                });
            } else {
                Alert.alert('提示', '当前设备不支持分享功能');
            }
        } catch (error) {
            console.error('Share error:', error);
            Alert.alert('分享失败', '请稍后重试');
        }
    };

    return (
        <Modal visible={visible} animationType="fade" transparent>
            <View style={styles.overlay}>
                <View style={[styles.container, { paddingBottom: insets.bottom + 20 }]}>
                    {/* 分享卡片 */}
                    <View ref={cardRef} collapsable={false}>
                        <LinearGradient
                            colors={['#667eea', '#764ba2']}
                            style={styles.card}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            {/* 日期 */}
                            <Text style={styles.date}>{today}</Text>

                            {/* 主要统计 */}
                            <View style={styles.mainStats}>
                                <View style={styles.statItem}>
                                    <Text style={styles.statNumber}>{completedToday}</Text>
                                    <Text style={styles.statLabel}>今日完成</Text>
                                </View>
                                <View style={styles.divider} />
                                <View style={styles.statItem}>
                                    <Text style={styles.statNumber}>{maxStreak}</Text>
                                    <Text style={styles.statLabel}>连续天数</Text>
                                </View>
                                <View style={styles.divider} />
                                <View style={styles.statItem}>
                                    <Text style={styles.statNumber}>{stats.totalCheckins}</Text>
                                    <Text style={styles.statLabel}>累计打卡</Text>
                                </View>
                            </View>

                            {/* 完成的习惯图标 */}
                            <View style={styles.habitIcons}>
                                {activeHabits.slice(0, 5).map((h, i) => (
                                    <View key={h.id} style={styles.habitIconWrapper}>
                                        <Text style={styles.habitIcon}>{h.icon || '📌'}</Text>
                                    </View>
                                ))}
                                {activeHabits.length > 5 && (
                                    <View style={styles.habitIconWrapper}>
                                        <Text style={styles.habitIconMore}>+{activeHabits.length - 5}</Text>
                                    </View>
                                )}
                            </View>

                            {/* 激励语 */}
                            <Text style={styles.quote}>
                                {completedToday === activeHabits.length && activeHabits.length > 0
                                    ? '🎉 今日全勤，持续进步中！'
                                    : '💪 每一步坚持都是成长'}
                            </Text>

                            {/* 水印 */}
                            <Text style={styles.watermark}>习惯养成 App</Text>
                        </LinearGradient>
                    </View>

                    {/* 操作按钮 */}
                    <View style={styles.actions}>
                        <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
                            <Text style={styles.shareButtonText}>📤 分享图片</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                            <Text style={styles.closeButtonText}>关闭</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    container: {
        width: width - 40,
        backgroundColor: Colors.background.primary,
        borderRadius: BorderRadius.xl,
        padding: Spacing.lg,
    },
    card: {
        borderRadius: BorderRadius.xl,
        padding: Spacing.xl,
        alignItems: 'center',
    },
    date: {
        fontSize: FontSizes.lg,
        color: 'rgba(255, 255, 255, 0.8)',
        marginBottom: Spacing.lg,
    },
    mainStats: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.xl,
    },
    statItem: {
        alignItems: 'center',
        paddingHorizontal: Spacing.lg,
    },
    statNumber: {
        fontSize: 36,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    statLabel: {
        fontSize: FontSizes.sm,
        color: 'rgba(255, 255, 255, 0.8)',
        marginTop: 4,
    },
    divider: {
        width: 1,
        height: 40,
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
    },
    habitIcons: {
        flexDirection: 'row',
        marginBottom: Spacing.lg,
    },
    habitIconWrapper: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginHorizontal: 4,
    },
    habitIcon: {
        fontSize: 20,
    },
    habitIconMore: {
        fontSize: FontSizes.sm,
        color: '#FFFFFF',
        fontWeight: '600',
    },
    quote: {
        fontSize: FontSizes.lg,
        color: '#FFFFFF',
        textAlign: 'center',
        fontWeight: '500',
        marginBottom: Spacing.lg,
    },
    watermark: {
        fontSize: FontSizes.xs,
        color: 'rgba(255, 255, 255, 0.5)',
    },
    actions: {
        marginTop: Spacing.lg,
    },
    shareButton: {
        backgroundColor: Colors.primary.main,
        paddingVertical: Spacing.md,
        borderRadius: BorderRadius.lg,
        alignItems: 'center',
        marginBottom: Spacing.sm,
    },
    shareButtonText: {
        fontSize: FontSizes.lg,
        fontWeight: '600',
        color: Colors.text.inverse,
    },
    closeButton: {
        paddingVertical: Spacing.md,
        alignItems: 'center',
    },
    closeButtonText: {
        fontSize: FontSizes.md,
        color: Colors.text.secondary,
    },
});
