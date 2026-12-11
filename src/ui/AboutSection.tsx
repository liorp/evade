import { Alert, Image, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { BUILD_INFO, formatVersionLine } from '../config/buildInfo';
import { COLORS } from '../const/colors';
import { GlassButton } from './GlassButton';
import { openFeedbackMail } from './ShakeFeedback';

const LICENSES_TEXT =
  'Barlow Condensed Bold — SIL Open Font License 1.1.\n\nSoundtracks (Level 1, 2, 3) — Juhani Junkala, CC0 Public Domain.\n\nBuilt with React Native, Expo, Zustand, and i18next (MIT).';

export function AboutSection({ onVersionPress }: { onVersionPress: () => void }) {
  const versionLine = formatVersionLine();
  return (
    <View style={styles.container} testID="settings.about">
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>About</Text>
        <View style={styles.sectionLine} />
      </View>

      <View style={styles.identityRow}>
        <Image source={require('../../assets/icon.png')} style={styles.icon} />
        <View style={styles.identityText}>
          <Text style={styles.appName}>{BUILD_INFO.appName}</Text>
          <Pressable
            testID="settings.about.version"
            accessibilityRole="button"
            accessibilityLabel={`Version ${versionLine}`}
            onPress={() => {
              onVersionPress();
              Alert.alert('Version', versionLine);
            }}
          >
            <Text style={styles.versionText}>{versionLine}</Text>
          </Pressable>
          <Text style={styles.metaText}>{BUILD_INFO.copyright}</Text>
          <Text style={styles.metaText}>{BUILD_INFO.supportEmail}</Text>
        </View>
      </View>

      <View style={styles.buttons}>
        <GlassButton
          testID="settings.about.feedback"
          title="Send feedback"
          variant="secondary"
          onPress={openFeedbackMail}
        />
        <GlassButton
          testID="settings.about.privacy"
          title="Privacy"
          variant="secondary"
          onPress={() => void Linking.openURL(BUILD_INFO.privacyUrl)}
        />
        <GlassButton
          testID="settings.about.terms"
          title="Terms"
          variant="secondary"
          onPress={() => void Linking.openURL(BUILD_INFO.termsUrl)}
        />
        <GlassButton
          testID="settings.about.licenses"
          title="Open-source licenses"
          variant="secondary"
          onPress={() => Alert.alert('Open-source licenses', LICENSES_TEXT)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 32 },
  sectionHeader: { marginBottom: 16 },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.neonPurple,
    letterSpacing: 1,
    marginBottom: 8,
  },
  sectionLine: { height: 1, backgroundColor: '#343431' },
  identityRow: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 16 },
  icon: { width: 56, height: 56, borderWidth: 1, borderColor: COLORS.gridLines },
  identityText: { flex: 1, gap: 4 },
  appName: { fontSize: 22, color: COLORS.chromeGold, fontFamily: 'HazardDisplay' },
  versionText: { fontSize: 13, color: COLORS.textPrimary },
  metaText: { fontSize: 12, color: COLORS.textMuted },
  buttons: { gap: 12 },
});
