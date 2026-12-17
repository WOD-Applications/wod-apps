import React from 'react';
import { CameraView } from 'expo-camera';
import { useKeepAwake } from 'expo-keep-awake';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ActionButton as PrimaryButton, COLORS, useTranslations } from '@wod/ui';
import type { RecordingController } from '../useRecordingController';
import { formatTime } from '../formatTime';
import { styles } from './styles';

function KeepAwakeWhileRecording() {
  useKeepAwake();
  return null;
}

export default function CameraScreen({ controller }: { controller: RecordingController }) {
  const t = useTranslations();
  const { screen, facing, torch, setTorch, recordingReady, cameraRef, cameraError,
    setCameraError, startCameraRecording, leaveCamera, countdown, remaining, timeCap,
    stopRecording, startWorkout } = controller;
    const isCountdown = screen === 'countdown';
    const isWorkout = screen === 'workout';
    const phaseColor = isCountdown ? COLORS.orange : isWorkout ? COLORS.green : COLORS.white;
    return (
      <View style={styles.cameraRoot}>
        <StatusBar style="light" hidden />
        <KeepAwakeWhileRecording />
        <CameraView
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          facing={facing}
          enableTorch={torch}
          mode="video"
          onCameraReady={startCameraRecording}
          onMountError={() => setCameraError('cam.cameraError')}
        />
        <View pointerEvents="none" style={styles.cameraScrim} />

        <SafeAreaView style={styles.cameraOverlay}>
          <View style={styles.cameraTopRow}>
            <Pressable accessibilityLabel={t('cam.finishVideo')} onPress={leaveCamera} style={styles.cameraIconButton}><Text style={styles.cameraIconText}>×</Text></Pressable>
            <View style={styles.recordingPill}>
              <View style={[styles.recordingDot, !recordingReady && styles.dotMuted]} />
              <Text style={styles.recordingText}>{recordingReady ? t('cam.recording') : t('common.camera')}</Text>
            </View>
            <View style={styles.cameraFacingPill}><Text style={styles.cameraFacingText}>{facing === 'back' ? t('common.back') : t('common.selfie')}</Text></View>
          </View>

          {cameraError ? <View style={styles.cameraError}><Text style={styles.cameraErrorText}>{t(cameraError)}</Text></View> : null}

          {isCountdown || isWorkout ? (
            <View style={styles.timerOverlay}>
              <Text style={[styles.phaseLabel, { color: phaseColor }]}>{isCountdown ? t('cam.countdown') : 'TIME CAP'}</Text>
              <Text style={[styles.cameraTimer, { color: phaseColor }]}>{isCountdown ? `00:${countdown.toString().padStart(2, '0')}` : formatTime(remaining)}</Text>
              <Text style={styles.timerHint}>{isCountdown ? t('cam.countdownHint') : t('cam.inProgress')}</Text>
            </View>
          ) : (
            <View style={styles.framingGuide}>
              <Text style={styles.framingEyebrow}>{t('cam.frame')}</Text>
              <Text style={styles.framingTitle}>{t('cam.frameTitle')}</Text>
              <Text style={styles.framingCopy}>{t('cam.frameCopy')}</Text>
            </View>
          )}

          <View style={styles.cameraBottom}>
            {isWorkout ? (
              <View style={styles.bottomTimerRow}>
                <View><Text style={styles.bottomCaption}>{t('cam.remaining')}</Text><Text style={styles.bottomTime}>{formatTime(remaining)}</Text></View>
                <Pressable accessibilityRole="button" accessibilityLabel={t('cam.finishVideo')} onPress={stopRecording} style={styles.stopButton}><View style={styles.stopSquare} /></Pressable>
              </View>
            ) : isCountdown ? (
              <View style={styles.countdownHintBox}>
                <Text style={styles.countdownHintTitle}>{t('cam.startIn', { seconds: countdown })}</Text>
                <Text style={styles.countdownHintCopy}>{t('cam.videoContinues')}</Text>
              </View>
            ) : (
              <>
                <View style={styles.capSummary}>
                  <View>
                    <Text style={styles.bottomCaption}>{t('cam.configured')}</Text>
                    <Text style={styles.capSummaryTime}>{formatTime(timeCap)}</Text>
                  </View>
                  <Pressable onPress={leaveCamera}><Text style={styles.editCap}>{t('common.finish')}</Text></Pressable>
                </View>
                <PrimaryButton title={recordingReady ? t('cam.start') : t('cam.preparing')} onPress={startWorkout} color={COLORS.orange} disabled={!recordingReady} />
                <Pressable onPress={() => setTorch((value) => !value)} style={styles.torchButton}>
                  <Text style={styles.torchText}>{torch ? t('cam.torchOn') : t('cam.torchOff')}</Text>
                </Pressable>
              </>
            )}
          </View>
        </SafeAreaView>
      </View>
    );
}
