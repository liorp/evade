const fs = require('node:fs');
const base = require('./app.json').expo;
const playGamesAppId = process.env.EXPO_PUBLIC_PLAY_GAMES_APP_ID;

const androidFirebase = '/Users/liorpollak/Web/app-machine/google/evade/google-services.json';
const hasAndroidFirebase = fs.existsSync(androidFirebase);

module.exports = {
  ...base,
  android: {
    ...base.android,
    googleServicesFile: hasAndroidFirebase ? androidFirebase : undefined,
  },
  plugins: [
    './plugins/withIosSceneLifecycle',
    './plugins/withAndroidLaunchFlags',
    ...base.plugins.map((plugin) =>
      plugin === '@react-native-firebase/app'
        ? './plugins/withOptionalFirebase'
        : Array.isArray(plugin) && plugin[0] === 'react-native-google-mobile-ads'
          ? [
              plugin[0],
              {
                ...plugin[1],
                delayAppMeasurementInit: true,
                androidAppId:
                  process.env.EXPO_PUBLIC_ADMOB_ANDROID_APP_ID || plugin[1].androidAppId,
                iosAppId: process.env.EXPO_PUBLIC_ADMOB_IOS_APP_ID || plugin[1].iosAppId,
              },
            ]
          : plugin,
    ),
    [
      '@tubinex/expo-game-services',
      {
        ios: { enabled: true },
        android: { enabled: !!playGamesAppId, playGamesAppId },
      },
    ],
  ],
};
