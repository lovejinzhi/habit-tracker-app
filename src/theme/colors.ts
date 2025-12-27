// 应用主题颜色配置 - 柔和渐变绿色系

export const Colors = {
    // 主色调 - 渐变绿色系
    primary: {
        light: '#86EFAC',     // 浅绿
        main: '#22C55E',      // 主绿色
        dark: '#15803D',      // 深绿
        gradient: ['#86EFAC', '#22C55E', '#15803D'] as const,
    },

    // 辅助色
    secondary: {
        light: '#A5F3FC',     // 浅青
        main: '#06B6D4',      // 青色
        dark: '#0E7490',      // 深青
    },

    // 强调色
    accent: {
        yellow: '#FCD34D',    // 金色（成就）
        orange: '#FB923C',    // 橙色（火焰连续）
        purple: '#A78BFA',    // 紫色（奖励）
        pink: '#F472B6',      // 粉色（爱心）
    },

    // 状态色
    status: {
        success: '#22C55E',
        warning: '#F59E0B',
        error: '#EF4444',
        info: '#3B82F6',
    },

    // 日历状态色
    calendar: {
        complete: '#22C55E',    // 全部完成 - 绿色
        partial: '#FCD34D',     // 部分完成 - 黄色
        none: '#E5E7EB',        // 未打卡 - 灰色
        missed: '#FCA5A5',      // 已错过 - 浅红
    },

    // 背景色
    background: {
        primary: '#FFFFFF',
        secondary: '#F9FAFB',
        tertiary: '#F3F4F6',
        dark: '#111827',
        darkSecondary: '#1F2937',
    },

    // 文字色
    text: {
        primary: '#111827',
        secondary: '#6B7280',
        tertiary: '#9CA3AF',
        inverse: '#FFFFFF',
        success: '#15803D',
    },

    // 边框色
    border: {
        light: '#E5E7EB',
        medium: '#D1D5DB',
        dark: '#9CA3AF',
    },

    // 阴影
    shadow: {
        light: 'rgba(0, 0, 0, 0.05)',
        medium: 'rgba(0, 0, 0, 0.1)',
        dark: 'rgba(0, 0, 0, 0.2)',
    },
};

// 字体大小
export const FontSizes = {
    xs: 10,
    sm: 12,
    md: 14,
    lg: 16,
    xl: 18,
    xxl: 20,
    xxxl: 24,
    title: 28,
    hero: 32,
};

// 间距
export const Spacing = {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    xxxl: 32,
};

// 圆角
export const BorderRadius = {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    xxl: 20,
    full: 9999,
};

// 动画时长
export const AnimationDuration = {
    fast: 150,
    normal: 300,
    slow: 500,
};

// 习惯图标选项
export const HabitIcons = [
    '📚', '💪', '🏃', '🧘', '💧', '🍎', '😴', '✍️',
    '🎯', '🎨', '🎵', '💻', '📱', '🌿', '☀️', '🌙',
    '💊', '🧹', '💰', '📖', '🏋️', '🚶', '🧠', '❤️',
    '🙏', '😊', '🎓', '✈️', '🍳', '🥗', '🧘‍♀️', '🎧',
];

// 习惯颜色选项
export const HabitColors = [
    '#22C55E', // 绿色
    '#3B82F6', // 蓝色
    '#8B5CF6', // 紫色
    '#EC4899', // 粉色
    '#F59E0B', // 橙色
    '#EF4444', // 红色
    '#06B6D4', // 青色
    '#84CC16', // 黄绿
];
