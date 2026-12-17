import React from 'react';
import { Text, View } from 'react-native';
import { COLORS, SelectionButton, StepButton, useTranslations } from '@wod/ui';
import { styles } from './styles';

export function Stepper({
  label,
  value,
  unit,
  tint,
  onDecrease,
  onIncrease,
  compact = false,
}: {
  label: string;
  value: number;
  unit: string;
  tint: string;
  onDecrease: () => void;
  onIncrease: () => void;
  compact?: boolean;
}) {
  const t = useTranslations();
  return (
    <View style={[styles.stepperRow, compact && styles.stepperRowCompact]}>
      <Text style={[styles.stepperLabel, { color: tint }]}>{label}</Text>
      <View style={styles.stepperControls}>
        <StepButton direction="decrease" accessibilityLabel={t('common.decrease', { label })} onPress={onDecrease} />
        <Text style={[styles.stepperValue, { color: tint }]}>{value} {unit}</Text>
        <StepButton direction="increase" accessibilityLabel={t('common.increase', { label })} onPress={onIncrease} />
      </View>
    </View>
  );
}

export function PresetButton({
  title,
  detail,
  color,
  selected,
  onPress,
  compact = false,
}: {
  title: string;
  detail: string;
  color: string;
  selected: boolean;
  onPress: () => void;
  compact?: boolean;
}) {
  return (
    <SelectionButton selected={selected} color={color} onPress={onPress}
      style={[styles.presetButton, compact && styles.presetCompact]}>
      <Text style={[styles.presetTitle, { color }]}>{title}</Text>
      <Text style={styles.presetDetail}>{detail}</Text>
    </SelectionButton>
  );
}

export function SummaryItem({ value, label, tint = COLORS.white }: { value: string; label: string; tint?: string }) {
  return (
    <View style={styles.summaryItem}>
      <Text style={[styles.summaryValue, { color: tint }]}>{value}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}
