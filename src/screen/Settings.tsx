import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Constants from 'expo-constants';
import type React from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AccountControls } from '../account/AccountControls';
import { adManager } from '../ads/adManager';
import { SOUNDTRACKS } from '../audio/soundtracks';
import { COLORS } from '../const/colors';
import { iapManager, useStoreProducts } from '../iap/iapManager';
import { gameServicesAvailable, signInToGames } from '../services/gameServices';
import { useFeatureFlags } from '../state/featureFlagStore';
import { useHighscoreStore } from '../state/highscoreStore';
import { usePurchaseStore } from '../state/purchaseStore';
import { useSettingsStore } from '../state/settingsStore';
import { ChromeText, GlassButton, NeonToggle, SynthwaveBackground } from '../ui';
import { AboutSection } from '../ui/AboutSection';
import { HelpButton } from '../ui/HelpButton';
import { usePaywall } from '../ui/Paywall';
import { advanceDebugUnlockTaps, canAccessDebug } from './onboardingDebug';

type RootStackParamList = {
  MainMenu: undefined;
  Play: undefined;
  Settings: undefined;
  Tutorial: { replay?: boolean } | undefined;
  Debug: undefined;
};

interface SettingsProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Settings'>;
}

function useSettingsScreen({ navigation }: SettingsProps) {
  const { t } = useTranslation();
  const settingsStore = useSettingsStore();
  const { adsRemoved } = usePurchaseStore();
  const { clearScores } = useHighscoreStore();
  const debugMode = useFeatureFlags((state) => state.debugMode);
  const setFlag = useFeatureFlags((state) => state.setFlag);
  const [versionTaps, setVersionTaps] = useState(0);
  const showDebugRow = canAccessDebug(__DEV__, debugMode);
  const appVersion = Constants.expoConfig?.version ?? '1.0.0';
  const handleVersionPress = () => {
    const { count, unlocked } = advanceDebugUnlockTaps(versionTaps, debugMode);
    setVersionTaps(count);
    if (unlocked) {
      setFlag('debugMode', true);
      Alert.alert(t('settings.debugUnlockedTitle'), t('settings.debugUnlockedMessage'));
    }
  };
  const handlePurchaseRemoveAds = () => usePaywall.getState().open('settings');
  const handleRestorePurchases = async () => {
    const message = await iapManager.restorePurchases();
    Alert.alert(t('settings.restorePurchases', 'Restore Purchases'), message);
  };
  const handleResetAll = createResetGameplay(t, settingsStore, clearScores);
  return {
    t,
    navigation,
    musicEnabled: settingsStore.musicEnabled,
    handleMusicChange: settingsStore.setMusicEnabled,
    soundtrack: settingsStore.soundtrack,
    setSoundtrack: settingsStore.setSoundtrack,
    sfxEnabled: settingsStore.sfxEnabled,
    handleSfxChange: settingsStore.setSfxEnabled,
    hapticsEnabled: settingsStore.hapticsEnabled,
    handleHapticsChange: settingsStore.setHapticsEnabled,
    shakeFeedbackEnabled: settingsStore.shakeFeedbackEnabled,
    handleShakeFeedbackChange: settingsStore.setShakeFeedbackEnabled,
    handedness: settingsStore.handedness,
    handleHandednessChange: settingsStore.setHandedness,
    adsRemoved,
    handlePurchaseRemoveAds,
    handleRestorePurchases,
    handleResetAll,
    showDebugRow,
    handleVersionPress,
    appVersion,
  };
}

