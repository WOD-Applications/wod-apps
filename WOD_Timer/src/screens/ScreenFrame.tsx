import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useKeepAwake } from 'expo-keep-awake';
import { ScreenHeader } from '@wod/ui';
import { useWindowDimensions } from 'react-native';
import { styles } from './styles';

function KeepAwake() {
  useKeepAwake();
  return null;
}

export function ScreenFrame({ children, keepAwake = false }: { children: React.ReactNode; keepAwake?: boolean }) {
  const { width, height } = useWindowDimensions();
  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="light" />
      {keepAwake && <KeepAwake />}
      <ScreenHeader name="WOD TIMER" compact={width > height} />
      {children}
    </SafeAreaView>
  );
}
