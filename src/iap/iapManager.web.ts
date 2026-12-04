export const iapManager = {
  async initialize(): Promise<void> {},
  async disconnect(): Promise<void> {},
  async purchaseRemoveAds(): Promise<boolean> {
    return false;
  },
  async purchaseShards(_productId: string): Promise<boolean> {
    return false;
  },
  async restorePurchases(): Promise<boolean> {
    return false;
  },
  getRemoveAdsPrice(): string {
    return '';
  },
  getProductPrice(_productId: string): string {
    return '';
  },
  isAvailable(): boolean {
    return false;
  },
};
