import React from 'react';
import { Redirect, router } from 'expo-router';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';
import { ActionButton, COLORS, useTranslations } from '@wod/ui';
import { useWorkout } from '../workoutContext';
import { SummaryItem } from './controls';
import { ScreenFrame } from './ScreenFrame';
import { styles } from './styles';

export default function ReadyScreen() {
  const t = useTranslations();
  const { width, height } = useWindowDimensions();
  const landscape = width > height;
  const { status, preset, effortSeconds, restSeconds, totalRounds, startWorkout, resetSession } = useWorkout();
  if (status === 'running') return <Redirect href="/timer" />;
  return (
    <ScreenFrame>
        <View style={[styles.page, styles.centerPage, landscape && styles.readyLandscape]}>
          <View style={styles.readyMain}>
            <Text style={styles.kicker}>{preset === 'tabata' ? t('timer.tabata') : preset === 'emom' ? t('timer.emom') : t('timer.custom')}</Text>
            <Text style={styles.title}>{t('timer.ready')}</Text>
            <Text style={styles.readyNumber}>10</Text>
            <Text style={styles.mutedLabel}>{t('timer.secondsBefore')}</Text>
          </View>
          <View style={[styles.summaryRow, landscape && styles.summaryColumn]}>
            <SummaryItem value={`${effortSeconds} s`} label={t('timer.effort')} tint={COLORS.green} />
            <SummaryItem value={`${restSeconds} s`} label={t('timer.rest')} tint={COLORS.blue} />
            <SummaryItem value={`${totalRounds}`} label={t('timer.roundsShort')} />
          </View>
          <View style={landscape ? styles.readyCta : styles.fullCta}>
            <ActionButton title={t('timer.start')} onPress={() => { startWorkout(); router.replace('/timer'); }} color={COLORS.orange} />
            <Pressable onPress={() => { resetSession(); router.replace('/'); }} style={styles.textButton}>
              <Text style={styles.secondaryText}>{t('timer.settings')}</Text>
            </Pressable>
          </View>
        </View>
    </ScreenFrame>
  );
}
