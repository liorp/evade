import type { ProductOrSubscription, Purchase } from 'expo-iap';
import { Platform } from 'react-native';
import { trackIapCompleted, trackIapFailed, trackIapInitiated } from '../analytics';
import { usePurchaseStore } from '../state/purchaseStore';
import { isExpoGo, isWeb } from '../utils/environment';
import { IAP_PRODUCTS } from './constants';

const verificationUrl = process.env.EXPO_PUBLIC_PURCHASE_VERIFY_URL;
const getIAP = (): typeof import('expo-iap') => require('expo-iap');

class IAPManager {
  private connection: Promise<void> | null = null;
  private products: ProductOrSubscription[] = [];
  private subscriptions: { remove(): void }[] = [];
  private pending: ((success: boolean) => void) | null = null;

  async initialize(): Promise<void> {
    if (!this.isAvailable()) return;
    if (this.connection) return this.connection;
    this.connection = this.connect();
    return this.connection;
  }

  private async connect(): Promise<void> {
    const iap = getIAP();
    this.subscriptions = [
      iap.purchaseUpdatedListener((purchase) => {
        void this.completePurchase(purchase).then((success) => {
          if (purchase.productId === IAP_PRODUCTS.REMOVE_ADS) this.pending?.(success);
        });
      }),
      iap.purchaseErrorListener((error) => {
        trackIapFailed({ product_id: error.productId ?? '', error: error.message });
        this.pending?.(false);
      }),
    ];
    try {
      await iap.initConnection();
      const purchases = await iap.getAvailablePurchases();
      if (Platform.OS === 'ios') purchases.push(...(await iap.getPendingTransactionsIOS()));
      for (const purchase of new Map(
        purchases.map((purchase) => [purchase.id, purchase]),
      ).values()) {
        await this.completePurchase(purchase);
      }
      this.products =
        (await iap.fetchProducts({
          skus: [IAP_PRODUCTS.REMOVE_ADS as string],
          type: 'in-app',
        })) ?? [];
    } catch (error) {
      this.subscriptions.forEach((subscription) => {
        subscription.remove();
      });
      this.subscriptions = [];
      this.connection = null;
      console.warn('IAP initialization failed:', error);
    }
  }

  private async completePurchase(purchase: Purchase): Promise<boolean> {
    if (
      purchase.productId !== IAP_PRODUCTS.REMOVE_ADS ||
      !['purchased', 'restored'].includes(purchase.purchaseState)
    )
      return false;

    try {
      const iap = getIAP();
      if (Platform.OS === 'ios') {
        const result = await iap.verifyPurchase({ apple: { sku: purchase.productId } });
        if (!('isValid' in result) || !result.isValid || !('latestTransaction' in result))
          return false;
        const verified = result.latestTransaction;
        if (
          !verified ||
          verified.productId !== purchase.productId ||
          !['purchased', 'restored'].includes(verified.purchaseState) ||
          ('revocationDateIOS' in verified && verified.revocationDateIOS)
        )
          return false;
      } else {
        if (!verificationUrl?.startsWith('https://') || !purchase.purchaseToken) return false;
        const response = await fetch(verificationUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            platform: 'android',
            productId: purchase.productId,
            purchaseToken: purchase.purchaseToken,
            transactionId: purchase.id,
          }),
        });
        if (!response.ok) return false;
        const result = await response.json();
        if (
          result.verified !== true ||
          result.productId !== purchase.productId ||
          result.transactionId !== purchase.id
        )
          return false;
      }
      // Removal is idempotent; never consume a permanent entitlement.
      usePurchaseStore.getState().setAdsRemoved(true);
      await iap.finishTransaction({ purchase, isConsumable: false });
      return true;
    } catch (error) {
      console.warn('Purchase verification or completion failed:', error);
      return false;
    }
  }

  async purchaseRemoveAds(): Promise<boolean> {
    if (!this.isAvailable() || this.pending) return false;
    await this.initialize();
    if (this.pending) return false;
    const productId = IAP_PRODUCTS.REMOVE_ADS as string;
    if (!this.products.some((product) => product.id === productId)) return false;
    trackIapInitiated({ product_id: productId, price: this.getRemoveAdsPrice() });
    return new Promise((resolve) => {
      const timeout = setTimeout(() => this.pending?.(false), 120_000);
      this.pending = (success) => {
        clearTimeout(timeout);
        this.pending = null;
        if (success) trackIapCompleted({ product_id: productId, price: this.getRemoveAdsPrice() });
        resolve(success);
      };
      getIAP()
        .requestPurchase({
          request:
            Platform.OS === 'ios'
              ? { apple: { sku: productId } }
              : { google: { skus: [productId] } },
          type: 'in-app',
        })
        .catch((error: unknown) => {
          trackIapFailed({
            product_id: productId,
            error: error instanceof Error ? error.message : 'Purchase failed',
          });
          this.pending?.(false);
        });
    });
  }

  // shortcut: consumables need a server entitlement ledger before sales can safely resume.
  async purchaseShards(_productId: string): Promise<boolean> {
    return false;
  }

  async restorePurchases(): Promise<boolean> {
    if (!this.isAvailable()) return false;
    await this.initialize();
    try {
      await getIAP().restorePurchases();
      const purchases = await getIAP().getAvailablePurchases();
      for (const purchase of purchases) {
        if (await this.completePurchase(purchase)) return true;
      }
    } catch (error) {
      console.warn('Restore failed:', error);
    }
    return false;
  }

  getRemoveAdsPrice(): string {
    return this.getProductPrice(IAP_PRODUCTS.REMOVE_ADS as string);
  }

  getProductPrice(productId: string): string {
    return this.products.find((product) => product.id === productId)?.displayPrice ?? '';
  }

  isAvailable(): boolean {
    return (
      !isWeb && !isExpoGo && (Platform.OS === 'ios' || !!verificationUrl?.startsWith('https://'))
    );
  }

  async disconnect(): Promise<void> {
    this.pending?.(false);
    this.subscriptions.forEach((subscription) => {
      subscription.remove();
    });
    this.subscriptions = [];
    if (this.connection) {
      await this.connection;
      await getIAP().endConnection();
      this.connection = null;
    }
  }
}

export const iapManager = new IAPManager();
