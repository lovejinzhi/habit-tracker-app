import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Colors, FontSizes, Spacing } from '../theme/colors';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const UserGuideScreen = () => {
    const navigation = useNavigation();
    const insets = useSafeAreaInsets();

    const renderSection = (title: string, content: string) => (
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>{title}</Text>
            <Text style={styles.sectionContent}>{content}</Text>
        </View>
    );

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Text style={styles.backButtonText}>← 返回</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>使用指南</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {renderSection('1. 如何添加习惯？', '点击底部的 "+" 按钮，选择"直接添加"或"行为模式"。\n\n• 直接添加：适合大部分习惯，如"阅读10分钟"。\n• 行为模式：将新习惯绑定到旧习惯后，例如"刷牙后（旧习惯） -> 深蹲10次（新习惯）"。')}

                {renderSection('2. 如何打卡？', '在首页点击习惯卡片右侧的圆圈即可完成打卡。长按习惯卡片可以查看详情或编辑。')}

                {renderSection('3. 什么是微习惯？', '微习惯是那些"小到不可能失败"的习惯。例如，与其设定"每天做50个俯卧撑"，不如设定"每天做1个俯卧撑"。\n\n降低行动门槛，让你在即使最不想动的时候也能轻松完成，从而保持连续性。')}

                {renderSection('4. 关于云端同步', '登录账号后，您可以点击"设置" -> "云端同步"将数据备份到云端。这样即使更换设备，数据也不会丢失。')}

                <View style={styles.footer}>
                    <Text style={styles.footerText}>祝您养成好习惯！</Text>
                </View>
            </ScrollView>
        </View>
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
        paddingBottom: Spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border.light,
    },
    headerTitle: {
        fontSize: FontSizes.xl,
        fontWeight: 'bold',
        color: Colors.text.primary,
    },
    backButton: {
        padding: Spacing.sm,
    },
    backButtonText: {
        fontSize: FontSizes.lg,
        color: Colors.primary.main,
    },
    content: {
        flex: 1,
        padding: Spacing.lg,
    },
    section: {
        marginBottom: Spacing.xl,
        backgroundColor: Colors.background.secondary,
        padding: Spacing.lg,
        borderRadius: 12,
    },
    sectionTitle: {
        fontSize: FontSizes.lg,
        fontWeight: 'bold',
        color: Colors.text.primary,
        marginBottom: Spacing.sm,
    },
    sectionContent: {
        fontSize: FontSizes.md,
        color: Colors.text.secondary,
        lineHeight: 22,
    },
    footer: {
        alignItems: 'center',
        marginTop: Spacing.lg,
        marginBottom: Spacing.xxxl,
    },
    footerText: {
        fontSize: FontSizes.md,
        color: Colors.primary.main,
        fontWeight: '600',
    },
});
