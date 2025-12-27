import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, FontSizes, Spacing, BorderRadius } from '../theme/colors';

interface WelcomeModalProps {
    visible: boolean;
    onClose: () => void;
}

export const WelcomeModal: React.FC<WelcomeModalProps> = ({ visible, onClose }) => {
    return (
        <Modal
            visible={visible}
            animationType="fade"
            transparent={true}
            statusBarTranslucent
        >
            <View style={styles.overlay}>
                <View style={styles.container}>
                    <LinearGradient
                        colors={Colors.primary.gradient}
                        style={styles.header}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                    >
                        <Text style={styles.appIcon}>🌱</Text>
                        <Text style={styles.appName}>习惯养成</Text>
                        <Text style={styles.version}>v1.1.0</Text>
                    </LinearGradient>

                    <View style={styles.content}>
                        <Text style={styles.welcomeTitle}>欢迎使用！</Text>

                        <Text style={styles.description}>
                            习惯养成是一款基于科学原理设计的习惯追踪应用，帮助你建立和保持良好的生活习惯。
                        </Text>

                        <View style={styles.featureList}>
                            <View style={styles.featureItem}>
                                <Text style={styles.featureIcon}>🎯</Text>
                                <Text style={styles.featureText}>设定微小目标，让改变从小处开始</Text>
                            </View>
                            <View style={styles.featureItem}>
                                <Text style={styles.featureIcon}>📊</Text>
                                <Text style={styles.featureText}>可视化进度追踪，见证每一次成长</Text>
                            </View>
                            <View style={styles.featureItem}>
                                <Text style={styles.featureIcon}>🏆</Text>
                                <Text style={styles.featureText}>解锁徽章和奖励，让坚持更有动力</Text>
                            </View>
                            <View style={styles.featureItem}>
                                <Text style={styles.featureIcon}>☁️</Text>
                                <Text style={styles.featureText}>云端同步数据，多设备无缝切换</Text>
                            </View>
                        </View>

                        <View style={styles.authorSection}>
                            <Text style={styles.authorLabel}>开发者</Text>
                            <Text style={styles.authorName}>文胜</Text>
                        </View>
                    </View>

                    <TouchableOpacity
                        style={styles.closeButton}
                        onPress={onClose}
                        activeOpacity={0.8}
                    >
                        <LinearGradient
                            colors={Colors.primary.gradient}
                            style={styles.closeButtonGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                        >
                            <Text style={styles.closeButtonText}>开始使用</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: Spacing.lg,
    },
    container: {
        width: width - Spacing.lg * 2,
        maxWidth: 340,
        backgroundColor: Colors.background.primary,
        borderRadius: BorderRadius.xxl,
        overflow: 'hidden',
        shadowColor: Colors.shadow.dark,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 20,
    },
    header: {
        paddingVertical: Spacing.xl,
        paddingHorizontal: Spacing.lg,
        alignItems: 'center',
    },
    appIcon: {
        fontSize: 48,
        marginBottom: Spacing.sm,
    },
    appName: {
        fontSize: FontSizes.xxl,
        fontWeight: '700',
        color: Colors.text.inverse,
        marginBottom: Spacing.xs,
    },
    version: {
        fontSize: FontSizes.sm,
        color: 'rgba(255, 255, 255, 0.8)',
    },
    content: {
        padding: Spacing.lg,
    },
    welcomeTitle: {
        fontSize: FontSizes.xl,
        fontWeight: '600',
        color: Colors.text.primary,
        textAlign: 'center',
        marginBottom: Spacing.md,
    },
    description: {
        fontSize: FontSizes.md,
        color: Colors.text.secondary,
        lineHeight: 24,
        textAlign: 'center',
        marginBottom: Spacing.lg,
    },
    featureList: {
        marginBottom: Spacing.lg,
    },
    featureItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.sm,
        paddingHorizontal: Spacing.sm,
    },
    featureIcon: {
        fontSize: 18,
        marginRight: Spacing.sm,
        width: 28,
        textAlign: 'center',
    },
    featureText: {
        flex: 1,
        fontSize: FontSizes.sm,
        color: Colors.text.secondary,
        lineHeight: 20,
    },
    authorSection: {
        alignItems: 'center',
        paddingTop: Spacing.md,
        borderTopWidth: 1,
        borderTopColor: Colors.border.light,
    },
    authorLabel: {
        fontSize: FontSizes.xs,
        color: Colors.text.tertiary,
        marginBottom: Spacing.xs,
    },
    authorName: {
        fontSize: FontSizes.lg,
        fontWeight: '600',
        color: Colors.primary.main,
    },
    closeButton: {
        margin: Spacing.lg,
        marginTop: 0,
    },
    closeButtonGradient: {
        paddingVertical: Spacing.md,
        borderRadius: BorderRadius.lg,
        alignItems: 'center',
    },
    closeButtonText: {
        fontSize: FontSizes.lg,
        fontWeight: '600',
        color: Colors.text.inverse,
    },
});
