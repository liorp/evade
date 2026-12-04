import { importPKCS8, SignJWT } from 'jose';

const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const SCOPE = 'https://www.googleapis.com/auth/androidpublisher';
let cachedToken;

const reply = (body, status = 200) => Response.json(body, {
  status, headers: { 'Cache-Control': 'no-store' },
});

async function accessToken(account) {
  const now = Math.floor(Date.now() / 1000);
  if (cachedToken?.email === account.client_email && cachedToken.expires > now + 60) return cachedToken.token;
  const key = await importPKCS8(account.private_key, 'RS256');
  const assertion = await new SignJWT({ scope: SCOPE })
    .setProtectedHeader({ alg: 'RS256', typ: 'JWT' })
    .setIssuer(account.client_email).setAudience(TOKEN_URL)
    .setIssuedAt(now).setExpirationTime(now + 3600).sign(key);
  const response = await fetch(TOKEN_URL, {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }).toString(),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error('OAuth unavailable');
  const result = await response.json();
  if (typeof result.access_token !== 'string' || !Number.isFinite(result.expires_in)) throw new Error('Invalid OAuth response');
  cachedToken = { email: account.client_email, token: result.access_token, expires: now + Math.min(result.expires_in, 3600) };
  return cachedToken.token;
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path === '/health' && request.method === 'GET') {
      return reply({ ok: true, service: 'evade-purchases', verificationConfigured: !!env.GOOGLE_PLAY_SERVICE_ACCOUNT_JSON });
    }
    if (path !== '/verify-purchase') return reply({ verified: false }, 404);
    if (request.method !== 'POST') return reply({ verified: false }, 405);
    if (Number(request.headers.get('content-length')) > 16_384) return reply({ verified: false }, 413);
    let input;
    try {
      const reader = request.body?.getReader();
      if (!reader) return reply({ verified: false }, 400);
      const decoder = new TextDecoder();
      let text = '';
      let bytes = 0;
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        bytes += value.byteLength;
        if (bytes > 16_384) {
          await reader.cancel();
          return reply({ verified: false }, 413);
        }
        text += decoder.decode(value, { stream: true });
      }
      input = JSON.parse(text + decoder.decode());
    } catch { return reply({ verified: false }, 400); }
    if (!input || input.platform !== 'android' || input.productId !== env.REMOVE_ADS_PRODUCT_ID ||
      typeof input.purchaseToken !== 'string' || !input.purchaseToken || input.purchaseToken.length > 4096 ||
      typeof input.transactionId !== 'string' || !input.transactionId || input.transactionId.length > 256) {
      return reply({ verified: false }, 400);
    }
    if (!env.GOOGLE_PLAY_SERVICE_ACCOUNT_JSON || !env.ANDROID_PACKAGE || !env.REMOVE_ADS_PRODUCT_ID) {
      return reply({ verified: false }, 503);
    }
    try {
      const account = JSON.parse(env.GOOGLE_PLAY_SERVICE_ACCOUNT_JSON);
      if (account.type !== 'service_account' || typeof account.client_email !== 'string' ||
        !account.client_email.endsWith('.iam.gserviceaccount.com') || typeof account.private_key !== 'string') {
        return reply({ verified: false }, 503);
      }
      const token = await accessToken(account);
      const response = await fetch(`https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${encodeURIComponent(env.ANDROID_PACKAGE)}/purchases/products/${encodeURIComponent(input.productId)}/tokens/${encodeURIComponent(input.purchaseToken)}`, {
        headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok) {
        cachedToken = undefined;
        return reply({ verified: false }, response.status === 404 ? 200 : 503);
      }
      const purchase = await response.json();
      // Google binds package/product/token in the lookup URL; order/state come only from its response.
      if (purchase.purchaseState !== 0 || purchase.consumptionState !== 0 ||
        purchase.orderId !== input.transactionId ||
        (purchase.productId && purchase.productId !== input.productId) ||
        (purchase.purchaseToken && purchase.purchaseToken !== input.purchaseToken)) {
        return reply({ verified: false });
      }
      return reply({ verified: true, productId: input.productId, transactionId: purchase.orderId });
    } catch {
      // Never log purchase tokens, OAuth responses or service-account credentials.
      return reply({ verified: false }, 503);
    }
  },
};
