import test from 'node:test';
import assert from 'node:assert/strict';
import { getNextPhase, getWorkoutDuration } from '../src/workoutTiming.ts';

function simulate(effort, rest, rounds, finalRest) {
  let phase = 'start';
  let round = 1;
  let duration = 0;
  let rests = 0;
  while (true) {
    const next = getNextPhase(phase, round, effort, rest, rounds, finalRest);
    if (!next) return { duration, rests };
    duration += next.durationSeconds;
    if (next.phase === 'rest') rests++;
    phase = next.phase;
    round = next.round;
  }
}

test('Tabata includes the final rest and excludes preparation', () => {
  assert.equal(getWorkoutDuration(20, 10, 8, true), 240);
  assert.deepEqual(simulate(20, 10, 8, true), { duration: 240, rests: 8 });
});

test('EMOM lasts ten minutes', () => {
  assert.equal(getWorkoutDuration(60, 0, 10, false), 600);
  assert.deepEqual(simulate(60, 0, 10, false), { duration: 600, rests: 0 });
});

test('custom workouts rest only between rounds', () => {
  assert.equal(getWorkoutDuration(20, 10, 3, false), 80);
  assert.deepEqual(simulate(20, 10, 3, false), { duration: 80, rests: 2 });
  assert.equal(getWorkoutDuration(20, 10, 1, false), 20);
  assert.deepEqual(simulate(20, 10, 1, false), { duration: 20, rests: 0 });
});

test('transitions include the last Tabata rest before finishing', () => {
  assert.deepEqual(getNextPhase('effort', 8, 20, 10, 8, true), {
    phase: 'rest', round: 8, durationSeconds: 10,
  });
  assert.equal(getNextPhase('rest', 8, 20, 10, 8, true), null);
  assert.equal(getNextPhase('effort', 10, 60, 0, 10, false), null);
});

test('duration matches transitions across custom settings', () => {
  for (const rounds of [1, 2, 8, 20]) {
    for (const rest of [0, 5, 30]) {
      for (const finalRest of [false, true]) {
        assert.equal(simulate(15, rest, rounds, finalRest).duration,
          getWorkoutDuration(15, rest, rounds, finalRest));
      }
    }
  }
});
