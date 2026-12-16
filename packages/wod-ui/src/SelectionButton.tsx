import React, { type ReactNode } from 'react';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { COLORS } from './tokens';

type Props = {
  children: ReactNode;
  selected: boolean;
  onPress: () => void;
  variant?: 'tinted' | 'filled' | 'raised';
  color?: string;
  style?: StyleProp<ViewStyle>;
};

export function SelectionButton({ children, selected, onPress, variant = 'tinted', color = COLORS.green, style }: Props) {
  const backgroundColor = selected
    ? variant === 'filled' ? color : variant === 'raised' ? '#27372E' : color + '20'
    : variant === 'raised' ? COLORS.raised : COLORS.panel;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variant === 'raised' && styles.raised,
        { borderColor: selected ? color : COLORS.track, backgroundColor },
        style,
        pressed && styles.pressed,
      ]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { flex: 1, minHeight: 50, alignItems: 'center', justifyContent: 'center', borderRadius: 13, borderWidth: 1.5, paddingHorizontal: 12, paddingVertical: 6 },
  raised: { minHeight: 44, borderRadius: 10, borderWidth: 1, paddingHorizontal: 0, paddingVertical: 0 },
  pressed: { opacity: 0.75 },
});
