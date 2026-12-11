const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { test } = require('node:test');
const vm = require('node:vm');
const ts = require('typescript');

function setup({
  platform = 'ios',
  valid = true,
  env = {},
  response,
  recover = null,
  productId = 'remove_ads',
  configured = true,
  persistFails = false,
  ackFails = false,
  finishFails = false,
  walletMissing = false,
  quantity = 1,
} = {}) {
  const state = {
    platform,
    valid,
    env,
    response,
    recover,
    productId,
    configured,
    persistFails,
    ackFails,
    finishFails,
    walletMissing,
    quantity,
  };
  state.updated = undefined;
  state.failed = undefined;
  state.granted = false;
  state.restoring = false;
  state.finished = [];
  state.requests = [];
  state.sku = 'remove_ads';
  state.purchase = {
    productId: state.productId,
    id: 'transaction-1',
    purchaseState: 'purchased',
    purchaseToken: 'test-token',
    quantity: state.quantity,
  };
  state.events = [];
  state.balance = 0;
  state.delivered = false;
  state.grantIds = new Set();
  state.wallet = { id: '11111111-1111-4111-8111-111111111111', token: 'a'.repeat(64) };
  state.commerce = createCommerceFixture(state);
  state.sdk = createStoreSDK(state);
  state.exports = {};
  state.imports = createStoreImports(state);
  loadStoreModule(state);
  return storeFixtureResult(state);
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
    const s = setup({
      platform: 'android',
      env: { EXPO_PUBLIC_PURCHASE_VERIFY_URL: 'https://evade.example/verify-purchase' },
      response: { verified, productId: 'remove_ads', transactionId: 'transaction-1' },
    });
    await s.manager.initialize();
    await s.update();
    assert.equal(s.granted(), verified);
    assert.equal(s.finished.length, verified ? 1 : 0);
  }
  const s = setup({
    platform: 'android',
    env: { EXPO_PUBLIC_PURCHASE_VERIFY_URL: 'https://evade.example/verify-purchase' },
    response: { verified: true, productId: 'other_product', transactionId: 'transaction-1' },
  });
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

test('consumables bind the wallet, durably credit, acknowledge, then finish once', async () => {
  for (const platform of ['ios', 'android']) {
    const s = setup({
      platform,
      env: { EXPO_PUBLIC_PURCHASE_VERIFY_URL: 'https://evade.test/verify-purchase' },
      productId: 'shards_100',
    });
    await s.manager.initialize();
    const checkout = s.manager.purchaseShards('shards_100');
    await new Promise(setImmediate);
    assert.equal(s.requests.length, 1);
    assert.equal(s.balance(), 0);
    assert.equal(s.manager.getProductPrice('shards_100'), '₪4.90');
    assert.equal(
      platform === 'ios'
        ? s.requests[0].request.apple.appAccountToken
        : s.requests[0].request.google.obfuscatedAccountIdAndroid,
      s.wallet.id,
    );
    await Promise.all([s.update(), s.update()]);
    assert.equal(await checkout, true);
    assert.equal(s.balance(), 100);
    assert.deepEqual(
      s.events.filter((value) => ['persist', 'ack', 'finish'].includes(value)),
      ['persist', 'ack', 'finish'],
    );
    assert.equal(s.finished[0].isConsumable, true);
    await s.update();
    assert.equal(s.balance(), 100);
  }
});
test('missing server credentials prevent checkout even when the SDK returns product prices', async () => {
  for (const platform of ['ios', 'android']) {
    const s = setup({
      platform,
      env: { EXPO_PUBLIC_PURCHASE_VERIFY_URL: 'https://evade.test/verify-purchase' },
      configured: false,
    });
    await s.manager.initialize();
    assert.equal(s.manager.canPurchaseShards('shards_100'), false);
    assert.equal(await s.manager.purchaseShards('shards_100'), false);
    assert.equal(s.requests.length, 0);
  }
});
test('persistence or delivery ack failures leave consumables unfinished', async () => {
  for (const option of [{ persistFails: true }, { ackFails: true }]) {
    const s = setup({
      ...option,
      env: { EXPO_PUBLIC_PURCHASE_VERIFY_URL: 'https://evade.test/verify-purchase' },
      productId: 'shards_100',
    });
    await s.manager.initialize();
    await s.update();
    assert.equal(s.finished.length, 0);
    if (option.persistFails) assert.equal(s.events.includes('ack'), false);
  }
});
test('retry after finish interruption does not credit shards twice', async () => {
  const s = setup({
    env: { EXPO_PUBLIC_PURCHASE_VERIFY_URL: 'https://evade.test/verify-purchase' },
    productId: 'shards_100',
    finishFails: true,
  });
  await s.manager.initialize();
  await s.update();
  assert.equal(s.balance(), 100);
  assert.equal(s.finished.length, 0);
  await s.update();
  assert.equal(s.balance(), 100);
  assert.equal(s.finished.length, 1);
});
test('concurrent checkouts cannot replace the wallet while the first request is starting', async () => {
  const s = setup({
    env: { EXPO_PUBLIC_PURCHASE_VERIFY_URL: 'https://evade.test/verify-purchase' },
    productId: 'shards_100',
    walletMissing: true,
  });
  await s.manager.initialize();
  const first = s.manager.purchaseShards('shards_100'),
    second = s.manager.purchaseShards('shards_100');
  await new Promise(setImmediate);
  assert.equal(s.requests.length, 1);
  assert.equal(await second, false);
  await s.update();
  assert.equal(await first, true);
});
test('entitlement lookup is incomplete if an owned remove-ads transaction cannot verify', async () => {
  const s = setup({ valid: false, recover: 'pending' });
  await s.manager.initialize();
  assert.equal(s.manager.entitlementLookupCompleted(), false);
  const valid = setup();
  await valid.manager.initialize();
  assert.equal(valid.manager.entitlementLookupCompleted(), true);
});

