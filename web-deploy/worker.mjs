import purchases from '../backend/src/worker.mjs';

export default {
  fetch(request, env, context) {
    const path = new URL(request.url).pathname;
    if (path === '/health' || path === '/verify-purchase') {
      return purchases.fetch(request, env, context);
    }
    return env.ASSETS.fetch(request);
  },
};
