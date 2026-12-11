import { Platform } from 'react-native';

// Release builds reject Google's sample publisher even when supplied through config.
export function productionAndroidUnit(unit: string | undefined): string | undefined {
  const app = process.env.EXPO_PUBLIC_ADMOB_ANDROID_APP_ID;
  return app &&
    /^ca-app-pub-\d+~\d+$/.test(app) &&
    !app.startsWith('ca-app-pub-3940256099942544') &&
    unit &&
    /^ca-app-pub-\d+\/\d+$/.test(unit) &&
    !unit.startsWith('ca-app-pub-3940256099942544')
    ? unit
    : undefined;
}

function adUnit(
  iosTest: string,
  androidTest: string,
  iosRelease: string,
  androidRelease: string | undefined,
): string | undefined {
  if (__DEV__) return Platform.OS === 'ios' ? iosTest : androidTest;
  return Platform.OS === 'ios' ? iosRelease : productionAndroidUnit(androidRelease);
}
export const AD_UNIT_IDS = {
  interstitial: adUnit(
    'ca-app-pub-3940256099942544/4411468910',
    'ca-app-pub-3940256099942544/1033173712',
    'ca-app-pub-4529248472834919/1993519072',
    process.env.EXPO_PUBLIC_ADMOB_ANDROID_INTERSTITIAL_ID,
  ),
  rewarded: adUnit(
    'ca-app-pub-3940256099942544/1712485313',
    'ca-app-pub-3940256099942544/5224354917',
    'ca-app-pub-4529248472834919/6035484671',
    process.env.EXPO_PUBLIC_ADMOB_ANDROID_REWARDED_ID,
  ),
} as const;

export const AD_CONFIG = {
  CONTINUE_SHIELD_DURATION: 2000, // 2 seconds of shield after continue
} as const;
