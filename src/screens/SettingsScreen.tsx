import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert,
    Switch,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Clipboard from 'expo-clipboard';
// @ts-ignore - expo-file-system类型定义与SDK 54不完全兼容
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';

import { Colors, FontSizes, Spacing, BorderRadius } from '../theme/colors';
import { useHabitStore } from '../store/habitStore';
import { useNavigation } from '@react-navigation/native';

export const SettingsScreen: React.FC = () => {
    const navigation = useNavigation<any>();
    const insets = useSafeAreaInsets();
    const { habits, checkins } = useHabitStore();
    const [notificationsEnabled, setNotificationsEnabled] = React.useState(true);

    // 导出数据到文件
    const handleExportData = async () => {
        try {
            const exportData = {
                version: '2.0.0',
                exportDate: new Date().toISOString(),
                habits,
                checkins,
            };

            const jsonString = JSON.stringify(exportData, null, 2);
            const fileName = `habit_backup_${new Date().toISOString().split('T')[0]}.json`;
            const filePath = `${FileSystem.documentDirectory}${fileName}`;

            await FileSystem.writeAsStringAsync(filePath, jsonString);

            if (await Sharing.isAvailableAsync()) {
                await Sharing.shareAsync(filePath, {
                    mimeType: 'application/json',
                    dialogTitle: '导出习惯数据',
                });
            } else {
                // 复制到剪贴板作为备选
                await Clipboard.setStringAsync(jsonString);
                Alert.alert('导出成功', '数据已复制到剪贴板');
            }
        } catch (error) {
            console.error('Export error:', error);
            Alert.alert('导出失败', '请稍后重试');
        }
    };

    // 导入数据
    const handleImportData = async () => {
        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: 'application/json',
                copyToCacheDirectory: true,
            });

            if (result.canceled) {
                return;
            }

            const fileUri = result.assets[0].uri;
            const content = await FileSystem.readAsStringAsync(fileUri);
            const importData = JSON.parse(content);

            // 验证数据格式
            if (!importData.habits || !importData.checkins) {
                Alert.alert('导入失败', '数据格式不正确');
                return;
            }

            Alert.alert(
                '确认导入',
                `将导入 ${importData.habits.length} 个习惯和 ${importData.checkins.length} 条打卡记录。\n\n⚠️ 这将覆盖当前所有数据！`,
                [
                    { text: '取消', style: 'cancel' },
                    {
                        text: '确认导入',
                        style: 'destructive',
                        onPress: () => {
                            useHabitStore.setState({
                                habits: importData.habits,
                                checkins: importData.checkins,
                            });
                            Alert.alert('导入成功', '数据已成功导入');
                        }
                    },
                ]
            );
        } catch (error) {
            console.error('Import error:', error);
            Alert.alert('导入失败', '文件读取失败，请确保文件格式正确');
        }
    };

    // 导出为 CSV
    const handleExportCSV = async () => {
        try {
            // 习惯 CSV
            let csvContent = '习惯名称,图标,频率,最小目标,单位,当前连续,最长连续,总打卡次数,创建日期\n';
            habits.forEach(h => {
                csvContent += `"${h.name}","${h.icon || '📌'}","${h.frequency}",${h.minGoal},"${h.customUnit || h.unit}",${h.currentStreak},${h.longestStreak},${h.totalCheckins},"${h.createdAt.split('T')[0]}"\n`;
            });

            // 打卡记录 CSV
            let checkinCSV = '日期,习惯ID,完成数量,目标数量,是否超额\n';
            checkins.forEach(c => {
                checkinCSV += `"${c.date}","${c.habitId}",${c.completedAmount},${c.targetAmount},${c.isOverachieved ? '是' : '否'}\n`;
            });

            const fileName = `habit_export_${new Date().toISOString().split('T')[0]}.csv`;
            const filePath = `${FileSystem.documentDirectory}${fileName}`;

            await FileSystem.writeAsStringAsync(filePath, csvContent + '\n\n打卡记录\n' + checkinCSV);

            if (await Sharing.isAvailableAsync()) {
                await Sharing.shareAsync(filePath, {
                    mimeType: 'text/csv',
                    dialogTitle: '导出 CSV 数据',
                });
            } else {
                Alert.alert('导出成功', '文件已保存');
            }
        } catch (error) {
            console.error('CSV export error:', error);
            Alert.alert('导出失败', '请稍后重试');
        }
    };

    const SettingItem: React.FC<{
        icon: string;
        title: string;
        subtitle?: string;
        onPress?: () => void;
        rightElement?: React.ReactNode;
        highlight?: boolean;
    }> = ({ icon, title, subtitle, onPress, rightElement, highlight }) => (
        <TouchableOpacity
            style={[styles.settingItem, highlight && styles.settingItemHighlight]}
            onPress={onPress}
            disabled={!onPress}
        >
            <Text style={styles.settingIcon}>{icon}</Text>
            <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>{title}</Text>
                {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
            </View>
            {rightElement || (onPress && <Text style={styles.settingArrow}>›</Text>)}
        </TouchableOpacity>
    );

    return (
        <ScrollView
            style={[styles.container, { paddingTop: insets.top }]}
            showsVerticalScrollIndicator={false}
        >
            {/* 头部 */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>设置</Text>
            </View>

            {/* 用户信息卡片 */}
            <View style={styles.userCard}>
                <LinearGradient
                    colors={Colors.primary.gradient}
                    style={styles.userCardGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                >
                    <View style={styles.userAvatar}>
                        <Text style={styles.userAvatarText}>😊</Text>
                    </View>
                    <View style={styles.userInfo}>
                        <Text style={styles.userName}>习惯养成者</Text>
                        <Text style={styles.userStatus}>数据存储在本地 📱</Text>
                    </View>
                </LinearGradient>
            </View>

            {/* 通知 */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>通知</Text>
                <View style={styles.card}>
                    <SettingItem
                        icon="🔔"
                        title="习惯提醒"
                        subtitle="按时提醒你完成习惯"
                        rightElement={
                            <Switch
                                value={notificationsEnabled}
                                onValueChange={setNotificationsEnabled}
                                trackColor={{ false: Colors.border.light, true: Colors.primary.light }}
                                thumbColor={notificationsEnabled ? Colors.primary.main : Colors.background.primary}
                            />
                        }
                    />
                </View>
            </View>

            {/* 数据 */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>数据管理</Text>
                <View style={styles.card}>
                    <SettingItem
                        icon="📤"
                        title="导出数据 (JSON)"
                        subtitle="备份完整的习惯和打卡记录"
                        onPress={handleExportData}
                    />
                    <SettingItem
                        icon="📊"
                        title="导出数据 (CSV)"
                        subtitle="导出为表格格式，方便分析"
                        onPress={handleExportCSV}
                    />
                    <SettingItem
                        icon="📥"
                        title="导入数据"
                        subtitle="从备份文件恢复数据"
                        onPress={handleImportData}
                    />
                    <SettingItem
                        icon="📈"
                        title="数据统计"
                        subtitle={`${habits.length} 个习惯，${checkins.length} 条打卡记录`}
                        onPress={() => navigation.navigate('Stats')}
                    />
                </View>
            </View>

            {/* 关于 */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>关于</Text>
                <View style={styles.card}>
                    <SettingItem
                        icon="📖"
                        title="使用指南"
                        subtitle="了解如何高效使用本应用"
                        onPress={() => navigation.navigate('UserGuide')}
                    />
                    <SettingItem
                        icon="ℹ️"
                        title="关于习惯养成"
                        subtitle="版本 2.0.0"
                    />
                </View>
            </View>

            {/* 设计理念 */}
            <View style={styles.philosophyCard}>
                <Text style={styles.philosophyTitle}>设计理念</Text>
                <Text style={styles.philosophyText}>
                    本应用基于《微习惯》和《掌控习惯》的科学原理设计：
                </Text>
                <View style={styles.philosophyItem}>
                    <Text style={styles.philosophyIcon}>🎯</Text>
                    <Text style={styles.philosophyItemText}>
                        <Text style={styles.bold}>极小目标</Text>：将习惯分解到不可能失败的程度
                    </Text>
                </View>
                <View style={styles.philosophyItem}>
                    <Text style={styles.philosophyIcon}>👁</Text>
                    <Text style={styles.philosophyItemText}>
                        <Text style={styles.bold}>显而易见</Text>：可视化进度，让改变看得见
                    </Text>
                </View>
                <View style={styles.philosophyItem}>
                    <Text style={styles.philosophyIcon}>⚡</Text>
                    <Text style={styles.philosophyItemText}>
                        <Text style={styles.bold}>简便易行</Text>：降低行动阻力，两分钟规则
                    </Text>
                </View>
                <View style={styles.philosophyItem}>
                    <Text style={styles.philosophyIcon}>🔗</Text>
                    <Text style={styles.philosophyItemText}>
                        <Text style={styles.bold}>习惯堆叠</Text>：将新习惯与现有习惯链接
                    </Text>
                </View>
                <View style={styles.philosophyItem}>
                    <Text style={styles.philosophyIcon}>🎉</Text>
                    <Text style={styles.philosophyItemText}>
                        <Text style={styles.bold}>令人愉悦</Text>：即时满足感和成就奖励
                    </Text>
                </View>
            </View>

            <View style={styles.footer}>
                <Text style={styles.footerText}>用心陪伴你的每一个小进步 💚</Text>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background.secondary,
    },
    header: {
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        backgroundColor: Colors.background.primary,
    },
    headerTitle: {
        fontSize: FontSizes.title,
        fontWeight: '700',
        color: Colors.text.primary,
    },
    userCard: {
        margin: Spacing.lg,
        borderRadius: BorderRadius.xl,
        overflow: 'hidden',
    },
    userCardGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: Spacing.lg,
    },
    userAvatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    userAvatarText: {
        fontSize: 24,
    },
    userInfo: {
        flex: 1,
        marginLeft: Spacing.md,
    },
    userName: {
        fontSize: FontSizes.lg,
        fontWeight: '600',
        color: Colors.text.inverse,
    },
    userStatus: {
        fontSize: FontSizes.sm,
        color: 'rgba(255, 255, 255, 0.8)',
        marginTop: 2,
    },
    section: {
        marginTop: Spacing.lg,
        paddingHorizontal: Spacing.lg,
    },
    sectionTitle: {
        fontSize: FontSizes.sm,
        fontWeight: '600',
        color: Colors.text.secondary,
        marginBottom: Spacing.sm,
        marginLeft: Spacing.xs,
        textTransform: 'uppercase',
    },
    card: {
        backgroundColor: Colors.background.primary,
        borderRadius: BorderRadius.xl,
        overflow: 'hidden',
    },
    settingItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: Spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border.light,
    },
    settingItemHighlight: {
        backgroundColor: Colors.primary.light + '20',
    },
    settingIcon: {
        fontSize: 22,
        marginRight: Spacing.md,
        width: 32,
        textAlign: 'center',
    },
    settingContent: {
        flex: 1,
    },
    settingTitle: {
        fontSize: FontSizes.lg,
        color: Colors.text.primary,
        fontWeight: '500',
    },
    settingSubtitle: {
        fontSize: FontSizes.sm,
        color: Colors.text.secondary,
        marginTop: 2,
    },
    settingArrow: {
        fontSize: FontSizes.xxl,
        color: Colors.text.tertiary,
    },
    philosophyCard: {
        margin: Spacing.lg,
        padding: Spacing.lg,
        backgroundColor: Colors.primary.light + '20',
        borderRadius: BorderRadius.xl,
        borderWidth: 1,
        borderColor: Colors.primary.light,
    },
    philosophyTitle: {
        fontSize: FontSizes.lg,
        fontWeight: '600',
        color: Colors.primary.dark,
        marginBottom: Spacing.sm,
    },
    philosophyText: {
        fontSize: FontSizes.md,
        color: Colors.text.secondary,
        marginBottom: Spacing.md,
        lineHeight: 22,
    },
    philosophyItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: Spacing.sm,
    },
    philosophyIcon: {
        fontSize: 16,
        marginRight: Spacing.sm,
        marginTop: 2,
    },
    philosophyItemText: {
        flex: 1,
        fontSize: FontSizes.sm,
        color: Colors.text.secondary,
        lineHeight: 20,
    },
    bold: {
        fontWeight: '600',
        color: Colors.text.primary,
    },
    footer: {
        alignItems: 'center',
        paddingVertical: Spacing.xxl,
        paddingBottom: 120,
    },
    footerText: {
        fontSize: FontSizes.md,
        color: Colors.text.tertiary,
    },
});
