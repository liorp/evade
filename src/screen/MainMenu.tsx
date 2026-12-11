import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type React from 'react';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { audioManager } from '../audio/audioManager';
import { COLORS } from '../const/colors';
import { useHighscoreStore } from '../state/highscoreStore';
import { ChromeText, GlassButton, ShardBalance, SynthwaveBackground } from '../ui';

type RootStackParamList = {
  MainMenu: undefined;
  Play: undefined;
  Settings: undefined;
  HighScores: undefined;
  Instructions: { fromFirstPlay?: boolean };
  Shop: undefined;
};

interface MainMenuProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'MainMenu'>;
}

export const MainMenuScreen: React.FC<MainMenuProps> = ({ navigation }) => {
  const { t } = useTranslation();
  const { width, height, fontScale } = useWindowDimensions();
  const wide = width >= 700 && width > height;
  const bestScore = useHighscoreStore((state) => state.getBestScore());

  const handlePlay = useCallback(() => {
    void audioManager.playMusic();
    navigation.navigate('Play');
  }, [navigation]);

  return (
    <View style={styles.container}>
      <SynthwaveBackground showHazards={fontScale <= 1.5} />
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={[styles.menu, { maxWidth: wide ? 1040 : 560 }, wide && styles.wide]}>
            <View style={styles.header}>
              <ChromeText size={64}>{t('appTitle')}</ChromeText>
              <ShardBalance />
            </View>
            <View style={styles.bottom}>
              <Text style={styles.best}>Best {bestScore}</Text>
              <View style={styles.secondaryRow}>
                <GlassButton
                  title={t('mainMenu.shop')}
                  onPress={() => {
                    void audioManager.playMusic();
                    navigation.navigate('Shop');
                  }}
                  variant="secondary"
                  style={styles.secondaryButton}
                />
                <GlassButton
                  title={t('mainMenu.highScores')}
                  onPress={() => {
                    void audioManager.playMusic();
                    navigation.navigate('HighScores');
                  }}
                  variant="secondary"
                  style={styles.secondaryButton}
                />
                <GlassButton
                  title={t('mainMenu.howToPlay')}
                  onPress={() => {
                    void audioManager.playMusic();
                    navigation.navigate('Instructions', { fromFirstPlay: false });
                  }}
                  variant="secondary"
                  style={styles.secondaryButton}
                />
                <GlassButton
                  testID="menu.settings"
                  title={t('mainMenu.settings')}
                  onPress={() => {
                    void audioManager.playMusic();
                    navigation.navigate('Settings');
                  }}
                  variant="secondary"
                  style={styles.secondaryButton}
                />
              </View>
              <GlassButton
                testID="menu.play"
                title={t('common.play')}
                onPress={handlePlay}
                variant="primary"
                size="large"
              />
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.backgroundDeep },
  safeArea: { flex: 1 },
  menu: {
    flex: 1,
    justifyContent: 'space-between',
    gap: 32,
    width: '100%',
    maxWidth: 1040,
    alignSelf: 'center',
  },
  wide: { flexDirection: 'row', alignItems: 'center', gap: 48 },
  content: { flexGrow: 1, justifyContent: 'space-between', padding: 12, paddingTop: 24 },
  header: {
    flexWrap: 'wrap',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bottom: { gap: 16, flexShrink: 1, minWidth: 300 },
  best: { color: COLORS.chromeGold, fontSize: 15, fontVariant: ['tabular-nums'], marginBottom: 20 },
  secondaryRow: { flexWrap: 'wrap', flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  secondaryButton: { paddingHorizontal: 8, flexGrow: 1, minWidth: 88 },
});
