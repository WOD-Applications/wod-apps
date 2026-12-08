import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { COLORS } from './tokens';

type ActionButtonProps = {
  title: string;
  onPress: () => void;
  color?: string;
  outline?: boolean;
  compact?: boolean;
  disabled?: boolean;
  darkText?: boolean;
};

export function ActionButton({
  title,
  onPress,
  color = COLORS.green,
  outline = false,
  compact = false,
  disabled = false,
  darkText = true,
}: ActionButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        compact && styles.compact,
        outline ? styles.outline : { backgroundColor: color },
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Text style={[styles.label, outline ? styles.outlineText : darkText ? styles.darkText : styles.lightText]}>
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 58,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  compact: { minHeight: 52, minWidth: 160 },
  outline: { borderColor: COLORS.white, borderWidth: 2, backgroundColor: 'transparent' },
  label: { color: COLORS.white, fontSize: 15, fontWeight: '900', letterSpacing: 0.7 },
  outlineText: { color: COLORS.white },
  darkText: { color: COLORS.background },
  lightText: { color: COLORS.white },
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.5 },
});
