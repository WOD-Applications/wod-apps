import React from 'react';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LocaleProvider } from '@wod/ui';
import { WorkoutProvider } from '../workoutContext';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <LocaleProvider>
        <WorkoutProvider>
          <Stack screenOptions={{ headerShown: false, animation: 'none', gestureEnabled: false }} />
        </WorkoutProvider>
      </LocaleProvider>
    </SafeAreaProvider>
  );
}
