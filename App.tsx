import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { TaskCreateScreen } from './src/screens/TaskCreateScreen';
import { TaskDetailScreen } from './src/screens/TaskDetailScreen';
import { TaskListScreen } from './src/screens/TaskListScreen';
import { useAppStore } from './src/store/useAppStore';
import type { RootStackParamList } from './src/types';
import { colors } from './src/utils/theme';

const Stack = createNativeStackNavigator<RootStackParamList>();

const navTheme = {
  dark: false,
  colors: {
    primary: colors.primary,
    background: colors.background,
    card: colors.background,
    text: colors.textPrimary,
    border: colors.border,
    notification: colors.primary,
  },
  fonts: {
    regular: { fontFamily: 'System', fontWeight: '400' as const },
    medium: { fontFamily: 'System', fontWeight: '500' as const },
    bold: { fontFamily: 'System', fontWeight: '700' as const },
    heavy: { fontFamily: 'System', fontWeight: '800' as const },
  },
};

export default function App() {
  const hasHydrated = useAppStore((state) => state.hasHydrated);

  useEffect(() => {
    if (!hasHydrated) {
      const timeout = setTimeout(() => {
        useAppStore.getState().setHasHydrated(true);
      }, 1500);
      return () => clearTimeout(timeout);
    }
    return undefined;
  }, [hasHydrated]);

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        {hasHydrated ? (
          <NavigationContainer theme={navTheme}>
            <Stack.Navigator
              initialRouteName="TaskList"
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.background },
                animation: 'slide_from_right',
              }}
            >
              <Stack.Screen name="TaskList" component={TaskListScreen} />
              <Stack.Screen
                name="TaskCreate"
                component={TaskCreateScreen}
                options={{ animation: 'slide_from_bottom', presentation: 'modal' }}
              />
              <Stack.Screen name="TaskDetail" component={TaskDetailScreen} />
            </Stack.Navigator>
          </NavigationContainer>
        ) : (
          <View style={[styles.root, styles.center]}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        )}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
