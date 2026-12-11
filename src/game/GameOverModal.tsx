import type React from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { trackShare } from '../analytics';
import { COLORS } from '../const/colors';
import type { EnemyTheme } from '../cosmetics/constants';
import { Enemy } from '../entity/Enemy';
import { ChromeText, GlassButton } from '../ui';
import type { GameOverData } from './GameEngine';

export type FatalHazard = GameOverData & { theme: EnemyTheme };

interface GameOverModalProps {
  visible: boolean;
  busy?: boolean;
  score: number;
  bestScore: number;
  isNewBest: boolean;
  shardsEarned: number;
  fatalHazard: FatalHazard | null;
  onRetry: () => void;
  onMenu: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  visible,
  busy = false,
  score,
  bestScore,
  isNewBest,
  shardsEarned,
  fatalHazard,
  onRetry,
  onMenu,
}) => {
  const { t } = useTranslation();
  if (!visible) return null;
  return (
    <View testID="results.screen" style={styles.overlay}>
      {fatalHazard?.collisionPosition && fatalHazard.enemy && (
        <Enemy
          x={fatalHazard.collisionPosition.x}
          y={fatalHazard.collisionPosition.y}
          {...fatalHazard.enemy}
          theme={fatalHazard.theme}
        />
      )}
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content}>
          <GlassButton
            testID="results.menu"
            title="×"
            size="large"
            accessibilityLabel={t('common.menu')}
            onPress={onMenu}
            disabled={busy}
            variant="secondary"
            style={styles.menu}
          />
          <View style={styles.score}>
            <ChromeText testID="results.score" size={120}>
              {String(score)}
            </ChromeText>
            <Text testID="results.best" style={styles.best}>
              Best {Math.max(bestScore, score)}
            </Text>
            {isNewBest && <Text style={styles.newBest}>New best</Text>}
            {shardsEarned > 0 && <Text style={styles.shards}>+{shardsEarned} diamonds</Text>}
          </View>
          <View style={{ gap: 12 }}>
            <GlassButton
              title="Share score"
              disabled={busy}
              variant="secondary"
              onPress={() => {
                void Share.share({ message: `I scored ${score} in Evade.` })
                  .then((result) => {
                    if (result.action === Share.sharedAction) trackShare('share_sheet', 'score');
                  })
                  .catch(console.warn);
              }}
            />
            <GlassButton title={t('common.retry')} onPress={onRetry} disabled={busy} size="large" />
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};
const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: COLORS.pauseOverlay },
  content: {
    flexGrow: 1,
    padding: 12,
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  menu: {
    width: 44,
    minHeight: 44,
    paddingHorizontal: 0,
    paddingVertical: 0,
    alignSelf: 'flex-start',
    backgroundColor: COLORS.backgroundDeep,
  },
  score: { alignItems: 'center', gap: 12 },
  best: { color: COLORS.chromeGold, fontSize: 15, fontVariant: ['tabular-nums'] },
  newBest: { color: COLORS.chromeGold, fontSize: 15, fontWeight: '700' },
  shards: { color: COLORS.textMuted, fontSize: 15 },
});
