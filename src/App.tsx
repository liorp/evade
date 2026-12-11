import './i18n';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Constants from 'expo-constants';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { adManager } from './ads/adManager';
import { initAnalytics, trackAppOpened } from './analytics';
import { audioManager } from './audio/audioManager';
import { COLORS } from './const/colors';
import { iapManager } from './iap/iapManager';
import { DebugScreen } from './screen/Debug';
import { HighScoresScreen } from './screen/HighScores';
import { InstructionsScreen } from './screen/Instructions';
import { MainMenuScreen } from './screen/MainMenu';
import { PlayScreen } from './screen/Play';
import { SettingsScreen } from './screen/Settings';
import { ShopScreen } from './screen/Shop';
import { TutorialScreen } from './screen/Tutorial';
import { useAdStore } from './state/adStore';
import { usePurchaseStore } from './state/purchaseStore';
import { useSettingsStore } from './state/settingsStore';

type RootStackParamList = {
  MainMenu: undefined;
  Play: undefined;
  Settings: undefined;
  HighScores: undefined;
  Instructions: { fromFirstPlay?: boolean };
  Shop: undefined;
  Tutorial: { replay?: boolean } | undefined;
  Debug: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

function AppNavigator() {
  const [settingsHydrated, setSettingsHydrated] = useState(() =>
    useSettingsStore.persist.hasHydrated(),
  );

  useEffect(() => {
    if (useSettingsStore.persist.hasHydrated()) {
      setSettingsHydrated(true);
      return;
    }
    return useSettingsStore.persist.onFinishHydration(() => {
      setSettingsHydrated(true);
    });
  }, []);

  if (!settingsHydrated) return null;

  const initialRouteName = useSettingsStore.getState().hasSeenTutorial ? 'MainMenu' : 'Tutorial';

  return (
    <Stack.Navigator
      initialRouteName={initialRouteName}
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: COLORS.background },
      }}
    >
      <Stack.Screen
        name="Tutorial"
        component={TutorialScreen}
        options={{ animation: 'fade', gestureEnabled: false }}
      />
      <Stack.Screen name="MainMenu" component={MainMenuScreen} options={{ animation: 'fade' }} />
      <Stack.Screen
        name="Play"
        component={PlayScreen}
        options={{ animation: 'fade', gestureEnabled: false }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen
        name="Debug"
        component={DebugScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen
        name="HighScores"
        component={HighScoresScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen
        name="Instructions"
        component={InstructionsScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen
        name="Shop"
        component={ShopScreen}
        options={{ animation: 'slide_from_right' }}
      />
    </Stack.Navigator>
  );
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    HazardDisplay: require('../assets/fonts/BarlowCondensed-Bold.ttf'),
  });
  const { adsRemoved } = usePurchaseStore();
  const { setAdsRemoved } = useAdStore();

  useEffect(() => {
    const setupAnalytics = async () => {
      await initAnalytics();
      trackAppOpened({
        source: 'cold',
        app_version: Constants.expoConfig?.version ?? '1.0.0',
      });
    };
    setupAnalytics();
  }, []);

  useEffect(() => {
    let disposed = false;
    let cancelHydration: (() => void) | undefined;
    const initialize = async () => {
      if (!usePurchaseStore.persist.hasHydrated()) {
        await new Promise<void>((resolve) => {
          cancelHydration = usePurchaseStore.persist.onFinishHydration(() => {
            cancelHydration?.();
            cancelHydration = undefined;
            resolve();
          });
        });
      }
      if (disposed) return;
      adManager.setAdsRemoved(usePurchaseStore.getState().adsRemoved);
      await iapManager.initialize();
      if (disposed) return;
      adManager.setAdsRemoved(usePurchaseStore.getState().adsRemoved);
      if (iapManager.entitlementLookupCompleted()) await adManager.initialize();
    };
    void initialize().catch((error: unknown) =>
      console.warn('Store/ad initialization failed:', error),
    );
    return () => {
      disposed = true;
      cancelHydration?.();
      adManager.destroy();
      void iapManager.disconnect();
    };
  }, []);

  useEffect(() => {
    // Sync purchase state to ad store
    setAdsRemoved(adsRemoved);
    adManager.setAdsRemoved(adsRemoved);
  }, [adsRemoved, setAdsRemoved]);

  useEffect(() => {
    const syncAudio = () => {
      if (!useSettingsStore.persist.hasHydrated()) return;
      const settings = useSettingsStore.getState();
      audioManager.setSfxEnabled(settings.sfxEnabled);
      void audioManager.setMusic(settings.soundtrack, settings.musicEnabled);
    };
    const unsubscribe = useSettingsStore.subscribe(syncAudio);
    const unsubscribeHydration = useSettingsStore.persist.onFinishHydration(syncAudio);
    const appState = AppState.addEventListener('change', (state) => {
      void audioManager.setAppActive(state === 'active');
    });
    void audioManager.setAppActive(AppState.currentState === 'active');
    syncAudio();
    return () => {
      unsubscribe();
      unsubscribeHydration();
      appState.remove();
      void audioManager.unload();
    };
  }, []);

  if (!fontsLoaded && !fontError) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <NavigationContainer>
        <StatusBar style="light" />
        <AppNavigator />
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}
