import { isExpoGo, isWeb } from '../utils/environment';
import type { AnalyticsProvider } from './provider';

let client: import('posthog-react-native').PostHog | undefined;
export const posthogProvider: AnalyticsProvider = {
  name: 'posthog',
  async init() {
    const key = process.env.EXPO_PUBLIC_POSTHOG_KEY;
    if (!key || isWeb || isExpoGo) return;
    const { PostHog } = require('posthog-react-native') as typeof import('posthog-react-native');
    client = new PostHog(key, {
      host: process.env.EXPO_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com',
      captureAppLifecycleEvents: false,
    });
    await client.ready();
  },
  track: (event, props) => {
    client?.capture(event, props);
  },
  screen: async (name, props) => {
    await client?.screen(name, props);
  },
  identify: (userId, traits) => {
    client?.identify(userId, traits);
  },
  setUserProperties: (props) => {
    client?.identify(client.getDistinctId(), props);
  },
  reset: () => {
    client?.reset();
  },
};
