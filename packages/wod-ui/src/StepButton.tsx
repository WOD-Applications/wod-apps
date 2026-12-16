import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { COLORS } from './tokens';

type Props = {
  direction: 'increase' | 'decrease';
  accessibilityLabel: string;
  onPress: () => void;
};

export function StepButton({ direction, accessibilityLabel, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={4}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Text style={styles.symbol}>{direction === 'increase' ? '+' : '−'}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { width: 40, height: 40, borderRadius: 12, borderWidth: 1.5, borderColor: COLORS.muted, alignItems: 'center', justifyContent: 'center' },
  symbol: { color: COLORS.white, fontSize: 25, lineHeight: 28, fontWeight: '500' },
  pressed: { opacity: 0.75 },
});
