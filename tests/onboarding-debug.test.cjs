const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');
const ts = require('typescript');

function loadHelpers() {
  const file = path.resolve('src/screen/onboardingDebug.ts');
  const exports = {};
  vm.runInNewContext(
    ts.transpileModule(readFileSync(file, 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
    }).outputText,
    { exports },
  );
  return exports;
}

test('stepNumericFlag steps and clamps enemySpeedMultiplier and startAtSeconds without float drift', () => {
  const { NUMERIC_FLAG_SPECS, stepNumericFlag } = loadHelpers();

  assert.equal(stepNumericFlag(1, 1, NUMERIC_FLAG_SPECS.enemySpeedMultiplier), 1.25);
  assert.equal(stepNumericFlag(1, -1, NUMERIC_FLAG_SPECS.enemySpeedMultiplier), 0.75);
  assert.equal(stepNumericFlag(0.5, -1, NUMERIC_FLAG_SPECS.enemySpeedMultiplier), 0.5);
  assert.equal(stepNumericFlag(3, 1, NUMERIC_FLAG_SPECS.enemySpeedMultiplier), 3);

  assert.equal(stepNumericFlag(0, -1, NUMERIC_FLAG_SPECS.startAtSeconds), 0);
  assert.equal(stepNumericFlag(0, 1, NUMERIC_FLAG_SPECS.startAtSeconds), 10);
  assert.equal(stepNumericFlag(120, 1, NUMERIC_FLAG_SPECS.startAtSeconds), 120);
  assert.equal(stepNumericFlag(Number.NaN, 1, NUMERIC_FLAG_SPECS.startAtSeconds), 10);
});

test('debug access and 7-tap unlock flow behave deterministically', () => {
  const { DEBUG_UNLOCK_TAPS, advanceDebugUnlockTaps, canAccessDebug } = loadHelpers();

  assert.equal(canAccessDebug(true, false), true);
  assert.equal(canAccessDebug(false, false), false);
  assert.equal(canAccessDebug(false, true), true);

  let count = 0;
  for (let i = 1; i < DEBUG_UNLOCK_TAPS; i++) {
    const res = advanceDebugUnlockTaps(count, false);
    assert.equal(res.unlocked, false);
    assert.equal(res.count, i);
    count = res.count;
  }
  const seventh = advanceDebugUnlockTaps(count, false);
  assert.equal(seventh.count, 0);
  assert.equal(seventh.unlocked, true);

  // Already unlocked never re-triggers.
  const already = advanceDebugUnlockTaps(0, true);
  assert.equal(already.count, 0);
  assert.equal(already.unlocked, false);
});

test('tutorial step progression advances until final step then completes', () => {
  const { getNextTutorialStep } = loadHelpers();

  assert.deepEqual({ ...getNextTutorialStep(0, 4) }, { nextStep: 1, done: false });
  assert.deepEqual({ ...getNextTutorialStep(1, 4) }, { nextStep: 2, done: false });
  assert.deepEqual({ ...getNextTutorialStep(2, 4) }, { nextStep: 3, done: false });
  assert.deepEqual({ ...getNextTutorialStep(3, 4) }, { nextStep: 3, done: true });
});

test('readDebugEventLog returns null when absent and caps to last 50 events when present', () => {
  const { readDebugEventLog } = loadHelpers();

  assert.equal(readDebugEventLog({}), null);

  const many = Array.from({ length: 65 }, (_, i) => ({
    name: `evt_${i}`,
    params: { idx: i },
    timestamp: 1000 + i,
  }));
  const log = readDebugEventLog({ getDebugEventLog: () => many }, 50);
  assert.equal(log.length, 50);
  assert.equal(log[0].name, 'evt_15');
  assert.equal(log[49].name, 'evt_64');
  assert.deepEqual(log[49].params, { idx: 64 });
});
