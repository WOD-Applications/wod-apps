import { CameraView, useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import { ActionButton as PrimaryButton, AppBrand, AppScreen, COLORS, formatDuration } from '@wod/ui';
import Constants from 'expo-constants';
import { useKeepAwake } from 'expo-keep-awake';
import * as MediaLibrary from 'expo-media-library/legacy';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

type Screen = 'setup' | 'camera' | 'countdown' | 'workout' | 'saving' | 'done';

const APP_VERSION = Constants.expoConfig?.version ?? '1.0.0';

const PRESETS = [8, 12, 20];

function formatTime(seconds: number) {
  return formatDuration(seconds, 'ceil');
}

function KeepAwakeWhileRecording() {
  useKeepAwake();
  return null;
}

function AppHeader() {
  return (
    <View style={styles.header}>
      <AppBrand name="WOD CAM" />
    </View>
  );
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('setup');
  const [timeCap, setTimeCap] = useState(12 * 60);
  const [remaining, setRemaining] = useState(12 * 60);
  const [countdown, setCountdown] = useState(10);
  const [facing, setFacing] = useState<'back' | 'front'>('back');
  const [torch, setTorch] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const [microphonePermission, requestMicrophonePermission] = useMicrophonePermissions();
  const [recordingReady, setRecordingReady] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [cameraError, setCameraError] = useState('');

  const cameraRef = useRef<CameraView | null>(null);
  const recordingStarted = useRef(false);
  const recordingStopped = useRef(false);
  const finishRequested = useRef(false);
  const startedAt = useRef(0);
  const recordingResult = useRef<Promise<{ uri: string } | undefined> | null>(null);
  const timeCapRef = useRef(timeCap);

  useEffect(() => { timeCapRef.current = timeCap; }, [timeCap]);

  const goToCamera = useCallback(async () => {
    setCameraError('');
    if (!permission?.granted) {
      const response = await requestPermission();
      if (!response.granted) {
        setCameraError('Autorise la caméra dans les réglages de ton téléphone pour filmer ton WOD.');
        return;
      }
    }
    if (!microphonePermission?.granted) {
      const response = await requestMicrophonePermission();
      if (!response.granted) {
        setCameraError('Autorise le micro pour enregistrer ta présentation et le son du WOD.');
        return;
      }
    }
    recordingStarted.current = false;
    recordingStopped.current = false;
    finishRequested.current = false;
    setRecordingReady(false);
    setRemaining(timeCap);
    setScreen('camera');
  }, [microphonePermission?.granted, permission?.granted, requestMicrophonePermission, requestPermission, timeCap]);

  const saveRecording = useCallback(async () => {
    if (finishRequested.current) return;
    finishRequested.current = true;
    setScreen('saving');
    try {
      const result = await recordingResult.current;
      if (!result?.uri) throw new Error('La vidéo n’a pas pu être finalisée.');
      const permissionResult = await MediaLibrary.requestPermissionsAsync(true, ['video']);
      if (!permissionResult.granted) {
        setSaveMessage('La vidéo est prête, mais l’accès à la galerie a été refusé. Autorise l’ajout de vidéos dans les réglages pour la conserver.');
      } else {
        await MediaLibrary.saveToLibraryAsync(result.uri);
        setSaveMessage('Ta vidéo a été enregistrée dans Photos / Galerie.');
      }
    } catch (error) {
      setSaveMessage(error instanceof Error ? error.message : 'Impossible d’enregistrer la vidéo.');
    }
    setScreen('done');
  }, []);

  const stopRecording = useCallback(() => {
    if (recordingStopped.current) return;
    recordingStopped.current = true;
    cameraRef.current?.stopRecording();
    void saveRecording();
  }, [saveRecording]);

  const leaveCamera = () => {
    if (recordingStarted.current && !recordingStopped.current) {
      Alert.alert(
        'Terminer la vidéo ?',
        'La présentation et les images déjà filmées seront enregistrées dans ta galerie.',
        [
          { text: 'Continuer', style: 'cancel' },
          { text: 'Terminer & enregistrer', onPress: stopRecording },
        ],
      );
    } else {
      reset();
    }
  };

  const startCameraRecording = useCallback(() => {
    if (recordingStarted.current || !cameraRef.current) return;
    recordingStarted.current = true;
    setRecordingReady(true);
    recordingResult.current = cameraRef.current.recordAsync().catch((error: unknown) => {
      setCameraError(error instanceof Error ? error.message : 'La caméra n’a pas pu démarrer.');
      recordingStarted.current = false;
      setRecordingReady(false);
      return undefined;
    });
  }, []);

  const startWorkout = useCallback(() => {
    if (!recordingStarted.current) {
      Alert.alert('Caméra en préparation', 'Attends une seconde que la caméra soit prête.');
      return;
    }
    setCountdown(10);
    setScreen('countdown');
  }, []);

  useEffect(() => {
    if (screen !== 'countdown') return;
    const endAt = Date.now() + countdown * 1000;
    const interval = setInterval(() => {
      const left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      setCountdown(left);
      if (left === 0) {
        startedAt.current = Date.now();
        setScreen('workout');
      }
    }, 100);
    return () => clearInterval(interval);
    // Countdown is a single 10-second run; the deadline is the source of truth.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen]);

  useEffect(() => {
    if (screen !== 'workout') return;
    const interval = setInterval(() => {
      const elapsed = (Date.now() - startedAt.current) / 1000;
      const left = Math.max(0, timeCapRef.current - elapsed);
      setRemaining(left);
      if (left <= 0) stopRecording();
    }, 100);
    return () => clearInterval(interval);
  }, [screen, stopRecording]);

  const reset = () => {
    recordingStarted.current = false;
    recordingStopped.current = false;
    finishRequested.current = false;
    recordingResult.current = null;
    setSaveMessage('');
    setCameraError('');
    setRecordingReady(false);
    setRemaining(timeCap);
    setScreen('setup');
  };

  const adjustCap = (delta: number) => {
    setTimeCap((current) => Math.min(60 * 60, Math.max(60, current + delta)));
  };

  if (screen === 'setup') {
    return (
      <AppScreen
        brand="WOD CAM"
        version={APP_VERSION}
        bodyStyle={styles.setupBody}
        action={<PrimaryButton title="CONTINUER" onPress={goToCamera} color={COLORS.green} />}
        footerNote={<Text style={styles.footerNote}>La vidéo sera enregistrée dans Photos / Galerie.</Text>}
      >
        <StatusBar style="light" />
        <View style={styles.setupContent}>
          <View style={styles.introBlock}>
            <Text style={styles.title}>CONFIGURATION</Text>
          </View>

          <View style={styles.card}>
            <View style={styles.cardHeadingRow}>
              <View>
                <Text style={styles.cardTitle}>Time cap</Text>
              </View>
            </View>

            <View style={styles.capDisplay}>
              <Pressable accessibilityLabel="Réduire le time cap de 30 secondes" onPress={() => adjustCap(-30)} style={styles.stepButton}>
                <Text style={styles.stepButtonText}>−</Text>
              </Pressable>
              <View style={styles.capTimeWrap}>
                <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={styles.capTime}>{formatTime(timeCap)}</Text>
                <Text style={styles.capUnit}>MIN : SEC</Text>
              </View>
              <Pressable accessibilityLabel="Augmenter le time cap de 30 secondes" onPress={() => adjustCap(30)} style={styles.stepButton}>
                <Text style={styles.stepButtonText}>+</Text>
              </Pressable>
            </View>

            <Text style={styles.sectionLabel}>TEMPS COURANTS</Text>
            <View style={styles.presetGrid}>
              {PRESETS.map((minutes) => {
                const selected = timeCap === minutes * 60;
                return (
                  <Pressable
                    key={minutes}
                    onPress={() => setTimeCap(minutes * 60)}
                    style={[styles.presetButton, selected && styles.presetSelected]}
                  >
                    <Text style={[styles.presetText, selected && styles.presetSelectedText]}>{minutes}′</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.cameraChoiceRow}>
            <Text style={styles.sectionLabel}>CAMÉRA</Text>
            <View style={styles.cameraChoiceButtons}>
              {([
                ['back', 'ARRIÈRE'],
                ['front', 'SELFIE'],
              ] as const).map(([side, label]) => (
                <Pressable key={side} onPress={() => setFacing(side)} style={[styles.cameraChoice, facing === side && styles.cameraChoiceSelected]}>
                  <Text style={[styles.cameraChoiceText, facing === side && styles.cameraChoiceTextSelected]}>{label}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          {cameraError ? <Text style={styles.errorText}>{cameraError}</Text> : null}
        </View>
      </AppScreen>
    );
  }

  if (screen === 'camera' || screen === 'countdown' || screen === 'workout') {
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
          onMountError={(event) => setCameraError(event.message)}
        />
        <View pointerEvents="none" style={styles.cameraScrim} />

        <SafeAreaView style={styles.cameraOverlay}>
          <View style={styles.cameraTopRow}>
            <Pressable accessibilityLabel="Terminer la vidéo" onPress={leaveCamera} style={styles.cameraIconButton}><Text style={styles.cameraIconText}>×</Text></Pressable>
            <View style={styles.recordingPill}>
              <View style={[styles.recordingDot, !recordingReady && styles.dotMuted]} />
              <Text style={styles.recordingText}>{recordingReady ? 'REC  ·  PRÉSENTATION' : 'CAMÉRA'}</Text>
            </View>
            <View style={styles.cameraFacingPill}><Text style={styles.cameraFacingText}>{facing === 'back' ? 'ARRIÈRE' : 'SELFIE'}</Text></View>
          </View>

          {cameraError ? <View style={styles.cameraError}><Text style={styles.cameraErrorText}>{cameraError}</Text></View> : null}

          {isCountdown || isWorkout ? (
            <View style={styles.timerOverlay}>
              <Text style={[styles.phaseLabel, { color: phaseColor }]}>{isCountdown ? 'DÉCOMPTE DE DÉPART' : 'TIME CAP'}</Text>
              <Text style={[styles.cameraTimer, { color: phaseColor }]}>{isCountdown ? `00:${countdown.toString().padStart(2, '0')}` : formatTime(remaining)}</Text>
              <Text style={styles.timerHint}>{isCountdown ? 'PLACE-TOI · LE WOD DÉMARRE APRÈS 10 S' : 'EFFORT EN COURS'}</Text>
            </View>
          ) : (
            <View style={styles.framingGuide}>
              <Text style={styles.framingEyebrow}>CADRE TON WOD</Text>
              <Text style={styles.framingTitle}>Athlète. Matériel. Espace de travail.</Text>
              <Text style={styles.framingCopy}>Présente-toi et vérifie que tout le matériel est visible.</Text>
            </View>
          )}

          <View style={styles.cameraBottom}>
            {isWorkout ? (
              <View style={styles.bottomTimerRow}>
                <View><Text style={styles.bottomCaption}>TEMPS RESTANT</Text><Text style={styles.bottomTime}>{formatTime(remaining)}</Text></View>
                <Pressable onPress={stopRecording} style={styles.stopButton}><View style={styles.stopSquare} /></Pressable>
              </View>
            ) : isCountdown ? (
              <View style={styles.countdownHintBox}>
                <Text style={styles.countdownHintTitle}>DÉPART DANS {countdown} S</Text>
                <Text style={styles.countdownHintCopy}>La vidéo continue. Prends ta position.</Text>
              </View>
            ) : (
              <>
                <View style={styles.capSummary}>
                  <View>
                    <Text style={styles.bottomCaption}>TIME CAP CONFIGURÉ</Text>
                    <Text style={styles.capSummaryTime}>{formatTime(timeCap)}</Text>
                  </View>
                  <Pressable onPress={leaveCamera}><Text style={styles.editCap}>TERMINER</Text></Pressable>
                </View>
                <PrimaryButton title={recordingReady ? 'DÉPART  ·  10 S' : 'PRÉPARATION…'} onPress={startWorkout} color={COLORS.orange} disabled={!recordingReady} />
                <Pressable onPress={() => setTorch((value) => !value)} style={styles.torchButton}>
                  <Text style={styles.torchText}>{torch ? 'ÉCLAIRAGE ACTIVÉ' : 'ACTIVER LA LAMPE'}</Text>
                </Pressable>
              </>
            )}
          </View>
        </SafeAreaView>
      </View>
    );
  }

  if (screen === 'saving') {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="light" />
        <View style={styles.doneContent}>
          <AppHeader />
          <View style={[styles.doneBadge, { borderColor: COLORS.orange }]}><Text style={styles.doneIcon}>✓</Text></View>
          <Text style={styles.doneEyebrow}>WOD TERMINÉ</Text>
          <Text style={styles.doneTitle}>On sauvegarde{ '\n' }ta vidéo.</Text>
          <Text style={styles.bodyCopy}>Encore un instant, elle arrive dans ta galerie.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <View style={styles.doneContent}>
        <AppHeader />
        <View style={[styles.doneBadge, { borderColor: COLORS.orange }]}><Text style={styles.doneIcon}>✓</Text></View>
        <Text style={styles.doneEyebrow}>WOD TERMINÉ</Text>
        <Text style={styles.doneTitle}>Bien joué.{ '\n' }C’est dans la boîte.</Text>
        <View style={styles.resultCard}>
          <Text style={styles.sectionLabel}>TIME CAP</Text>
          <Text style={styles.resultTime}>{formatTime(timeCap)}</Text>
          <Text style={styles.resultMessage}>{saveMessage}</Text>
        </View>
        <PrimaryButton title="NOUVEAU WOD" onPress={reset} color={COLORS.orange} />
        <Text style={styles.footerNote}>WOD CAM  ·  FILMÉ DEPUIS LE PREMIER MOT</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  setupBody: { paddingHorizontal: 0 },
  setupContent: { flex: 1, paddingHorizontal: 24, paddingTop: 16, paddingBottom: 8 },
  header: { height: 28, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  introBlock: { marginBottom: 10 },
  title: { color: COLORS.white, fontSize: 25, lineHeight: 30, fontWeight: '900', letterSpacing: 0 },
  bodyCopy: { color: COLORS.muted, fontSize: 14, lineHeight: 21, marginTop: 12 },
  card: { backgroundColor: COLORS.panel, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#30363F' },
  cardHeadingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { color: COLORS.white, fontSize: 18, fontWeight: '800' },
  capDisplay: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8, marginBottom: 10 },
  capTimeWrap: { alignItems: 'center', flex: 1 },
  capTime: { color: COLORS.white, fontSize: 38, flexShrink: 1, fontWeight: '800', letterSpacing: 1, fontVariant: ['tabular-nums'] },
  capUnit: { color: COLORS.muted, fontSize: 9, fontWeight: '800', letterSpacing: 1.6, marginTop: 2 },
  stepButton: { width: 40, height: 40, borderRadius: 12, borderWidth: 1.5, borderColor: COLORS.muted, alignItems: 'center', justifyContent: 'center' },
  stepButtonText: { color: COLORS.white, fontSize: 25, lineHeight: 28, fontWeight: '500' },
  sectionLabel: { color: COLORS.muted, fontSize: 9, letterSpacing: 1.3, fontWeight: '800', marginBottom: 6 },
  presetGrid: { flexDirection: 'row', gap: 10 },
  presetButton: { flex: 1, minHeight: 50, alignItems: 'center', justifyContent: 'center', borderRadius: 13, borderWidth: 1.5, borderColor: COLORS.track, paddingHorizontal: 12, paddingVertical: 6 },
  presetSelected: { backgroundColor: COLORS.green, borderColor: COLORS.green },
  presetText: { color: COLORS.muted, fontSize: 18, fontWeight: '900', letterSpacing: 0.6 },
  presetSelectedText: { color: COLORS.background },
  cameraChoiceRow: { marginTop: 10, marginBottom: 10, padding: 14, backgroundColor: COLORS.panel, borderRadius: 16, borderWidth: 1, borderColor: '#30363F' },
  cameraChoiceButtons: { flexDirection: 'row', gap: 8 },
  cameraChoice: { flex: 1, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 10, borderWidth: 1, borderColor: COLORS.track, backgroundColor: COLORS.raised },
  cameraChoiceSelected: { borderColor: COLORS.green, backgroundColor: '#27372E' },
  cameraChoiceText: { color: COLORS.muted, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  cameraChoiceTextSelected: { color: COLORS.green },
  footerNote: { color: COLORS.muted, fontSize: 10, textAlign: 'center', letterSpacing: 0.4, marginTop: 8 },
  errorText: { color: COLORS.red, fontSize: 12, lineHeight: 18, marginBottom: 12 },

  cameraRoot: { flex: 1, backgroundColor: '#090A0C' },
  cameraScrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.12)' },
  cameraOverlay: { flex: 1, justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 10, paddingBottom: 12 },
  cameraTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cameraIconButton: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(20,22,25,0.78)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  cameraIconText: { color: COLORS.white, fontSize: 24, fontWeight: '500', lineHeight: 27 },
  cameraFacingPill: { borderRadius: 20, paddingHorizontal: 13, paddingVertical: 11, backgroundColor: 'rgba(20,22,25,0.78)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  cameraFacingText: { color: COLORS.white, fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  recordingPill: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: 'rgba(20,22,25,0.78)', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 9 },
  recordingDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.red },
  dotMuted: { backgroundColor: COLORS.orange },
  recordingText: { color: COLORS.white, fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  framingGuide: { alignSelf: 'center', width: '86%', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.38)', backgroundColor: 'rgba(15,17,20,0.72)', padding: 20 },
  framingEyebrow: { color: COLORS.green, fontSize: 10, fontWeight: '900', letterSpacing: 1.4 },
  framingTitle: { color: COLORS.white, fontSize: 22, lineHeight: 27, fontWeight: '800', marginTop: 9 },
  framingCopy: { color: '#D5D8DC', fontSize: 13, lineHeight: 19, marginTop: 8 },
  timerOverlay: { alignItems: 'center', marginTop: -12 },
  phaseLabel: { fontSize: 12, fontWeight: '900', letterSpacing: 2 },
  cameraTimer: { fontSize: 72, fontWeight: '900', letterSpacing: 1, fontVariant: ['tabular-nums'], textShadowColor: 'rgba(0,0,0,0.6)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 8 },
  timerHint: { color: COLORS.white, fontSize: 9, fontWeight: '800', letterSpacing: 1.2, textAlign: 'center' },
  cameraBottom: { paddingBottom: 8 },
  capSummary: { minHeight: 78, flexDirection: 'row', alignItems: 'center', marginBottom: 14, borderRadius: 10, paddingHorizontal: 16, backgroundColor: 'rgba(20,22,25,0.84)' },
  bottomCaption: { color: COLORS.muted, fontSize: 9, fontWeight: '800', letterSpacing: 1.2 },
  capSummaryTime: { color: COLORS.white, fontSize: 26, fontWeight: '900', marginTop: 3, fontVariant: ['tabular-nums'] },
  editCap: { color: COLORS.green, fontSize: 10, fontWeight: '900', letterSpacing: 1, marginLeft: 'auto' },
  torchButton: { alignSelf: 'center', padding: 14 },
  torchText: { color: COLORS.white, fontSize: 9, fontWeight: '800', letterSpacing: 1.2 },
  countdownHintBox: { alignItems: 'center', borderRadius: 10, padding: 17, backgroundColor: 'rgba(20,22,25,0.84)' },
  countdownHintTitle: { color: COLORS.orange, fontSize: 14, fontWeight: '900', letterSpacing: 1 },
  countdownHintCopy: { color: COLORS.white, fontSize: 12, marginTop: 5 },
  bottomTimerRow: { minHeight: 78, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 10, paddingHorizontal: 18, backgroundColor: 'rgba(20,22,25,0.88)' },
  bottomTime: { color: COLORS.green, fontSize: 28, fontWeight: '900', marginTop: 3, fontVariant: ['tabular-nums'] },
  stopButton: { width: 54, height: 54, borderRadius: 27, borderWidth: 2, borderColor: COLORS.white, alignItems: 'center', justifyContent: 'center' },
  stopSquare: { width: 17, height: 17, backgroundColor: COLORS.red, borderRadius: 3 },
  cameraError: { marginTop: 18, backgroundColor: 'rgba(0,0,0,0.76)', borderRadius: 8, padding: 12 },
  cameraErrorText: { color: COLORS.white, fontSize: 12 },

  doneContent: { flex: 1, paddingHorizontal: 24, paddingTop: 20, paddingBottom: 24, justifyContent: 'center' },
  doneBadge: { width: 72, height: 72, borderRadius: 36, borderWidth: 2, alignItems: 'center', justifyContent: 'center', marginTop: 38, marginBottom: 22 },
  doneIcon: { color: COLORS.orange, fontSize: 33, fontWeight: '700' },
  doneEyebrow: { color: COLORS.orange, fontSize: 11, fontWeight: '900', letterSpacing: 1.6 },
  doneTitle: { color: COLORS.white, fontSize: 34, lineHeight: 40, fontWeight: '900', marginTop: 12 },
  resultCard: { backgroundColor: COLORS.panel, borderWidth: 1, borderColor: '#30363F', borderRadius: 14, padding: 18, marginTop: 28, marginBottom: 20 },
  resultTime: { color: COLORS.white, fontSize: 42, fontWeight: '900', fontVariant: ['tabular-nums'] },
  resultMessage: { color: COLORS.muted, fontSize: 12, lineHeight: 18, marginTop: 8 },
});
