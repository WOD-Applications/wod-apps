export type DurationRounding = 'floor' | 'ceil';

export function formatDuration(seconds: number, rounding: DurationRounding = 'floor') {
  const safe = Math.max(0, Math[rounding](seconds));
  const minutes = Math.floor(safe / 60).toString().padStart(2, '0');
  const remainingSeconds = (safe % 60).toString().padStart(2, '0');
  return `${minutes}:${remainingSeconds}`;
}
