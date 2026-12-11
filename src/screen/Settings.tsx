import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Constants from 'expo-constants';
import type React from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { adManager } from '../ads/adManager';
import { SOUNDTRACKS } from '../audio/soundtracks';
import { COLORS } from '../const/colors';
import { iapManager } from '../iap/iapManager';
import { gameServicesAvailable, signInToGames } from '../services/gameServices';
import { useFeatureFlags } from '../state/featureFlagStore';
import { useHighscoreStore } from '../state/highscoreStore';
import { usePurchaseStore } from '../state/purchaseStore';
import { useSettingsStore } from '../state/settingsStore';
import { ChromeText, GlassButton, NeonToggle, SynthwaveBackground } from '../ui';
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

export const SettingsScreen: React.FC<SettingsProps> = ({ navigation }) => {
  const { t } = useTranslation();
  const {
    handedness,
    musicEnabled,
    soundtrack,
    sfxEnabled,
    hapticsEnabled,
    setHandedness,
    setMusicEnabled,
    setSoundtrack,
    setSfxEnabled,
    setHapticsEnabled,
    reset: resetSettings,
  } = useSettingsStore();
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

  const handlePurchaseRemoveAds = async () => {
    const success = await iapManager.purchaseRemoveAds();
    if (!success)
      Alert.alert(
        t('common.error', 'Error'),
        t('settings.purchaseUnavailable', 'Purchase unavailable or not completed.'),
      );
  };

  const handleRestorePurchases = async () => {
    const hasRemoveAds = await iapManager.restorePurchases();
    Alert.alert(
      t('settings.restorePurchases', 'Restore Purchases'),
      hasRemoveAds
        ? t('settings.adsRemoved', 'Ads Removed')
        : t('settings.noPurchases', 'No verified purchase could be restored.'),
    );
  };

  const handleMusicChange = (value: boolean) => {
    setMusicEnabled(value);
  };

  const handleSfxChange = (value: boolean) => {
    setSfxEnabled(value);
  };

  const handleHapticsChange = (value: boolean) => {
    setHapticsEnabled(value);
  };

  const handleHandednessChange = (value: 'left' | 'right') => {
    setHandedness(value);
  };

  const handleResetAll = () => {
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
            resetSettings();
            clearScores();
          },
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <SynthwaveBackground showStars={false} showSun={false} showHalos={false} />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <GlassButton
            title="←"
            accessibilityLabel={t('common.back')}
            onPress={() => navigation.goBack()}
            variant="secondary"
            style={styles.backButton}
          />
          <ChromeText size={24}>{t('settings.title')}</ChromeText>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
          {/* Audio Section */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{t('settings.audio')}</Text>
            <View style={styles.sectionLine} />
          </View>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>{t('settings.backgroundMusic')}</Text>
            <NeonToggle
              accessibilityLabel={t('settings.backgroundMusic')}
              value={musicEnabled}
              onValueChange={handleMusicChange}
            />
          </View>
          <Text style={[styles.settingLabel, { marginTop: 16 }]}>
            {t('settings.soundtrack', 'Soundtrack')}
          </Text>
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
                <Text
                  style={[styles.segmentText, soundtrack === track.id && styles.segmentTextActive]}
                >
                  {track.name}
                </Text>
              </Pressable>
            ))}
          </View>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>{t('settings.soundEffects')}</Text>
            <NeonToggle
              accessibilityLabel={t('settings.soundEffects')}
              value={sfxEnabled}
              onValueChange={handleSfxChange}
            />
          </View>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>{t('settings.vibration')}</Text>
            <NeonToggle
              accessibilityLabel={t('settings.vibration')}
              value={hapticsEnabled}
              onValueChange={handleHapticsChange}
            />
          </View>

          {/* Controls Section */}
          <View style={[styles.sectionHeader, styles.sectionMargin]}>
            <Text style={styles.sectionTitle}>{t('settings.controls')}</Text>
            <View style={styles.sectionLine} />
          </View>
          <Text style={styles.settingLabel}>{t('settings.handedness')}</Text>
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
              <Text
                style={[styles.segmentText, handedness === 'right' && styles.segmentTextActive]}
              >
                {t('settings.right')}
              </Text>
            </Pressable>
          </View>
          <Text style={styles.helpText}>{t('settings.handednessHelp')}</Text>

          {gameServicesAvailable() && (
            <View style={styles.purchaseButtonContainer}>
              <GlassButton
                title={t('settings.gameSignIn', 'Sign in to game services')}
                onPress={() => {
                  void signInToGames()
                    .then((name) => {
                      Alert.alert(
                        t('settings.gameSignIn', 'Game services'),
                        name ?? t('settings.gameSignInFailed', 'Sign-in unavailable.'),
                      );
                    })
                    .catch(() =>
                      Alert.alert(
                        t('common.error', 'Error'),
                        t('settings.gameSignInFailed', 'Sign-in unavailable.'),
                      ),
                    );
                }}
                variant="secondary"
              />
            </View>
          )}

          {/* Purchases Section */}
          <View style={[styles.sectionHeader, styles.sectionMargin]}>
            <Text style={styles.sectionTitle}>{t('settings.purchases', 'Purchases')}</Text>
            <View style={styles.sectionLine} />
          </View>

          {!adsRemoved && iapManager.getRemoveAdsPrice() && (
            <View style={styles.purchaseButtonContainer}>
              <GlassButton
                title={t('settings.removeAds', 'Remove Ads')}
                disabled={!iapManager.isAvailable()}
                onPress={handlePurchaseRemoveAds}
                variant="primary"
              />
            </View>
          )}

          {adsRemoved && (
            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>{t('settings.adsRemoved', 'Ads Removed')}</Text>
              <Text style={[styles.settingValue, styles.checkmark]}>{'\u2713'}</Text>
            </View>
          )}

          <View style={styles.purchaseButtonContainer}>
            <GlassButton
              title={t('settings.restorePurchases', 'Restore Purchases')}
              disabled={!iapManager.isAvailable()}
              onPress={handleRestorePurchases}
              variant="secondary"
            />
          </View>

          <View style={styles.purchaseButtonContainer}>
            <GlassButton title={t('settings.resetAll')} onPress={handleResetAll} variant="danger" />
          </View>

          {adManager.privacyOptionsRequired && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('settings.adPrivacy')}
              onPress={() => void adManager.showPrivacyOptions().catch(() => {})}
              style={({ pressed }) => [styles.actionRow, pressed && styles.actionRowPressed]}
            >
              <Text style={styles.settingLabel}>{t('settings.adPrivacy')}</Text>
              <Text style={styles.chevron}>→</Text>
            </Pressable>
          )}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('settings.replayTutorial')}
            onPress={() => navigation.navigate('Tutorial', { replay: true })}
            style={({ pressed }) => [styles.actionRow, pressed && styles.actionRowPressed]}
          >
            <Text style={styles.settingLabel}>{t('settings.replayTutorial')}</Text>
            <Text style={styles.chevron}>→</Text>
          </Pressable>

          {showDebugRow && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('settings.debug')}
              onPress={() => navigation.navigate('Debug')}
              style={({ pressed }) => [styles.actionRow, pressed && styles.actionRowPressed]}
            >
              <Text style={[styles.settingLabel, styles.debugLabel]}>{t('settings.debug')}</Text>
              <Text style={styles.chevron}>→</Text>
            </Pressable>
          )}

          <Pressable
            onPress={handleVersionPress}
            style={styles.versionFooter}
            accessibilityRole="text"
          >
            <Text style={styles.versionText}>{t('settings.version', { version: appVersion })}</Text>
          </Pressable>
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
    width: 80,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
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
    textTransform: 'uppercase',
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
