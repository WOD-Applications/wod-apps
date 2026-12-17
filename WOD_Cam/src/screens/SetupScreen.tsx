import React from 'react';
import { StatusBar } from 'expo-status-bar';
import Constants from 'expo-constants';
import { Text, View } from 'react-native';
import { ActionButton, AppScreen, COLORS, Panel, SelectionButton, StepButton, useTranslations } from '@wod/ui';
import type { RecordingController } from '../useRecordingController';
import { formatTime } from '../formatTime';
import { styles } from './styles';

const APP_VERSION = Constants.expoConfig?.version ?? '1.0.0';
const PRESETS = [8, 12, 20];

export default function SetupScreen({ controller }: { controller: RecordingController }) {
  const t = useTranslations();
  const { timeCap, setTimeCap, facing, setFacing, goToCamera, adjustCap, cameraError } = controller;
  return (

      <AppScreen
        brand="WOD CAM"
        version={APP_VERSION}
        bodyStyle={styles.setupBody}
        action={<ActionButton title={t('common.continue')} onPress={goToCamera} color={COLORS.green} />}
        footerNote={<Text style={styles.footerNote}>{t('cam.videoNote')}</Text>}
      >
        <StatusBar style="light" />
        <View style={styles.setupContent}>
          <View style={styles.introBlock}>
            <Text style={styles.title}>{t('common.configure')}</Text>
          </View>

          <Panel>
            <View style={styles.cardHeadingRow}>
              <View>
                <Text style={styles.cardTitle}>{t('cam.timeCap')}</Text>
              </View>
            </View>

            <View style={styles.capDisplay}>
              <StepButton direction="decrease" accessibilityLabel={t('cam.reduce')} onPress={() => adjustCap(-30)} />
              <View style={styles.capTimeWrap}>
                <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={styles.capTime}>{formatTime(timeCap)}</Text>
                <Text style={styles.capUnit}>{t('cam.minSec')}</Text>
              </View>
              <StepButton direction="increase" accessibilityLabel={t('cam.increase')} onPress={() => adjustCap(30)} />
            </View>

            <Text style={styles.sectionLabel}>{t('cam.presets')}</Text>
            <View style={styles.presetGrid}>
              {PRESETS.map((minutes) => {
                const selected = timeCap === minutes * 60;
                return (
                  <SelectionButton key={minutes} selected={selected} variant="filled"
                    onPress={() => setTimeCap(minutes * 60)}>
                    <Text style={[styles.presetText, selected && styles.presetSelectedText]}>{minutes}′</Text>
                  </SelectionButton>
                );
              })}
            </View>
          </Panel>

          <Panel style={styles.cameraChoiceRow}>
            <Text style={styles.sectionLabel}>{t('common.camera')}</Text>
            <View style={styles.cameraChoiceButtons}>
              {([
                ['back', t('common.back')],
                ['front', t('common.selfie')],
              ] as const).map(([side, label]) => (
                <SelectionButton key={side} selected={facing === side} variant="raised" onPress={() => setFacing(side)}>
                  <Text style={[styles.cameraChoiceText, facing === side && styles.cameraChoiceTextSelected]}>{label}</Text>
                </SelectionButton>
              ))}
            </View>
          </Panel>

          {cameraError ? <Text style={styles.errorText}>{t(cameraError)}</Text> : null}
        </View>
      </AppScreen>
  );
}
