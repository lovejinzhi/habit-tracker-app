import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet } from 'react-native';

import { HomeScreen } from '../screens/HomeScreen';
import { CalendarScreen } from '../screens/CalendarScreen';
import { StatsScreen } from '../screens/StatsScreen';
import { RewardsScreen } from '../screens/RewardsScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { Colors, FontSizes, Spacing, BorderRadius } from '../theme/colors';

import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { UserGuideScreen } from '../screens/UserGuideScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const TabIcon: React.FC<{ icon: string; focused: boolean; label: string }> = ({
    icon,
    focused,
    label
}) => (
    <View style={styles.tabIconContainer}>
        <Text style={[styles.tabIcon, focused && styles.tabIconFocused]}>{icon}</Text>
        <Text style={[styles.tabLabel, focused && styles.tabLabelFocused]}>{label}</Text>
    </View>
);

const MainTabs: React.FC = () => (
    <Tab.Navigator
        screenOptions={{
            headerShown: false,
            tabBarStyle: styles.tabBar,
            tabBarShowLabel: false,
        }}
    >
        <Tab.Screen
            name="Home"
            component={HomeScreen}
            options={{
                tabBarIcon: ({ focused }) => (
                    <TabIcon icon="🏠" focused={focused} label="首页" />
                ),
            }}
        />
        <Tab.Screen
            name="Calendar"
            component={CalendarScreen}
            options={{
                tabBarIcon: ({ focused }) => (
                    <TabIcon icon="📅" focused={focused} label="日历" />
                ),
            }}
        />
        <Tab.Screen
            name="Stats"
            component={StatsScreen}
            options={{
                tabBarIcon: ({ focused }) => (
                    <TabIcon icon="📊" focused={focused} label="统计" />
                ),
            }}
        />
        <Tab.Screen
            name="Rewards"
            component={RewardsScreen}
            options={{
                tabBarIcon: ({ focused }) => (
                    <TabIcon icon="🎁" focused={focused} label="奖励" />
                ),
            }}
        />
        <Tab.Screen
            name="Settings"
            component={SettingsScreen}
            options={{
                tabBarIcon: ({ focused }) => (
                    <TabIcon icon="⚙️" focused={focused} label="设置" />
                ),
            }}
        />
    </Tab.Navigator>
);

export const AppNavigator: React.FC = () => {
    return (
        <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                <Stack.Screen name="MainTabs" component={MainTabs} />
                <Stack.Screen name="UserGuide" component={UserGuideScreen} />
            </Stack.Navigator>
        </NavigationContainer>
    );
};

const styles = StyleSheet.create({
    tabBar: {
        position: 'absolute',
        backgroundColor: Colors.background.primary,
        borderTopWidth: 0,
        elevation: 20,
        shadowColor: Colors.shadow.dark,
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        height: 70,
        paddingTop: Spacing.xs,
        paddingBottom: Spacing.sm,
    },
    tabIconContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: Spacing.xs,
    },
    tabIcon: {
        fontSize: 22,
        marginBottom: 2,
    },
    tabIconFocused: {
        transform: [{ scale: 1.1 }],
    },
    tabLabel: {
        fontSize: FontSizes.xs,
        color: Colors.text.tertiary,
    },
    tabLabelFocused: {
        color: Colors.primary.main,
        fontWeight: '600',
    },
});
