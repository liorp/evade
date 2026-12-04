const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { test } = require('node:test');
const vm = require('node:vm');
const ts = require('typescript');

test('rewarded ad resolves only after close and grants at most once', async () => {
  const listeners = new Map();
  const ad = {
    addAdEventListener(event, fn) {
      const callbacks = listeners.get(event) ?? new Set();
      callbacks.add(fn); listeners.set(event, callbacks);
      return () => callbacks.delete(fn);
    },
    load() {}, async show() {},
  };
  const emit = (event) => [...(listeners.get(event) ?? [])].forEach((fn) => fn());
  const sdk = {
    default: () => ({ initialize: async () => {} }),
    InterstitialAd: { createForAdRequest: () => ad },
    RewardedAd: { createForAdRequest: () => ad },
    AdEventType: { LOADED: 'loaded', CLOSED: 'closed', ERROR: 'error' },
    RewardedAdEventType: { LOADED: 'loaded', EARNED_REWARD: 'earned' },
  };
  const exports = {};
  const imports = {
    '../analytics': { trackAdCompleted() {}, trackAdFailed() {}, trackAdShown() {} },
    '../utils/environment': { isWeb: false, isExpoGo: false },
    './constants': { AD_UNIT_IDS: { interstitial: 'test', rewarded: 'test' } },
    'react-native-google-mobile-ads': sdk,
  };
  vm.runInNewContext(ts.transpileModule(readFileSync('src/ads/adManager.ts', 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText, { exports, require: (name) => imports[name], console });
  const manager = exports.adManager;
  await manager.initialize();
  emit('loaded');
  let rewards = 0;
  let settled = false;
  const shown = manager.showRewarded(() => rewards++).then((result) => { settled = true; return result; });
  await new Promise(setImmediate);
  assert.equal(settled, false);
  emit('earned'); emit('earned');
  assert.equal(rewards, 1);
  emit('closed');
  assert.equal(await shown, true);
});
