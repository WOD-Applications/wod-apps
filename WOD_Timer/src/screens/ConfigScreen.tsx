import React from 'react';
import { Redirect, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Constants from 'expo-constants';
import { Text, useWindowDimensions, View } from 'react-native';
import { ActionButton, AppScreen, COLORS, formatDuration, Panel, useTranslations } from '@wod/ui';
import { useWorkout } from '../workoutContext';
import { PresetButton, Stepper } from './controls';
import { styles } from './styles';

const APP_VERSION = Constants.expoConfig?.version ?? '1.0.0';

export default function ConfigScreen() {
  const t = useTranslations();
  const { width, height } = useWindowDimensions();
  const landscape = width > height;
  const compactConfig = landscape || height < 700;
  const { status, effortSeconds, restSeconds, totalRounds, preset, totalDuration, setEffortSeconds,
    setRestSeconds, setTotalRounds, setPreset, applyPreset } = useWorkout();
  if (status === 'running') return <Redirect href="/timer" />;
  return (

      <AppScreen
        brand="WOD TIMER"
        version={APP_VERSION}
        compact={landscape}
        hideActionSlot={landscape}
        bodyStyle={styles.configShellBody}
        action={landscape ? null : <ActionButton title={t('common.continue')} onPress={() => router.replace('/ready')} />}
      >
        <StatusBar style="light" />
        <View style={[styles.configLayout, landscape && styles.configLayoutLandscape, compactConfig && styles.configLayoutCompact, compactConfig && landscape && styles.configLayoutCompactLandscape]}>
          <View style={[styles.sectionHeading, landscape && styles.sectionHeadingLandscape, compactConfig && styles.sectionHeadingCompact]}>
            <Text style={[styles.title, compactConfig && styles.titleCompact]}>{t('common.configure')}</Text>
            <View style={[styles.presetRow, landscape && styles.presetRowLandscape]}>
              <PresetButton title="TABATA" detail={t('timer.tabataDetail')} color={COLORS.green}
                selected={preset === 'tabata'} onPress={() => applyPreset('tabata')} compact={compactConfig} />
              <PresetButton title="EMOM" detail={t('timer.emomDetail')} color={COLORS.green}
                selected={preset === 'emom'} onPress={() => applyPreset('emom')} compact={compactConfig} />
            </View>
          </View>
          <View style={[styles.configBody, landscape && styles.configBodyLandscape, compactConfig && styles.configBodyCompact]}>
            <Panel variant="plain" style={[landscape && styles.settingsCardLandscape, compactConfig && styles.settingsCardCompact]}>
              <Stepper label={t('timer.effort')} value={effortSeconds} unit="s" tint={COLORS.green}
                onDecrease={() => { setPreset('custom'); setEffortSeconds((v) => Math.max(5, v - 5)); }}
                onIncrease={() => { setPreset('custom'); setEffortSeconds((v) => Math.min(300, v + 5)); }} compact={compactConfig} />
              <View style={styles.divider} />
              <Stepper label={t('timer.rest')} value={restSeconds} unit="s" tint={COLORS.blue}
                onDecrease={() => { setPreset('custom'); setRestSeconds((v) => Math.max(0, v - 5)); }}
                onIncrease={() => { setPreset('custom'); setRestSeconds((v) => Math.min(300, v + 5)); }} compact={compactConfig} />
              <View style={styles.divider} />
              <Stepper label={t('timer.rounds')} value={totalRounds} unit="" tint={COLORS.white}
                onDecrease={() => { setPreset('custom'); setTotalRounds((v) => Math.max(1, v - 1)); }}
                onIncrease={() => { setPreset('custom'); setTotalRounds((v) => Math.min(99, v + 1)); }} compact={compactConfig} />
            </Panel>
            {landscape ? (
              <View style={styles.landscapeAside}>
                <View style={[styles.durationCard, styles.durationCardLandscape]}>
                  <Text style={styles.mutedLabel}>{t('timer.total')}</Text>
                  <Text style={styles.durationValue}>{formatDuration(totalDuration)}</Text>
                </View>
                <ActionButton title={t('common.continue')} onPress={() => router.replace('/ready')} compact />
              </View>
            ) : (
              <View style={styles.durationCard}>
                <Text style={styles.mutedLabel}>{t('timer.total')}</Text>
                <Text style={styles.durationValue}>{formatDuration(totalDuration)}</Text>
              </View>
            )}
          </View>
        </View>
      </AppScreen>
  );
}
