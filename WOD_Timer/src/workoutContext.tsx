import React, { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import { useAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { COLORS } from '@wod/ui';
import { getWorkoutDuration, type Phase } from './workoutTiming';
import { monotonicNow } from './monotonicClock';
import { advanceClock, pauseClock, resumeClock, secondsRemaining, startClock, PREPARATION_MS, type WorkoutClock } from './workoutClock';

type Preset = 'tabata' | 'emom' | 'custom';
type SessionStatus = 'idle' | 'running' | 'done';
type ClockView = { status: SessionStatus; phase: Phase; round: number; secondsLeft: number; paused: boolean };
const INITIAL_VIEW: ClockView = { status: 'idle', phase: 'start', round: 1, secondsLeft: PREPARATION_MS / 1000, paused: false };

function playCue(player: ReturnType<typeof useAudioPlayer>) {
  void player.seekTo(0).then(() => player.play()).catch(() => undefined);
}

function useWorkoutController() {
  const [effortSeconds, setEffortSeconds] = useState(20);
  const [restSeconds, setRestSeconds] = useState(10);
  const [totalRounds, setTotalRounds] = useState(8);
  const [preset, setPreset] = useState<Preset>('tabata');
  const [view, setView] = useState<ClockView>(INITIAL_VIEW);
  const clockRef = useRef<WorkoutClock | null>(null);
  const lastCountdownSignal = useRef('');
  const countdownPlayer = useAudioPlayer(require('../assets/countdown-beep.wav'));
  const phasePlayer = useAudioPlayer(require('../assets/phase-beep.wav'));

  const includeFinalRest = preset === 'tabata';
  const totalDuration = getWorkoutDuration(effortSeconds, restSeconds, totalRounds, includeFinalRest);
  const { status, phase, round, secondsLeft, paused } = view;
  const phaseTint = phase === 'start' ? COLORS.orange : phase === 'rest' ? COLORS.blue : COLORS.green;

  const publishClock = useCallback((clock: WorkoutClock, nowMs: number) => {
    clockRef.current = clock;
    const next: ClockView = {
      status: clock.status === 'done' ? 'done' : 'running',
      phase: clock.phase,
      round: clock.round,
      secondsLeft: secondsRemaining(clock, nowMs),
      paused: clock.status === 'paused',
    };
    setView((previous) =>
      previous.status === next.status && previous.phase === next.phase &&
      previous.round === next.round && previous.secondsLeft === next.secondsLeft &&
      previous.paused === next.paused ? previous : next
    );
  }, []);

  function resetSession() {
    clockRef.current = null;
    lastCountdownSignal.current = '';
    setView(INITIAL_VIEW);
  }

  function startWorkout() {
    lastCountdownSignal.current = '';
    const nowMs = monotonicNow();
    publishClock(startClock(nowMs), nowMs);
  }

  function finishWorkout() {
    const current = clockRef.current;
    if (!current) return;
    publishClock({ status: 'done', phase: current.phase, round: current.round }, monotonicNow());
  }

  function togglePaused() {
    const current = clockRef.current;
    if (!current || current.status === 'done') return;
    const nowMs = monotonicNow();
    const settings = { effortSeconds, restSeconds, totalRounds, includeFinalRest };
    const next = current.status === 'paused'
      ? resumeClock(current, nowMs)
      : pauseClock(current, nowMs, settings);
    publishClock(next, nowMs);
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
    if (status !== 'running' || paused || secondsLeft < 1 || secondsLeft > 3) return;
    const signalKey = `${round}-${phase}-${secondsLeft}`;
    if (lastCountdownSignal.current === signalKey) return;
    lastCountdownSignal.current = signalKey;
    playCue(countdownPlayer);
  }, [status, paused, secondsLeft, round, phase, countdownPlayer]);

  useEffect(() => {
    if (status !== 'running' || paused) return;
    const settings = { effortSeconds, restSeconds, totalRounds, includeFinalRest };
    const tick = () => {
      const current = clockRef.current;
      if (!current || current.status !== 'running') return;
      const nowMs = monotonicNow();
      const next = advanceClock(current, nowMs, settings);
      if (next.status === 'running' && (next.phase !== current.phase || next.round !== current.round)) {
        playCue(phasePlayer);
      }
      publishClock(next, nowMs);
    };
    tick();
    const timer = setInterval(tick, 100);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') tick();
    });
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, [status, paused, effortSeconds, restSeconds, totalRounds, includeFinalRest, phasePlayer, publishClock]);

  return {
    status, effortSeconds, restSeconds, totalRounds, preset, round, phase, secondsLeft,
    paused, totalDuration, phaseTint, setEffortSeconds, setRestSeconds, setTotalRounds,
    setPreset, applyPreset, resetSession, startWorkout, finishWorkout, togglePaused,
  };
}

type WorkoutController = ReturnType<typeof useWorkoutController>;
const WorkoutContext = createContext<WorkoutController | null>(null);

export function WorkoutProvider({ children }: { children: ReactNode }) {
  const workout = useWorkoutController();
  return <WorkoutContext.Provider value={workout}>{children}</WorkoutContext.Provider>;
}

export function useWorkout() {
  const workout = useContext(WorkoutContext);
  if (!workout) throw new Error('WorkoutProvider is required');
  return workout;
}
