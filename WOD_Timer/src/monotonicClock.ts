import WodClock from '../modules/wod-clock/src/WodClockModule';

// Native clocks include time spent in device sleep and ignore wall-clock changes.
export function monotonicNow(): number {
  return WodClock.now();
}
