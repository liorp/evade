import { useEffect } from 'react';
import { Alert, Linking, Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { create } from 'zustand';
import { trackPaywallView } from '../analytics';
import { getRemoteFlags } from '../config/flags';
import { COLORS } from '../const/colors';
import { iapManager } from '../iap/iapManager';
import { usePurchaseStore } from '../state/purchaseStore';
import { GlassButton } from './GlassButton';

export const usePaywall = create<{
  source: string | null;
  open: (source: string) => void;
  close: () => void;
}>((set) => ({
  source: null,
  open: (source) => set({ source }),
  close: () => set({ source: null }),
}));
export function Paywall() {
  const { source, close } = usePaywall();
  const owned = usePurchaseStore((s) => s.adsRemoved);
  const variant = getRemoteFlags().paywall_variant;
  const price = iapManager.getRemoveAdsPrice();
  useEffect(() => {
    if (source && price && !owned) trackPaywallView(source, variant);
  }, [source, variant, price, owned]);
  return (
    <Modal
      visible={!!source && !!price && !owned}
      transparent
      animationType="fade"
      onRequestClose={close}
    >
      <View style={styles.overlay}>
        <ScrollView contentContainerStyle={styles.sheet}>
          <Text style={styles.title}>
            {variant === 'b' ? `Play ad-free · ${price ?? ''}` : 'Remove Ads'}
          </Text>
          {variant === 'b' && (
            <GlassButton
              title={`Remove Ads · ${price ?? ''}`}
              onPress={() => {
                void iapManager.purchaseRemoveAds().then((ok) => {
                  if (ok) close();
                  else Alert.alert('Purchase not completed');
                });
              }}
            />
          )}
          <Text style={styles.body}>
            One-time purchase removes ads. Your progress and cosmetics stay on this device.
          </Text>
          {variant === 'a' && (
            <GlassButton
              title={`Remove Ads · ${price ?? ''}`}
              onPress={() => {
                void iapManager.purchaseRemoveAds().then((ok) => {
                  if (ok) close();
                  else Alert.alert('Purchase not completed');
                });
              }}
            />
          )}
          <GlassButton
            title="Restore Purchases"
            variant="secondary"
            onPress={() => {
              void iapManager.restorePurchases().then((ok) => {
                if (ok) close();
                else Alert.alert('No verified purchase to restore');
              });
            }}
          />
          <GlassButton
            title="Privacy"
            variant="secondary"
            onPress={() => void Linking.openURL('https://liorp.dev/privacy/#evade')}
          />
          <GlassButton
            title="Terms"
            variant="secondary"
            onPress={() => void Linking.openURL('https://liorp.dev/terms/')}
          />
          <GlassButton title="Close" variant="secondary" onPress={close} />
        </ScrollView>
      </View>
    </Modal>
  );
}
const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.8)', padding: 24 },
  sheet: { gap: 16, padding: 24, backgroundColor: COLORS.backgroundDeep },
  title: { color: COLORS.chromeGold, fontSize: 32, fontFamily: 'HazardDisplay' },
  body: { color: COLORS.textPrimary, fontSize: 17 },
});