test('a recovered transaction cannot complete a later checkout for the same SKU', async () => {
  const s = setup({
    productId: 'shards_100',
    recover: 'available',
    env: { EXPO_PUBLIC_PURCHASE_VERIFY_URL: 'https://evade.example/verify-purchase' },
  });
  await s.manager.initialize();
  assert.equal(s.balance(), 100);
  let settled = false;
  const result = s.manager.purchaseShards('shards_100').then((value) => {
    settled = true;
    return value;
  });
  await new Promise(setImmediate);
  await s.update();
  assert.equal(settled, false);
  assert.equal(s.balance(), 100);
  s.fail();
  assert.equal(await result, false);
});

test('a late native request rejection cannot cancel a newer checkout', async () => {
  const s = setup();
  await s.manager.initialize();
  let rejectFirst;
  s.sdk.requestPurchase = () =>
    new Promise((_resolve, reject) => {
      rejectFirst = reject;
    });
  const first = s.manager.purchaseRemoveAds();
  await new Promise(setImmediate);
  await s.update();
  assert.equal(await first, true);
  s.sdk.requestPurchase = async () => {};
  let settled = false;
  const second = s.manager.purchaseRemoveAds().then((value) => {
    settled = true;
    return value;
  });
  await new Promise(setImmediate);
  rejectFirst(new Error('late native rejection'));
  await new Promise(setImmediate);
  assert.equal(settled, false);
  s.fail();
  assert.equal(await second, false);
});

test('a native error for another product cannot cancel the current checkout', async () => {
  const s = setup({
    productId: 'shards_100',
    env: { EXPO_PUBLIC_PURCHASE_VERIFY_URL: 'https://evade.example/verify-purchase' },
  });
  await s.manager.initialize();
  let settled = false;
  const checkout = s.manager.purchaseShards('shards_100').then((value) => {
    settled = true;
    return value;
  });
  await new Promise(setImmediate);
  s.fail('remove_ads');
  await new Promise(setImmediate);
  assert.equal(settled, false);
  s.fail('shards_100');
  assert.equal(await checkout, false);
});

