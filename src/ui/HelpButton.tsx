import { useState } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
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
        animationType="fade"
        onRequestClose={() => setVisible(false)}
      >
        <View style={styles.backdrop}>
          <View accessibilityViewIsModal style={styles.sheet}>
            <Text style={styles.title}>{topic}</Text>
            <Text style={styles.text}>{text}</Text>
            <GlassButton title="Done" onPress={() => setVisible(false)} />
          </View>
        </View>
      </Modal>
    </>
  );
}
const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: '#000a',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  sheet: {
    width: '100%',
    maxWidth: 480,
    backgroundColor: COLORS.backgroundDeep,
    padding: 24,
    gap: 20,
  },
  title: { color: COLORS.text, fontSize: 22, fontWeight: '600' },
  text: { color: COLORS.text, fontSize: 16, lineHeight: 24 },
});
