import React, { useState, useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { AppNavigator } from './src/navigation/AppNavigator';
import { WelcomeModal } from './src/components/WelcomeModal';

const FIRST_LAUNCH_KEY = '@habit_app_first_launch';

export default function App() {
  const [showWelcome, setShowWelcome] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    checkFirstLaunch();
  }, []);

  const checkFirstLaunch = async () => {
    try {
      const hasLaunched = await AsyncStorage.getItem(FIRST_LAUNCH_KEY);
      if (hasLaunched === null) {
        setShowWelcome(true);
      }
    } catch (error) {
      console.error('Error checking first launch:', error);
    } finally {
      setIsReady(true);
    }
  };

  const handleCloseWelcome = async () => {
    try {
      await AsyncStorage.setItem(FIRST_LAUNCH_KEY, 'true');
      setShowWelcome(false);
    } catch (error) {
      console.error('Error saving first launch:', error);
      setShowWelcome(false);
    }
  };

  if (!isReady) {
    return null;
  }

  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaProvider>
        <AppNavigator />
        <WelcomeModal visible={showWelcome} onClose={handleCloseWelcome} />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
