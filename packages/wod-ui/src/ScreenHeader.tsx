import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppBrand } from './AppBrand';

export function ScreenHeader({ name, compact = false }: { name: string; compact?: boolean }) {
  return (
    <View style={[styles.header, compact && styles.compact]}>
      <AppBrand name={name} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { height: 92, alignItems: 'center', justifyContent: 'center' },
  compact: { height: 54 },
});