export const SettingsScreen: React.FC<SettingsProps> = (props) => {
  const view = useSettingsScreen(props);
  useStoreProducts();

  return (
    <View style={styles.container}>
      <SynthwaveBackground showStars={false} showSun={false} showHalos={false} />
      <SafeAreaView style={styles.safeArea}>
        <SettingsHeader t={view.t} navigation={view.navigation} />

        <ScrollView
          testID="settings.scroll"
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
        >
          <AccountControls />
          <SettingsAudio view={view} />
          <SettingsControls view={view} />

          {gameServicesAvailable() && <SettingsPurchaseButtonContainer t={view.t} />}

          {/* Purchases Section */}
          <View style={[styles.sectionHeader, styles.sectionMargin]}>
            <Text style={styles.sectionTitle}>{view.t('settings.purchases', 'Purchases')}</Text>
            <View style={styles.sectionLine} />
          </View>

          {!view.adsRemoved && iapManager.isAvailable() && (
            <View style={styles.purchaseButtonContainer}>
              <GlassButton
                testID="settings.paywall"
                title={view.t('settings.removeAds', 'Remove Ads')}
                onPress={view.handlePurchaseRemoveAds}
                variant="primary"
              />
            </View>
          )}

          {view.adsRemoved && (
            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>
                {view.t('settings.adsRemoved', 'Ads Removed')}
              </Text>
              <Text style={[styles.settingValue, styles.checkmark]}>{'\u2713'}</Text>
            </View>
          )}

          <View style={styles.purchaseButtonContainer}>
            <GlassButton
              testID="settings.restore"
              title={view.t('settings.restorePurchases', 'Restore Purchases')}
              onPress={view.handleRestorePurchases}
              variant="secondary"
            />
          </View>

          <View style={styles.purchaseButtonContainer}>
            <GlassButton
              title={view.t('settings.resetAll')}
              onPress={view.handleResetAll}
              variant="danger"
            />
          </View>

          <SettingsAdPrivacy view={view} />

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={view.t('settings.replayTutorial')}
            onPress={() => view.navigation.navigate('Tutorial', { replay: true })}
            style={({ pressed }) => [styles.actionRow, pressed && styles.actionRowPressed]}
          >
            <Text style={styles.settingLabel}>{view.t('settings.replayTutorial')}</Text>
            <Text style={styles.chevron}>→</Text>
          </Pressable>

          {view.showDebugRow && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={view.t('settings.debug')}
              onPress={() => view.navigation.navigate('Debug')}
              style={({ pressed }) => [styles.actionRow, pressed && styles.actionRowPressed]}
            >
              <Text style={[styles.settingLabel, styles.debugLabel]}>
                {view.t('settings.debug')}
              </Text>
              <Text style={styles.chevron}>→</Text>
            </Pressable>
          )}

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Shake to send feedback</Text>
            <NeonToggle
              value={view.shakeFeedbackEnabled}
              onValueChange={view.handleShakeFeedbackChange}
            />
          </View>

          <AboutSection onVersionPress={view.handleVersionPress} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundDeep,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    overflow: 'visible',
  },
  backButton: {
    minWidth: 44,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  headerSpacer: {
    width: 44,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 48,
  },
  sectionHeader: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.neonPurple,

    letterSpacing: 1,
    marginBottom: 8,
  },
  sectionLine: {
    height: 1,
    backgroundColor: '#343431',
  },
  sectionMargin: {
    marginTop: 32,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#343431',
  },
  settingLabel: {
    flex: 1,
    flexShrink: 1,
    paddingRight: 12,
    fontSize: 16,
    color: COLORS.text,
  },
  settingValue: {
    fontSize: 16,
    color: COLORS.textMuted,
  },
  checkmark: {
    color: COLORS.neonCyan,
    fontSize: 20,
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: '#151516',
    borderRadius: 0,
    padding: 4,
    marginTop: 12,
  },
  segment: {
    flex: 1,
    minHeight: 44,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 0,
  },
  segmentActive: {
    backgroundColor: COLORS.neonCyan,
  },
  segmentText: {
    fontSize: 16,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  segmentTextActive: {
    color: COLORS.backgroundDeep,
  },
  helpText: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 12,
    fontStyle: 'italic',
  },
  purchaseButtonContainer: {
    marginTop: 16,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 48,
    paddingVertical: 12,
    marginTop: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.gridLines,
  },
  actionRowPressed: {
    opacity: 0.6,
  },
  chevron: {
    fontSize: 18,
    color: COLORS.textMuted,
  },
  debugLabel: {
    color: COLORS.chromeGold,
  },
  versionFooter: {
    minHeight: 44,
    marginTop: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  versionText: {
    fontSize: 12,
    color: COLORS.textMuted,
    letterSpacing: 1,
  },
});

function createResetGameplay(
  t: ReturnType<typeof useTranslation>['t'],
  settingsStore: ReturnType<typeof useSettingsStore.getState>,
  clearScores: () => void,
) {
  return () => {
    Alert.alert(
      t('settings.resetConfirmTitle'),
      t(
        'settings.resetGameplayMessage',
        'Reset scores and settings? Diamonds and owned cosmetics will be kept.',
      ),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('settings.resetAll'),
          style: 'destructive',
          onPress: () => {
            settingsStore.reset();
            clearScores();
          },
        },
      ],
    );
  };
}

