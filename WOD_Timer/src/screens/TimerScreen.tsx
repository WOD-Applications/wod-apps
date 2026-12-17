import React from 'react';
import { Redirect } from 'expo-router';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';
import { ActionButton, formatDuration, useTranslations } from '@wod/ui';
import { useWorkout } from '../workoutContext';
import { ScreenFrame } from './ScreenFrame';
import { styles } from './styles';

export default function TimerScreen() {
  const t = useTranslations();
  const { width, height } = useWindowDimensions();
  const landscape = width > height;
  const { status, phase, phaseTint, secondsLeft, round, totalRounds, paused, togglePaused, finishWorkout } = useWorkout();
  if (status === 'done') return <Redirect href="/done" />;
  if (status === 'idle') return <Redirect href="/" />;
  return (
    <ScreenFrame keepAwake>
        <View style={[styles.page, styles.timerPage, landscape && styles.timerPageLandscape]}>
          <View style={[styles.timerCenter, landscape && styles.timerCenterLandscape]}>
            <Text style={[styles.phaseLabel, { color: phaseTint }]}>
              {phase === 'start' ? t('timer.ready') : phase === 'effort' ? t('timer.effort') : t('timer.rest')}
            </Text>
            <View style={[styles.timerRing, { borderColor: phaseTint }, landscape && styles.timerRingLandscape]}>
              <Text style={[styles.timerDigits, landscape && styles.timerDigitsLandscape]}>
                {phase === 'start' ? secondsLeft.toString().padStart(2, '0') : formatDuration(secondsLeft)}
              </Text>
            </View>
            <Text style={styles.roundText}>{t('timer.round', { round, total: totalRounds })}</Text>
            <View style={styles.dotsRow}>
              {Array.from({ length: Math.min(totalRounds, 12) }).map((_, index) => (
                <View key={index} style={[styles.dot, index < round && { backgroundColor: phaseTint }]} />
              ))}
            </View>
          </View>
          <View style={[styles.timerControls, landscape && styles.timerControlsLandscape]}>
            <ActionButton title={paused ? t('timer.resume') : t('timer.pause')} onPress={togglePaused} outline compact={landscape} />
            <Pressable onPress={finishWorkout} style={styles.textButton}>
              <Text style={styles.secondaryText}>{t('common.finish')}</Text>
            </Pressable>
          </View>
        </View>
    </ScreenFrame>
  );
}
