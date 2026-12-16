export type Phase = 'start' | 'effort' | 'rest';

export function getWorkoutDuration(
  effortSeconds: number,
  restSeconds: number,
  totalRounds: number,
  includeFinalRest: boolean,
): number {
  const restCount = Math.max(0, totalRounds - 1) + (includeFinalRest && totalRounds > 0 ? 1 : 0);
  return totalRounds * effortSeconds + restCount * restSeconds;
}

export function getNextPhase(
  phase: Phase,
  round: number,
  effortSeconds: number,
  restSeconds: number,
  totalRounds: number,
  includeFinalRest: boolean,
): { phase: Phase; round: number; durationSeconds: number } | null {
  if (phase === 'start') return { phase: 'effort', round, durationSeconds: effortSeconds };
  if (phase === 'effort' && restSeconds > 0 && (round < totalRounds || includeFinalRest)) {
    return { phase: 'rest', round, durationSeconds: restSeconds };
  }
  if (round < totalRounds) return { phase: 'effort', round: round + 1, durationSeconds: effortSeconds };
  return null;
}
