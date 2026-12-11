import { NativeModules, Platform, Settings } from 'react-native';
import { isExpoGo, isWeb } from '../utils/environment';

// Defaults from app-machine/firebase/remoteconfig.template.json, including app_evade conditions.
export const FLAG_DEFAULTS = {
  ads_banner_enabled: true,
  ads_interstitial_enabled: true,
  ads_interstitial_after_tasks: 3,
  ads_interstitial_min_session: 2,
  ads_interstitial_min_interval_s: 90,
  ads_interstitial_daily_cap: 8,
  ads_rewarded_enabled: true,
  paywall_variant: 'a',
  paywall_default_plan: 'yearly',
  paywall_auto_after_tasks: 0,
  rating_prompt_after_tasks: 5,
} as const;
export type Flags = {
  [K in keyof typeof FLAG_DEFAULTS]: (typeof FLAG_DEFAULTS)[K] extends boolean
    ? boolean
    : (typeof FLAG_DEFAULTS)[K] extends number
      ? number
      : string;
};
export type FlagKey = keyof Flags;
export function sanitizeFlags(values: Partial<Record<FlagKey, unknown>>): Flags {
  const result: Flags = { ...FLAG_DEFAULTS };
  for (const key of Object.keys(FLAG_DEFAULTS) as FlagKey[]) {
    const value = values[key];
    const fallback = FLAG_DEFAULTS[key];
    if (typeof fallback === 'boolean') {
      Object.assign(result, {
        [key]:
          value === true || value === 'true'
            ? true
            : value === false || value === 'false'
              ? false
              : fallback,
      });
    } else if (typeof fallback === 'number') {
      const n =
        typeof value === 'number' || (typeof value === 'string' && value.trim())
          ? Number(value)
          : NaN;
      const min =
        key === 'ads_interstitial_min_interval_s'
          ? 60
          : key === 'ads_interstitial_after_tasks' || key === 'ads_interstitial_min_session'
            ? 1
            : 0;
      const max =
        key === 'ads_interstitial_daily_cap'
          ? 8
          : key === 'ads_interstitial_min_interval_s'
            ? 86400
            : 10000;
      Object.assign(result, {
        [key]: Number.isFinite(n) ? Math.min(max, Math.max(min, Math.floor(n))) : fallback,
      });
    } else {
      const allowed = key === 'paywall_variant' ? ['a', 'b'] : ['yearly', 'monthly', 'lifetime'];
      Object.assign(result, { [key]: allowed.includes(String(value)) ? value : fallback });
    }
  }
  return result;
}
let remote: Partial<Record<FlagKey, unknown>> = {};
let overrides: Partial<Record<FlagKey, unknown>> = {};
// Launch overrides: iOS UserDefaults, Android intent extras (force-stop before relaunch).
const androidLaunch = Platform.OS === 'android' ? (NativeModules?.EvadeLaunchFlags ?? {}) : {};
export function setFlagOverrides(values: Partial<Record<FlagKey, unknown>>): void {
  overrides = values;
}
export function isUITest(): boolean {
  return Platform.OS === 'ios'
    ? Boolean(Settings.get('uitest'))
    : androidLaunch.uitest === true || androidLaunch.uitest === 'true';
}
export function getRemoteFlags(): Flags {
  const launch: Partial<Record<FlagKey, unknown>> = {};
  if (Platform.OS === 'ios' || Platform.OS === 'android')
    for (const key of Object.keys(FLAG_DEFAULTS) as FlagKey[]) {
      const value = Platform.OS === 'ios' ? Settings.get(`rc.${key}`) : androidLaunch[`rc.${key}`];
      if (value !== undefined && value !== null) launch[key] = value;
    }
  return sanitizeFlags({ ...remote, ...overrides, ...launch });
}
export async function initializeFlags(): Promise<() => void> {
  if (isWeb || isExpoGo || isUITest()) return () => {};
  try {
    const { getApps } =
      require('@react-native-firebase/app') as typeof import('@react-native-firebase/app');
    if (!getApps().length) return () => {};
    const {
      getRemoteConfig,
      setDefaults,
      setConfigSettings,
      activate,
      fetchAndActivate,
      getAll,
      onConfigUpdate,
    } =
      require('@react-native-firebase/remote-config') as typeof import('@react-native-firebase/remote-config');
    const config = getRemoteConfig();
    await setDefaults(config, { ...FLAG_DEFAULTS });
    await setConfigSettings(config, { minimumFetchIntervalMillis: __DEV__ ? 0 : 3600000 });
    const read = () => {
      remote = Object.fromEntries(
        Object.entries(getAll(config)).map(([key, value]) => [key, value.asString()]),
      );
    };
    await activate(config);
    read();
    const unsubscribe = onConfigUpdate(config, {
      next: () => {
        void activate(config).then(read).catch(console.warn);
      },
      error: console.warn,
      complete: () => {},
    });
    void fetchAndActivate(config).then(read).catch(console.warn);
    return unsubscribe;
  } catch (error) {
    console.warn('Remote Config unavailable; using defaults', error);
    return () => {};
  }
}
