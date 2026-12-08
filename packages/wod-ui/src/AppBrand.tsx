import React from 'react';
import { StyleSheet, Text } from 'react-native';

export function AppBrand({ name }: { name: string }) {
  return <Text style={styles.brand}>{name}</Text>;
}

const styles = StyleSheet.create({
  brand: {
    color: '#F7F8FA',
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 1.5,
    textAlign: 'center',
  },
});
