import React from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';
import { COLORS } from './tokens';

type Props = ViewProps & { variant?: 'outlined' | 'plain' };

export function Panel({ variant = 'outlined', style, ...props }: Props) {
  return <View {...props} style={[styles.panel, variant === 'outlined' ? styles.outlined : styles.plain, style]} />;
}

const styles = StyleSheet.create({
  panel: { backgroundColor: COLORS.panel },
  outlined: { borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#30363F' },
  plain: { borderRadius: 18, paddingHorizontal: 18, paddingVertical: 6 },
});
