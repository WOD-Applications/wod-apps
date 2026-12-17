import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useKeepAwake } from 'expo-keep-awake';
import { AppBrand } from '@wod/ui';
import { View } from 'react-native';
import { styles } from './styles';

function KeepAwake() {
  useKeepAwake();
  return null;
}

export function ScreenFrame({ children, keepAwake = false }: { children: React.ReactNode; keepAwake?: boolean }) {
  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="light" />
      {keepAwake && <KeepAwake />}
      <View style={styles.header}><AppBrand name="WOD TIMER" /></View>
      {children}
    </SafeAreaView>
  );
}
