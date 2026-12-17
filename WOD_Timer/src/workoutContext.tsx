import React, { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { COLORS } from '@wod/ui';
import { getNextPhase, getWorkoutDuration, type Phase } from './workoutTiming';

type Preset = 'tabata' | 'emom' | 'custom';
type SessionStatus = 'idle' | 'running' | 'done';
const READY_COUNTDOWN_SECONDS = 10;

function playCue(player: ReturnType<typeof useAudioPlayer>) {
  void player.seekTo(0).then(() => player.play()).catch(() => undefined);
}

function useWorkoutController() {
  const [status, setStatus] = useState<SessionStatus>('idle');
  const [effortSeconds, setEffortSeconds] = useState(20);
  const [restSeconds, setRestSeconds] = useState(10);
  const [totalRounds, setTotalRounds] = useState(8);
  const [preset, setPreset] = useState<Preset>('tabata');
  const [round, setRound] = useState(1);
  const [phase, setPhase] = useState<Phase>('start');
  const [secondsLeft, setSecondsLeft] = useState(READY_COUNTDOWN_SECONDS);
  const [paused, setPaused] = useState(false);
  const countdownPlayer = useAudioPlayer(require('../assets/countdown-beep.wav'));
  const phasePlayer = useAudioPlayer(require('../assets/phase-beep.wav'));
  const lastCountdownSignal = useRef('');
  const phaseRef = useRef<Phase>('start');
  const roundRef = useRef(1);
  const phaseDeadlineMs = useRef<number | null>(null);
  const pausedRemainingMs = useRef<number | null>(null);

  const includeFinalRest = preset === 'tabata';
  const totalDuration = getWorkoutDuration(effortSeconds, restSeconds, totalRounds, includeFinalRest);
  const phaseTint = phase === 'start' ? COLORS.orange : phase === 'rest' ? COLORS.blue : COLORS.green;

  function resetSession() {
    phaseRef.current = 'start';
    roundRef.current = 1;
    phaseDeadlineMs.current = null;
    pausedRemainingMs.current = null;
    lastCountdownSignal.current = '';
    setRound(1);
    setPhase('start');
    setSecondsLeft(READY_COUNTDOWN_SECONDS);
    setPaused(false);
    setStatus('idle');
  }

  function startWorkout() {
    resetSession();
    phaseDeadlineMs.current = Date.now() + READY_COUNTDOWN_SECONDS * 1000;
    setStatus('running');
  }

  function finishWorkout() {
    phaseDeadlineMs.current = null;
    pausedRemainingMs.current = null;
    setPaused(false);
    setStatus('done');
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
    if (status !== 'running' || paused || secondsLeft < 1 || secondsLeft > 3) return;
    const signalKey = `${round}-${phase}-${secondsLeft}`;
    if (lastCountdownSignal.current === signalKey) return;
    lastCountdownSignal.current = signalKey;
    playCue(countdownPlayer);
  }, [status, paused, secondsLeft, round, phase, countdownPlayer]);

  useEffect(() => {
    if (status !== 'running' || paused) return;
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
          setStatus('done');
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
  }, [status, paused, effortSeconds, restSeconds, totalRounds, includeFinalRest, phasePlayer]);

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
