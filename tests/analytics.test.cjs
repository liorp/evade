const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { test } = require('node:test');
const vm = require('node:vm');
const ts = require('typescript');

test('fan-out isolates init, synchronous and asynchronous provider failures and preserves order', async () => {
  const exports = {};
  vm.runInNewContext(ts.transpileModule(readFileSync('src/analytics/provider.ts', 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText, { exports, console: { warn() {} } });
  const calls = [];
  const fanout = exports.createFanout([
    { name: 'init fails', init() { throw Error('unavailable'); }, track() { assert.fail(); } },
    { name: 'throws', init() {}, track() { throw Error('sync'); } },
    { name: 'rejects', init() {}, track() { return Promise.reject(Error('async')); } },
    { name: 'works', async init() { calls.push('init'); }, track(event) { calls.push(event); } },
  ]);
  await Promise.all([fanout('track', 'first', {}), fanout('track', 'second', {})]);
  assert.deepEqual(calls, ['init', 'first', 'second']);
});
