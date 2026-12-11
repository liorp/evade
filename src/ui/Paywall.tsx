import { useEffect } from 'react';
import { Alert, Linking, Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { create } from 'zustand';
import { trackPaywallView } from '../analytics';
import { getRemoteFlags } from '../config/flags';
import { COLORS } from '../const/colors';
import { iapManager, useStoreProducts } from '../iap/iapManager';
import { usePurchaseStore } from '../state/purchaseStore';
import { GlassButton } from './GlassButton';
import { HelpButton } from './HelpButton';

export const usePaywall = create<{
  source: string | null;
  open: (source: string) => void;
  close: () => void;
}>((set) => ({
  source: null,
  open: (source) => {
    if (iapManager.isAvailable()) set({ source });
  },
  close: () => set({ source: null }),
}));
export function Paywall() {
  useStoreProducts();
  const { source, close } = usePaywall();
  const owned = usePurchaseStore((s) => s.adsRemoved);
  const variant = getRemoteFlags().paywall_variant;
  const price = iapManager.getRemoveAdsPrice();
  useEffect(() => {
    if (source && price && !owned) trackPaywallView(source, variant);
  }, [source, variant, price, owned]);
  return (
    <Modal
      visible={!!source && !owned && !!price}
      transparent
      animationType="fade"
      onRequestClose={close}
    >
      <View style={styles.overlay}>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.sheet}>
          <Text testID="paywall.title" style={styles.title}>
            {variant === 'b' ? 'Play ad-free' : 'Remove Ads'}
          </Text>
          {variant === 'b' && <RemoveAdsButton price={price} close={close} />}
          <HelpButton
            topic="Remove ads"
            text="A one-time purchase removes ads. Sign in from Settings to keep progress across devices."
            testID="paywall.help.ads"
          />
          {variant === 'a' && <RemoveAdsButton price={price} close={close} />}
          <GlassButton
            testID="paywall.restore"
            title="Restore Purchases"
            variant="secondary"
            onPress={() => {
              void iapManager
                .restorePurchases()
                .then((message) => Alert.alert('Restore Purchases', message));
            }}
          />
          <GlassButton
            testID="paywall.privacy"
            title="Privacy"
            variant="secondary"
            onPress={() => void Linking.openURL('https://liorp.dev/privacy/#evade')}
          />
          <GlassButton
            testID="paywall.terms"
            title="Terms"
            variant="secondary"
            onPress={() => void Linking.openURL('https://liorp.dev/terms/')}
          />
          <GlassButton testID="paywall.close" title="Close" variant="secondary" onPress={close} />
        </ScrollView>
      </View>
    </Modal>
  );
}
const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.8)', padding: 24 },
  scroll: { alignSelf: 'center', width: '100%', maxWidth: 480, maxHeight: '90%', flexGrow: 0 },
  sheet: { gap: 16, padding: 24, backgroundColor: COLORS.backgroundDeep },
  title: { color: COLORS.chromeGold, fontSize: 32, fontFamily: 'HazardDisplay' },
  body: { color: COLORS.textPrimary, fontSize: 17 },
});

function RemoveAdsButton({ price, close }: { price: string | undefined; close: () => void }) {
  if (!price) return null;
  return (
    <GlassButton
      testID="paywall.purchase"
      title={price ? `Remove Ads · ${price}` : 'Remove Ads'}
      onPress={() => {
        void iapManager.purchaseRemoveAds().then((ok) => {
          if (ok) close();
          else if (ok === false) Alert.alert('Purchase not completed', 'Try again.');
        });
      }}
    />
  );
}
