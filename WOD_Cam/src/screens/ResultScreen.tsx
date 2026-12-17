import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, View } from 'react-native';
import { ActionButton as PrimaryButton, COLORS, useTranslations } from '@wod/ui';
import type { RecordingController } from '../useRecordingController';
import { formatTime } from '../formatTime';
import { ScreenHeader } from './ScreenHeader';
import { styles } from './styles';

export default function ResultScreen({ controller }: { controller: RecordingController }) {
  const t = useTranslations();
  const { screen, timeCap, saveMessage, reset } = controller;
  if (screen === 'saving') {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="light" />
        <View style={styles.doneContent}>
          <ScreenHeader />
          <View style={[styles.doneBadge, { borderColor: COLORS.orange }]}><Text style={styles.doneIcon}>✓</Text></View>
          <Text style={styles.doneEyebrow}>{t('cam.workoutDone')}</Text>
          <Text style={styles.doneTitle}>{t('cam.savingTitle')}</Text>
          <Text style={styles.bodyCopy}>{t('cam.savingCopy')}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <View style={styles.doneContent}>
        <ScreenHeader />
        <View style={[styles.doneBadge, { borderColor: COLORS.orange }]}><Text style={styles.doneIcon}>✓</Text></View>
        <Text style={styles.doneEyebrow}>{t('cam.workoutDone')}</Text>
        <Text style={styles.doneTitle}>{t('cam.doneTitle')}</Text>
        <View style={styles.resultCard}>
          <Text style={styles.sectionLabel}>TIME CAP</Text>
          <Text style={styles.resultTime}>{formatTime(timeCap)}</Text>
          <Text style={styles.resultMessage}>{saveMessage ? t(saveMessage) : ''}</Text>
        </View>
        <PrimaryButton title={t('cam.new')} onPress={reset} color={COLORS.orange} />
        <Text style={styles.footerNote}>{t('cam.tagline')}</Text>
      </View>
    </SafeAreaView>
  );
}
