import { getNextPhase, type Phase } from './workoutTiming.ts';

export const PREPARATION_MS = 10_000;

export type WorkoutSettings = {
  effortSeconds: number;
  restSeconds: number;
  totalRounds: number;
  includeFinalRest: boolean;
};

type Position = { phase: Phase; round: number };
export type WorkoutClock = Position & (
  | { status: 'running'; deadlineMs: number }
  | { status: 'paused'; remainingMs: number }
  | { status: 'done' }
);

export function startClock(nowMs: number): WorkoutClock {
  return { status: 'running', phase: 'start', round: 1, deadlineMs: nowMs + PREPARATION_MS };
}

export function advanceClock(clock: WorkoutClock, nowMs: number, settings: WorkoutSettings): WorkoutClock {
  if (clock.status !== 'running') return clock;
  let current = clock;
  while (current.deadlineMs <= nowMs) {
    const next = getNextPhase(
      current.phase, current.round, settings.effortSeconds, settings.restSeconds,
      settings.totalRounds, settings.includeFinalRest,
    );
    if (!next) return { status: 'done', phase: current.phase, round: current.round };
    current = {
      status: 'running',
      phase: next.phase,
      round: next.round,
      deadlineMs: current.deadlineMs + next.durationSeconds * 1000,
    };
  }
  return current;
}

export function pauseClock(clock: WorkoutClock, nowMs: number, settings: WorkoutSettings): WorkoutClock {
  const current = advanceClock(clock, nowMs, settings);
  if (current.status !== 'running') return current;
  return {
    status: 'paused', phase: current.phase, round: current.round,
    remainingMs: Math.max(0, current.deadlineMs - nowMs),
  };
}

export function resumeClock(clock: WorkoutClock, nowMs: number): WorkoutClock {
  if (clock.status !== 'paused') return clock;
  return {
    status: 'running', phase: clock.phase, round: clock.round,
    deadlineMs: nowMs + clock.remainingMs,
  };
}

export function secondsRemaining(clock: WorkoutClock, nowMs: number): number {
  if (clock.status === 'done') return 0;
  const remainingMs = clock.status === 'paused' ? clock.remainingMs : clock.deadlineMs - nowMs;
  return Math.max(0, Math.ceil(remainingMs / 1000));
}