function createStoreSDK(state) {
  return {
    purchaseUpdatedListener: (fn) => {
      state.updated = fn;
      return { remove() {} };
    },
    purchaseErrorListener: (fn) => {
      state.failed = fn;
      return { remove() {} };
    },
    initConnection: async () => true,
    endConnection: async () => {},
    fetchProducts: async () => [
      { id: state.sku, displayPrice: '$3.99' },
      { id: 'shards_100', displayPrice: '₪4.90' },
    ],
    requestPurchase: async (request) => {
      state.events.push('request');
      state.requests.push(request);
    },
    verifyPurchase: async () => ({ isValid: state.valid, latestTransaction: state.purchase }),
    finishTransaction: async (transaction) => {
      state.events.push('finish');
      if (state.finishFails) {
        state.finishFails = false;
        throw new Error('finish interrupted');
      }
      state.finished.push(transaction);
    },
    restorePurchases: async () => {
      state.restoring = true;
    },
    getAvailablePurchases: async () =>
      state.restoring || state.recover === 'available' ? [state.purchase] : [],
    getPendingTransactionsIOS: async () => (state.recover === 'pending' ? [state.purchase] : []),
  };
}

function createStoreImports(state) {
  return {
    'react-native': {
      Platform: {
        OS: state.platform,
        select: (options) => options[state.platform] ?? options.default,
      },
    },
    '../analytics': { trackIapInitiated() {}, trackIapCompleted() {}, trackIapFailed() {} },
    '../utils/environment': { isWeb: false, isExpoGo: false },
    './constants': {
      IAP_PRODUCTS: { REMOVE_ADS: state.sku, SHARDS_100: 'shards_100' },
      SHARD_PACKS: [{ productId: 'shards_100', shards: 100 }],
    },
    '../state/commerceStore': {
      waitForCommerce: async () => {},
      useCommerceStore: { getState: () => state.commerce },
    },
    '../state/purchaseStore': {
      usePurchaseStore: {
        getState: () => ({
          setAdsRemoved(value) {
            state.granted = value;
          },
        }),
      },
    },
    'expo-iap': state.sdk,
  };
}

function createBackendFetch(state) {
  return async (url) => {
    const path = new URL(url).pathname;
    if (path === '/health')
      return {
        ok: true,
        json: async () => ({
          verificationConfigured: state.configured,
          consumables: { ios: state.configured, android: state.configured },
        }),
      };
    if (path === '/wallet') return { ok: true, json: async () => state.wallet };
    if (path === '/ack-purchase') {
      state.events.push('ack');
      if (state.ackFails) return { ok: false };
      state.delivered = true;
      return { ok: true, json: async () => ({ delivered: true }) };
    }
    return {
      ok: true,
      json: async () =>
        state.response ?? {
          verified: true,
          productId: state.purchase.productId,
          transactionId: state.purchase.id,
          grant: { id: 'grant-1', shards: 100 * state.quantity, delivered: state.delivered },
        },
    };
  };
}

function loadStoreModule(state) {
  state.source = ts.transpileModule(readFileSync('src/iap/iapManager.ts', 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  vm.runInNewContext(state.source, {
    exports: state.exports,
    require: (name) => {
      if (!(name in state.imports)) throw new Error(`Unexpected import: ${name}`);
      return state.imports[name];
    },
    console,
    URL,
    AbortController,
    process: { env: state.env },
    fetch: createBackendFetch(state),
    setTimeout,
    clearTimeout,
  });
}

function createCommerceFixture(state) {
  return {
    wallet: state.walletMissing ? null : state.wallet,
    async saveWallet(value) {
      state.events.push('wallet');
      state.commerce.wallet = value;
    },
    async applyPurchaseGrant(grant) {
      state.events.push('persist');
      if (state.persistFails) throw new Error('disk full');
      if (!grant.delivered && !state.grantIds.has(grant.id)) state.balance += grant.shards;
      state.grantIds.add(grant.id);
    },
  };
}

function storeFixtureResult(state) {
  return {
    sdk: state.sdk,
    manager: state.exports.iapManager,
    purchase: state.purchase,
    finished: state.finished,
    requests: state.requests,
    granted: () => state.granted,
    update: async (p = state.purchase) => {
      state.updated(p);
      await new Promise(setImmediate);
    },
    fail: (productId) =>
      state.failed({ message: 'cancelled', ...(productId ? { productId } : {}) }),
    events: state.events,
    balance: () => state.balance,
    wallet: state.wallet,
    commerce: state.commerce,
  };
}