function SettingsSegmentedControl({
  t,
  soundtrack,
  setSoundtrack,
}: Pick<ReturnType<typeof useSettingsScreen>, 't' | 'soundtrack' | 'setSoundtrack'>) {
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={t('settings.soundtrack', 'Soundtrack')}
      style={styles.segmentedControl}
    >
      {SOUNDTRACKS.map((track) => (
        <Pressable
          key={track.id}
          accessibilityRole="radio"
          aria-checked={soundtrack === track.id}
          accessibilityLabel={track.name}
          accessibilityState={{ checked: soundtrack === track.id }}
          onPress={() => setSoundtrack(track.id)}
          style={[styles.segment, soundtrack === track.id && styles.segmentActive]}
        >
          <Text style={[styles.segmentText, soundtrack === track.id && styles.segmentTextActive]}>
            {track.name}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

function SettingsPurchaseButtonContainer({ t }: Pick<ReturnType<typeof useSettingsScreen>, 't'>) {
  const signInMessage = t(
    'settings.gameSignInFailed',
    Platform.OS === 'ios' ? 'Sign in to Game Center in iOS Settings.' : 'Sign in to Play Games.',
  );
  return (
    <View style={styles.purchaseButtonContainer}>
      <GlassButton
        title={t('settings.gameServices', 'Game services')}
        onPress={() => {
          void signInToGames()
            .then((name) => {
              Alert.alert(t('settings.gameServices', 'Game services'), name ?? signInMessage);
            })
            .catch(() => Alert.alert(t('common.error', 'Error'), signInMessage));
        }}
        variant="secondary"
      />
    </View>
  );
}

function SettingsSegmentedControlSection({
  handedness,
  handleHandednessChange,
  t,
}: Pick<ReturnType<typeof useSettingsScreen>, 'handedness' | 'handleHandednessChange' | 't'>) {
  return (
    <View style={styles.segmentedControl}>
      <Pressable
        style={[styles.segment, handedness === 'left' && styles.segmentActive]}
        onPress={() => handleHandednessChange('left')}
      >
        <Text style={[styles.segmentText, handedness === 'left' && styles.segmentTextActive]}>
          {t('settings.left')}
        </Text>
      </Pressable>
      <Pressable
        style={[styles.segment, handedness === 'right' && styles.segmentActive]}
        onPress={() => handleHandednessChange('right')}
      >
        <Text style={[styles.segmentText, handedness === 'right' && styles.segmentTextActive]}>
          {t('settings.right')}
        </Text>
      </Pressable>
    </View>
  );
}

function SettingsHeader({
  t,
  navigation,
}: Pick<ReturnType<typeof useSettingsScreen>, 't' | 'navigation'>) {
  return (
    <View style={styles.header}>
      <GlassButton
        testID="settings.back"
        title="←"
        accessibilityLabel={t('common.back')}
        onPress={() => navigation.goBack()}
        variant="secondary"
        style={styles.backButton}
      />
      <ChromeText size={24}>{t('settings.title')}</ChromeText>
      <View style={styles.headerSpacer} />
    </View>
  );
}

function SettingsAudio({ view }: { view: ReturnType<typeof useSettingsScreen> }) {
  return (
    <>
      {/* Audio Section */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{view.t('settings.audio')}</Text>
        <View style={styles.sectionLine} />
      </View>
      <View style={styles.settingRow}>
        <Text style={styles.settingLabel}>{view.t('settings.backgroundMusic')}</Text>
        <NeonToggle
          accessibilityLabel={view.t('settings.backgroundMusic')}
          value={view.musicEnabled}
          onValueChange={view.handleMusicChange}
        />
      </View>
      <Text style={[styles.settingLabel, { marginTop: 16 }]}>
        {view.t('settings.soundtrack', 'Soundtrack')}
      </Text>
      <SettingsSegmentedControl
        t={view.t}
        soundtrack={view.soundtrack}
        setSoundtrack={view.setSoundtrack}
      />
      <View style={styles.settingRow}>
        <Text style={styles.settingLabel}>{view.t('settings.soundEffects')}</Text>
        <NeonToggle
          accessibilityLabel={view.t('settings.soundEffects')}
          value={view.sfxEnabled}
          onValueChange={view.handleSfxChange}
        />
      </View>
      <View style={styles.settingRow}>
        <Text style={styles.settingLabel}>{view.t('settings.vibration')}</Text>
        <NeonToggle
          accessibilityLabel={view.t('settings.vibration')}
          value={view.hapticsEnabled}
          onValueChange={view.handleHapticsChange}
        />
      </View>
    </>
  );
}

function SettingsAdPrivacy({ view }: { view: ReturnType<typeof useSettingsScreen> }) {
  return (
    <>
      {adManager.privacyOptionsRequired && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={view.t('settings.adPrivacy')}
          onPress={() =>
            void adManager
              .showPrivacyOptions()
              .catch(() =>
                Alert.alert(
                  'Privacy options unavailable',
                  'Could not open privacy choices. Try again later.',
                ),
              )
          }
          style={({ pressed }) => [styles.actionRow, pressed && styles.actionRowPressed]}
        >
          <Text style={styles.settingLabel}>{view.t('settings.adPrivacy')}</Text>
          <Text style={styles.chevron}>→</Text>
        </Pressable>
      )}
    </>
  );
}

function SettingsControls({ view }: { view: ReturnType<typeof useSettingsScreen> }) {
  return (
    <>
      {/* Controls Section */}
      <View style={[styles.sectionHeader, styles.sectionMargin]}>
        <Text style={styles.sectionTitle}>{view.t('settings.controls')}</Text>
        <View style={styles.sectionLine} />
      </View>
      <Text style={styles.settingLabel}>{view.t('settings.handedness')}</Text>
      <SettingsSegmentedControlSection
        handedness={view.handedness}
        handleHandednessChange={view.handleHandednessChange}
        t={view.t}
      />
      <HelpButton
        topic="Handedness"
        text={view.t('settings.handednessHelp')}
        testID="settings.help.handedness"
      />
    </>
  );
}
