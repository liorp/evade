const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { test } = require('node:test');
const vm = require('node:vm');
const ts = require('typescript');

function setup({ platform = 'ios', valid = true, env = {}, response, recover = null } = {}) {
  let updated;
  let failed;
  let granted = false;
  let restoring = false;
  const finished = [];
  const requests = [];
  const sku = 'remove_ads';
  const purchase = { productId: sku, id: 'transaction-1', purchaseState: 'purchased', purchaseToken: 'test-token' };
  const sdk = {
    purchaseUpdatedListener: (fn) => { updated = fn; return { remove() {} }; },
    purchaseErrorListener: (fn) => { failed = fn; return { remove() {} }; },
    initConnection: async () => true,
    endConnection: async () => {},
    fetchProducts: async () => [{ id: sku, displayPrice: '$3.99' }],
    requestPurchase: async (request) => { requests.push(request); },
    verifyPurchase: async () => ({ isValid: valid, latestTransaction: purchase }),
    finishTransaction: async (transaction) => { finished.push(transaction); },
    restorePurchases: async () => { restoring = true; },
    getAvailablePurchases: async () => restoring || recover === 'available' ? [purchase] : [],
    getPendingTransactionsIOS: async () => recover === 'pending' ? [purchase] : [],
  };
  const exports = {};
  const imports = {
    'react-native': { Platform: { OS: platform, select: (options) => options[platform] ?? options.default } },
    '../analytics': { trackIapInitiated() {}, trackIapCompleted() {}, trackIapFailed() {} },
    '../utils/environment': { isWeb: false, isExpoGo: false },
    './constants': { IAP_PRODUCTS: { REMOVE_ADS: sku } },
    '../state/purchaseStore': { usePurchaseStore: { getState: () => ({ setAdsRemoved(value) { granted = value; } }) } },
    'expo-iap': sdk,
  };
  const source = ts.transpileModule(readFileSync('src/iap/iapManager.ts', 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  vm.runInNewContext(source, { exports, require: (name) => {
    if (!(name in imports)) throw new Error(`Unexpected import: ${name}`);
    return imports[name];
  }, console, process: { env }, fetch: async () => ({ ok: true, json: async () => response }), setTimeout, clearTimeout });
  return { manager: exports.iapManager, purchase, finished, requests, granted: () => granted,
    update: async (p = purchase) => { updated(p); await new Promise(setImmediate); }, fail: () => failed({ message: 'cancelled' }) };
}

test('request does not grant until a verified completed store event, then finishes nonconsumable', async () => {
  const s = setup();
  await s.manager.initialize();
  const result = s.manager.purchaseRemoveAds();
  await new Promise(setImmediate);
  assert.equal(s.granted(), false);
  assert.equal(s.requests[0].request.apple.sku, 'remove_ads');
  await s.update();
  assert.equal(await result, true);
  assert.equal(s.granted(), true);
  assert.equal(s.finished[0].isConsumable, false);
});

test('invalid and pending purchases cannot grant or finish', async () => {
  for (const purchaseState of ['pending', 'purchased']) {
    const s = setup({ valid: false });
    await s.manager.initialize();
    await s.update({ ...s.purchase, purchaseState });
    assert.equal(s.granted(), false);
    assert.equal(s.finished.length, 0);
  }
});

test('restore matches productId rather than transaction id and verifies entitlement', async () => {
  const s = setup();
  assert.equal(await s.manager.restorePurchases(), true);
  assert.equal(s.granted(), true);
});

test('Android is unavailable without a trusted verification endpoint', async () => {
  const s = setup({ platform: 'android' });
  assert.equal(s.manager.isAvailable(), false);
  assert.equal(await s.manager.purchaseRemoveAds(), false);
  assert.equal(s.requests.length, 0);
});

test('Android verification must match the purchase before permanent entitlement is granted', async () => {
  for (const verified of [true, false]) {
    const s = setup({ platform: 'android', env: { EXPO_PUBLIC_PURCHASE_VERIFY_URL: 'https://evade.example/verify-purchase' },
      response: { verified, productId: 'remove_ads', transactionId: 'transaction-1' } });
    await s.manager.initialize();
    await s.update();
    assert.equal(s.granted(), verified);
    assert.equal(s.finished.length, verified ? 1 : 0);
  }
  const s = setup({ platform: 'android', env: { EXPO_PUBLIC_PURCHASE_VERIFY_URL: 'https://evade.example/verify-purchase' },
    response: { verified: true, productId: 'other_product', transactionId: 'transaction-1' } });
  await s.manager.initialize();
  await s.update();
  assert.equal(s.granted(), false);
});

test('cancellation resolves unsuccessful without granting entitlement', async () => {
  const s = setup();
  await s.manager.initialize();
  const result = s.manager.purchaseRemoveAds();
  await new Promise(setImmediate);
  s.fail();
  assert.equal(await result, false);
  assert.equal(s.granted(), false);
  assert.equal(s.finished.length, 0);
});

test('startup recovers and finishes a verified interrupted purchase without a new event', async () => {
  for (const recover of ['available', 'pending']) {
    const s = setup({ recover });
    await s.manager.initialize();
    assert.equal(s.granted(), true);
    assert.equal(s.finished.length, 1);
    assert.equal(s.finished[0].purchase.id, s.purchase.id);
    assert.equal(s.requests.length, 0);
  }
});

test('startup recovery still rejects unverified purchases', async () => {
  const s = setup({ recover: 'pending', valid: false });
  await s.manager.initialize();
  assert.equal(s.granted(), false);
  assert.equal(s.finished.length, 0);
});
