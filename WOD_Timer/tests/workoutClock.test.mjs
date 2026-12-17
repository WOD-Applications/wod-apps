import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceClock, pauseClock, resumeClock, secondsRemaining, startClock,
} from '../src/workoutClock.ts';

const tabata = { effortSeconds: 20, restSeconds: 10, totalRounds: 8, includeFinalRest: true };
const emom = { effortSeconds: 60, restSeconds: 0, totalRounds: 10, includeFinalRest: false };

test('preparation and transitions use absolute monotonic deadlines', () => {
  const start = startClock(1000);
  assert.equal(secondsRemaining(start, 1000), 10);
  assert.equal(advanceClock(start, 10999, tabata), start);
  const effort = advanceClock(start, 11000, tabata);
  assert.deepEqual(effort, { status: 'running', phase: 'effort', round: 1, deadlineMs: 31000 });
  assert.equal(secondsRemaining(effort, 11001), 20);
  const rest = advanceClock(effort, 31000, tabata);
  assert.deepEqual(rest, { status: 'running', phase: 'rest', round: 1, deadlineMs: 41000 });
});

test('pause preserves subsecond time and resume excludes the pause', () => {
  const effort = advanceClock(startClock(0), 10000, tabata);
  const paused = pauseClock(effort, 12345, tabata);
  assert.deepEqual(paused, { status: 'paused', phase: 'effort', round: 1, remainingMs: 17655 });
  assert.equal(secondsRemaining(paused, 900000), 18);
  assert.equal(advanceClock(paused, 900000, tabata), paused);
  const resumed = resumeClock(paused, 900000);
  assert.deepEqual(resumed, { status: 'running', phase: 'effort', round: 1, deadlineMs: 917655 });
  assert.equal(advanceClock(resumed, 917655, tabata).phase, 'rest');
});

test('a late update or wake-up catches up across multiple phases without drift', () => {
  const clock = advanceClock(startClock(0), 77500, tabata);
  assert.deepEqual(clock, { status: 'running', phase: 'effort', round: 3, deadlineMs: 90000 });
  assert.equal(secondsRemaining(clock, 77500), 13);
});

test('pausing after a delayed update first resolves elapsed phases or completion', () => {
  const paused = pauseClock(startClock(0), 35000, tabata);
  assert.deepEqual(paused, { status: 'paused', phase: 'rest', round: 1, remainingMs: 5000 });
  assert.equal(pauseClock(startClock(0), 250000, tabata).status, 'done');
});

test('Tabata ends after its final rest and EMOM after its last minute', () => {
  const start = startClock(0);
  const lastRest = advanceClock(start, 249999, tabata);
  assert.deepEqual(lastRest, { status: 'running', phase: 'rest', round: 8, deadlineMs: 250000 });
  assert.equal(advanceClock(lastRest, 250000, tabata).status, 'done');
  const lastMinute = advanceClock(start, 609999, emom);
  assert.deepEqual(lastMinute, { status: 'running', phase: 'effort', round: 10, deadlineMs: 610000 });
  assert.equal(advanceClock(lastMinute, 610000, emom).status, 'done');
});

test('custom sessions end after the last effort and never add a final rest', () => {
  const custom = { effortSeconds: 15, restSeconds: 5, totalRounds: 3, includeFinalRest: false };
  const lastEffort = advanceClock(startClock(0), 50000, custom);
  assert.deepEqual(lastEffort, { status: 'running', phase: 'effort', round: 3, deadlineMs: 65000 });
  assert.equal(advanceClock(lastEffort, 65000, custom).status, 'done');
  assert.equal(secondsRemaining(advanceClock(startClock(0), 999999, custom), 999999), 0);
});

test('wall-clock adjustments do not affect a monotonic session', () => {
  const originalNow = Date.now;
  try {
    Date.now = () => { throw new Error('wall clock must not be used'); };
    const clock = advanceClock(startClock(500), 10500, emom);
    assert.deepEqual(clock, { status: 'running', phase: 'effort', round: 1, deadlineMs: 70500 });
    assert.equal(secondsRemaining(clock, 20500), 50);
  } finally {
    Date.now = originalNow;
  }
});
