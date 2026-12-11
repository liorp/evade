import { useState } from 'react';
import { Modal, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../const/colors';
import { GlassButton } from './GlassButton';

export function HelpButton({
  topic,
  text,
  testID,
}: {
  topic: string;
  text: string;
  testID: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <>
      <GlassButton
        title="(?)"
        accessibilityLabel={`Help: ${topic}`}
        testID={testID}
        onPress={() => setVisible(true)}
        variant="secondary"
      />
      <Modal
        visible={visible}
        transparent
        animationType={Platform.OS === 'android' ? 'slide' : 'fade'}
        onRequestClose={() => setVisible(false)}
      >
        <SafeAreaView style={styles.backdrop}>
          <View accessibilityViewIsModal style={styles.sheet}>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              maxFontSizeMultiplier={2}
              style={styles.title}
            >
              {topic}
            </Text>
            <ScrollView style={{ flexShrink: 1 }}>
              <Text style={styles.text}>{text}</Text>
            </ScrollView>
            <GlassButton title="Done" onPress={() => setVisible(false)} />
          </View>
        </SafeAreaView>
      </Modal>
    </>
  );
}
const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: '#000a',
    justifyContent: Platform.OS === 'android' ? 'flex-end' : 'center',
    alignItems: 'center',
    padding: 24,
  },
  sheet: {
    width: '100%',
    maxWidth: 480,
    maxHeight: '100%',
    backgroundColor: COLORS.backgroundDeep,
    padding: 24,
    gap: 20,
  },
  title: { color: COLORS.text, fontSize: 22, fontWeight: '600' },
  text: { color: COLORS.text, fontSize: 16, lineHeight: 24 },
});
