import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActionButton, AppBrand, AppScreen, COLORS, formatDuration, Panel, SelectionButton, StepButton, useTranslations } from '@wod/ui';
import { useKeepAwake } from 'expo-keep-awake';
import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import Constants from 'expo-constants';
import { getNextPhase, getWorkoutDuration, type Phase } from './src/workoutTiming';
import React, { useEffect, useRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

type Screen = 'config' | 'ready' | 'timer' | 'done';
type Preset = 'tabata' | 'emom' | 'custom';

const APP_VERSION = Constants.expoConfig?.version ?? '1.0.0';
const READY_COUNTDOWN_SECONDS = 10;

function playCue(player: ReturnType<typeof useAudioPlayer>) {
  void player.seekTo(0).then(() => player.play()).catch(() => undefined);
}

function KeepAwakeWhileTimerRuns() {
  useKeepAwake();
  return null;
}

function Stepper({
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

function PresetButton({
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

export default function App() {
  const t = useTranslations();
  const { width, height } = useWindowDimensions();
  const landscape = width > height;
  const compactConfig = landscape || height < 700;
  const [screen, setScreen] = useState<Screen>('config');
  const [effortSeconds, setEffortSeconds] = useState(20);
  const [restSeconds, setRestSeconds] = useState(10);
  const [totalRounds, setTotalRounds] = useState(8);
  const [preset, setPreset] = useState<Preset>('tabata');
  const [round, setRound] = useState(1);
  const [phase, setPhase] = useState<Phase>('start');
  const [secondsLeft, setSecondsLeft] = useState(READY_COUNTDOWN_SECONDS);
  const [paused, setPaused] = useState(false);
  const countdownPlayer = useAudioPlayer(require('./assets/countdown-beep.wav'));
  const phasePlayer = useAudioPlayer(require('./assets/phase-beep.wav'));
  const lastCountdownSignal = useRef('');
  const phaseRef = useRef<Phase>('start');
  const roundRef = useRef(1);
  const phaseDeadlineMs = useRef<number | null>(null);
  const pausedRemainingMs = useRef<number | null>(null);

  const includeFinalRest = preset === 'tabata';
  const totalDuration = getWorkoutDuration(effortSeconds, restSeconds, totalRounds, includeFinalRest);
  const phaseTint = phase === 'start' ? COLORS.orange : phase === 'rest' ? COLORS.blue : COLORS.green;


  function resetWorkout() {
    phaseRef.current = 'start';
    roundRef.current = 1;
    phaseDeadlineMs.current = null;
    pausedRemainingMs.current = null;
    lastCountdownSignal.current = '';
    setRound(1);
    setPhase('start');
    setSecondsLeft(READY_COUNTDOWN_SECONDS);
    setPaused(false);
  }

  function startWorkout() {
    resetWorkout();
    phaseDeadlineMs.current = Date.now() + READY_COUNTDOWN_SECONDS * 1000;
    setScreen('timer');
  }

  function togglePaused() {
    if (!paused) {
      const deadline = phaseDeadlineMs.current;
      pausedRemainingMs.current = deadline === null ? 0 : Math.max(0, deadline - Date.now());
      setPaused(true);
      return;
    }

    phaseDeadlineMs.current = Date.now() + (pausedRemainingMs.current ?? secondsLeft * 1000);
    pausedRemainingMs.current = null;
    setPaused(false);
  }

  function applyPreset(nextPreset: Exclude<Preset, 'custom'>) {
    if (nextPreset === 'tabata') {
      setEffortSeconds(20);
      setRestSeconds(10);
      setTotalRounds(8);
    } else {
      setEffortSeconds(60);
      setRestSeconds(0);
      setTotalRounds(10);
    }
    setPreset(nextPreset);
  }

  useEffect(() => {
    void setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers' }).catch(() => undefined);
  }, []);

  useEffect(() => {
    if (screen !== 'timer' || paused || secondsLeft < 1 || secondsLeft > 3) return;
    const signalKey = `${round}-${phase}-${secondsLeft}`;
    if (lastCountdownSignal.current === signalKey) return;
    lastCountdownSignal.current = signalKey;
    playCue(countdownPlayer);
  }, [screen, paused, secondsLeft, round, phase, countdownPlayer]);

  useEffect(() => {
    if (screen !== 'timer' || paused) return;

    const timer = setInterval(() => {
      let deadline = phaseDeadlineMs.current;
      if (deadline === null) return;

      const now = Date.now();
      let currentPhase = phaseRef.current;
      let currentRound = roundRef.current;
      let phaseChanged = false;

      while (deadline <= now) {
        const next = getNextPhase(currentPhase, currentRound, effortSeconds, restSeconds, totalRounds, includeFinalRest);
        if (!next) {
          phaseDeadlineMs.current = null;
          pausedRemainingMs.current = null;
          setPaused(false);
          setScreen('done');
          return;
        }
        currentPhase = next.phase;
        currentRound = next.round;
        deadline += next.durationSeconds * 1000;
        phaseChanged = true;
      }

      if (phaseChanged) {
        phaseRef.current = currentPhase;
        roundRef.current = currentRound;
        setPhase(currentPhase);
        setRound(currentRound);
        playCue(phasePlayer);
      }

      phaseDeadlineMs.current = deadline;
      const nextSecondsLeft = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSecondsLeft((current) => current === nextSecondsLeft ? current : nextSecondsLeft);
    }, 100);

    return () => clearInterval(timer);
  }, [screen, paused, effortSeconds, restSeconds, totalRounds, includeFinalRest, phasePlayer]);

  if (screen === 'config') {
    return (
      <AppScreen
        brand="WOD TIMER"
        version={APP_VERSION}
        compact={landscape}
        hideActionSlot={landscape}
        bodyStyle={styles.configShellBody}
        action={landscape ? null : <ActionButton title={t('common.continue')} onPress={() => setScreen('ready')} />}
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
                <ActionButton title={t('common.continue')} onPress={() => setScreen('ready')} compact />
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

  const header = (
    <View style={styles.header}>
      <AppBrand name="WOD TIMER" />
    </View>
  );

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="light" />
      {screen === 'timer' && <KeepAwakeWhileTimerRuns />}
      {header}
      {screen === 'ready' && (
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
            <ActionButton title={t('timer.start')} onPress={startWorkout} color={COLORS.orange} />
            <Pressable onPress={() => setScreen('config')} style={styles.textButton}>
              <Text style={styles.secondaryText}>{t('timer.settings')}</Text>
            </Pressable>
          </View>
        </View>
      )}

      {screen === 'timer' && (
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
            <Pressable onPress={() => { setPaused(false); setScreen('done'); }} style={styles.textButton}>
              <Text style={styles.secondaryText}>{t('common.finish')}</Text>
            </Pressable>
          </View>
        </View>
      )}

      {screen === 'done' && (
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
            <ActionButton title={t('timer.again')} onPress={startWorkout} color={COLORS.orange} />
            <Pressable onPress={() => setScreen('config')} style={styles.textButton}>
              <Text style={styles.secondaryText}>{t('timer.settings')}</Text>
            </Pressable>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

function SummaryItem({ value, label, tint = COLORS.white }: { value: string; label: string; tint?: string }) {
  return (
    <View style={styles.summaryItem}>
      <Text style={[styles.summaryValue, { color: tint }]}>{value}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background, paddingTop: 16 },
  header: { height: 54, paddingHorizontal: 24, flexDirection: 'row', alignItems: 'center' },
  page: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 18, paddingBottom: 24, justifyContent: 'center', gap: 20 },
  configShellBody: { paddingHorizontal: 0 },
  configLayout: { flex: 1, paddingHorizontal: 24, paddingVertical: 16, justifyContent: 'flex-start', gap: 24 },
  configLayoutLandscape: { paddingHorizontal: 32, paddingVertical: 6, gap: 8 },
  configLayoutCompact: { paddingTop: 16, paddingBottom: 8, gap: 8 },
  configLayoutCompactLandscape: { paddingVertical: 0, gap: 12, justifyContent: 'center' },
  sectionHeading: { gap: 4 },
  sectionHeadingCompact: { gap: 2 },
  sectionHeadingLandscape: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  presetRow: { flexDirection: 'row', gap: 10, marginTop: 10 },
  presetRowLandscape: { flex: 1, marginTop: 0, marginLeft: 16 },
  presetButton: { minHeight: 62, paddingVertical: 8, alignItems: 'flex-start', gap: 3 },
  presetCompact: { minHeight: 50, paddingHorizontal: 8, paddingVertical: 5 },
  presetTitle: { fontSize: 14, fontWeight: '900', letterSpacing: 0.6 },
  presetDetail: { color: COLORS.muted, fontSize: 10, fontWeight: '700' },
  kicker: { color: COLORS.muted, fontSize: 12, fontWeight: '800', letterSpacing: 2 },
  title: { color: COLORS.white, fontSize: 30, lineHeight: 36, fontWeight: '900', textTransform: 'uppercase' },
  titleCompact: { fontSize: 26, lineHeight: 32 },
  configBody: { gap: 18 },
  configBodyLandscape: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  landscapeAside: { flex: 1, alignItems: 'stretch', justifyContent: 'center', gap: 12 },
  configBodyCompact: { gap: 10 },
  settingsCardLandscape: { flex: 2, paddingHorizontal: 12, paddingVertical: 2 },
  settingsCardCompact: { paddingVertical: 2 },
  stepperRow: { minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  stepperRowCompact: { minHeight: 42 },
  stepperLabel: { fontSize: 13, fontWeight: '900', letterSpacing: 0.6, flex: 1 },
  stepperControls: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepperValue: { minWidth: 58, textAlign: 'center', fontSize: 20, fontWeight: '900' },
  divider: { height: 1, backgroundColor: COLORS.track },
  durationCard: { alignItems: 'center', paddingVertical: 2 },
  durationCardLandscape: { minWidth: 100 },
  mutedLabel: { color: COLORS.muted, fontSize: 12, fontWeight: '800', letterSpacing: 1.2 },
  durationValue: { color: COLORS.white, fontSize: 34, fontWeight: '900', marginTop: 2 },
  centerPage: { alignItems: 'center', justifyContent: 'space-evenly' },
  readyMain: { alignItems: 'center', gap: 8 },
  readyNumber: { color: COLORS.orange, fontSize: 112, lineHeight: 120, fontWeight: '900', fontVariant: ['tabular-nums'] },
  readyLandscape: { flexDirection: 'row', justifyContent: 'space-between', gap: 16 },
  summaryRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: '100%', gap: 0 },
  summaryColumn: { flexDirection: 'column', width: 120, gap: 10 },
  summaryItem: { alignItems: 'center', justifyContent: 'center', minWidth: 92, paddingHorizontal: 10 },
  summaryValue: { fontSize: 26, fontWeight: '900' },
  summaryLabel: { color: COLORS.muted, fontSize: 11, fontWeight: '800', letterSpacing: 0.8, marginTop: 2 },
  readyCta: { width: '34%', gap: 10 },
  fullCta: { width: '100%', gap: 12 },
  textButton: { minHeight: 42, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 8 },
  secondaryText: { color: COLORS.muted, fontSize: 13, fontWeight: '800', letterSpacing: 0.8 },
  timerPage: { alignItems: 'center', justifyContent: 'space-between', paddingTop: 10 },
  timerPageLandscape: { flexDirection: 'row', alignItems: 'center', paddingTop: 0, gap: 24 },
  timerCenter: { alignItems: 'center', justifyContent: 'center', gap: 10, flex: 1 },
  timerCenterLandscape: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'space-evenly' },
  phaseLabel: { fontSize: 23, fontWeight: '900', letterSpacing: 1.4 },
  timerRing: { width: 270, height: 270, borderRadius: 135, borderWidth: 8, alignItems: 'center', justifyContent: 'center' },
  timerRingLandscape: { width: 190, height: 190, borderRadius: 95, borderWidth: 6 },
  timerDigits: { color: COLORS.white, fontSize: 66, fontWeight: '900', fontVariant: ['tabular-nums'], letterSpacing: -2 },
  timerDigitsLandscape: { fontSize: 48 },
  roundText: { color: COLORS.white, fontSize: 18, fontWeight: '800', letterSpacing: 1 },
  dotsRow: { flexDirection: 'row', gap: 7, marginTop: 2 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.track },
  timerControls: { width: '100%', gap: 5, paddingBottom: 2 },
  timerControlsLandscape: { width: 170 },
  doneMain: { alignItems: 'center', gap: 8 },
  checkmark: { color: COLORS.background, backgroundColor: COLORS.orange, overflow: 'hidden', textAlign: 'center', textAlignVertical: 'center', width: 64, height: 64, borderRadius: 32, fontSize: 44, fontWeight: '900', marginBottom: 8 },
  subtitle: { color: COLORS.white, fontSize: 18, fontWeight: '600' },
  resultRow: { flexDirection: 'row', gap: 24 },
  resultColumn: { flexDirection: 'column', gap: 8 },
  doneLandscape: { flexDirection: 'row', justifyContent: 'space-between' },
  doneCta: { width: '34%', gap: 8 },
});
