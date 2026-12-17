import React from 'react';
import { Redirect, router } from 'expo-router';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';
import { ActionButton, COLORS, formatDuration, useTranslations } from '@wod/ui';
import { useWorkout } from '../workoutContext';
import { SummaryItem } from './controls';
import { ScreenFrame } from './ScreenFrame';
import { styles } from './styles';

export default function DoneScreen() {
  const t = useTranslations();
  const { width, height } = useWindowDimensions();
  const landscape = width > height;
  const { status, totalRounds, totalDuration, startWorkout, resetSession } = useWorkout();
  if (status !== 'done') return <Redirect href="/" />;
  return (
    <ScreenFrame>
        <View style={[styles.page, styles.centerPage, landscape && styles.doneLandscape]}>
          <View style={styles.doneMain}>
            <Text style={styles.checkmark}>✓</Text>
            <Text style={styles.title}>{t('timer.done')}</Text>
            <Text style={styles.subtitle}>{t('timer.good')}</Text>
          </View>
          <View style={[styles.resultRow, landscape && styles.resultColumn]}>
            <SummaryItem value={`${totalRounds}`} label={t('timer.roundsShort')} />
            <SummaryItem value={formatDuration(totalDuration)} label={t('timer.total')} />
          </View>
          <View style={landscape ? styles.doneCta : styles.fullCta}>
            <ActionButton title={t('timer.again')} onPress={() => { startWorkout(); router.replace('/timer'); }} color={COLORS.orange} />
            <Pressable onPress={() => { resetSession(); router.replace('/'); }} style={styles.textButton}>
              <Text style={styles.secondaryText}>{t('timer.settings')}</Text>
            </Pressable>
          </View>
        </View>
    </ScreenFrame>
  );
}
