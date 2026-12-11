import { useEffect, useState } from 'react';
import { Alert, Linking, Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { create } from 'zustand';
import { trackPaywallView } from '../analytics';
import { getRemoteFlags } from '../config/flags';
import { saleBadge } from '../config/sale';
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
  const [busy, setBusy] = useState(false);
  const flags = getRemoteFlags();
  const variant = flags.paywall_variant;
  const badge = saleBadge(flags, 'removeads', new Date());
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
      <SafeAreaView style={styles.overlay}>
        <View style={styles.sheet} accessibilityViewIsModal>
          <PaywallHeader close={close} />
          <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
            {badge && (
              <Text testID="paywall.sale" style={styles.badge}>
                {badge}
              </Text>
            )}
            {variant === 'b' && (
              <RemoveAdsButton price={price} close={close} busy={busy} setBusy={setBusy} />
            )}
            <HelpButton
              topic="Remove ads"
              text="A one-time purchase removes ads. Sign in from Settings to keep progress across devices."
              testID="paywall.help.ads"
            />
            {variant === 'a' && (
              <RemoveAdsButton price={price} close={close} busy={busy} setBusy={setBusy} />
            )}
            <GlassButton
              testID="paywall.restore"
              title="Restore Purchases"
              variant="secondary"
              disabled={busy}
              onPress={() => {
                if (busy) return;
                setBusy(true);
                void iapManager
                  .restorePurchases()
                  .then((message) => Alert.alert('Restore Purchases', message))
                  .finally(() => setBusy(false));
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
          </ScrollView>
        </View>
      </SafeAreaView>
    </Modal>
  );
}
function PaywallHeader({ close }: { close: () => void }) {
  return (
    <View style={styles.header}>
      <Text
        testID="paywall.title"
        accessibilityRole="header"
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.25}
        style={styles.title}
      >
        Remove Ads
      </Text>
      <GlassButton testID="paywall.close" title="Close" variant="secondary" onPress={close} />
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.8)',
    padding: 16,
  },
  sheet: {
    width: '100%',
    maxWidth: 480,
    maxHeight: '100%',
    padding: 16,
    backgroundColor: COLORS.backgroundDeep,
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  scroll: { flexGrow: 0 },
  content: { gap: 8 },
  title: { flexShrink: 1, color: COLORS.chromeGold, fontSize: 20, fontWeight: '600' },
  badge: { color: COLORS.chromeGold, fontSize: 14, lineHeight: 20 },
});

function RemoveAdsButton({
  price,
  close,
  busy,
  setBusy,
}: {
  price: string | undefined;
  close: () => void;
  busy: boolean;
  setBusy: (b: boolean) => void;
}) {
  if (!price) return null;
  return (
    <GlassButton
      testID="paywall.purchase"
      title={price ? `Remove Ads · ${price}` : 'Remove Ads'}
      disabled={busy}
      onPress={() => {
        if (busy) return;
        setBusy(true);
        void iapManager
          .purchaseRemoveAds()
          .then((ok) => {
            if (ok) close();
            else if (ok === false) Alert.alert('Purchase not completed', 'Try again.');
          })
          .finally(() => setBusy(false));
      }}
    />
  );
}
