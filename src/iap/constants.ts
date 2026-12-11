import { Platform } from 'react-native';
import { PRODUCT_CATALOG } from './catalog';

const productId = (product: { ios: string; android: string }) =>
  Platform.OS === 'ios' ? product.ios : product.android;
export const IAP_PRODUCTS = {
  REMOVE_ADS: productId(PRODUCT_CATALOG.REMOVE_ADS),
  SHARDS_100: productId(PRODUCT_CATALOG.SHARDS_100),
  SHARDS_500: productId(PRODUCT_CATALOG.SHARDS_500),
  SHARDS_1500: productId(PRODUCT_CATALOG.SHARDS_1500),
};
export const SHARD_PACKS = Object.values(PRODUCT_CATALOG)
  .filter((product) => product.shards > 0)
  .map((product) => ({ productId: productId(product), shards: product.shards }));
