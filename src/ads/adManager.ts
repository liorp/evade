import { type AdPlacement, trackAdCompleted, trackAdFailed, trackAdShown } from '../analytics';
import { isExpoGo, isWeb } from '../utils/environment';
import { AD_UNIT_IDS } from './constants';

const Ads =
  require('react-native-google-mobile-ads') as typeof import('react-native-google-mobile-ads');
const { InterstitialAd, RewardedAd, AdEventType, RewardedAdEventType } = Ads;

interface AdInstance {
  addAdEventListener: (event: string, callback: (arg?: unknown) => void) => () => void;
  load: () => void;
  show: () => Promise<void>;
}

class AdManager {
  private interstitial: AdInstance | null = null;
  private rewarded: AdInstance | null = null;
  private isInterstitialLoaded = false;
  private isRewardedLoaded = false;
  private interstitialUnsubscribers: (() => void)[] = [];
  private rewardedUnsubscribers: (() => void)[] = [];

  async initialize(): Promise<void> {
    if (isWeb || isExpoGo || (!AD_UNIT_IDS.interstitial && !AD_UNIT_IDS.rewarded)) return;
    const consent = await Ads.AdsConsent.gatherConsent();
    if (!consent.canRequestAds) return;
    await Ads.default().initialize();
    this.loadInterstitial();
    this.loadRewarded();
  }

  private cleanupInterstitial(): void {
    this.interstitialUnsubscribers.forEach((unsub) => {
      unsub();
    });
    this.interstitialUnsubscribers = [];
  }

  private cleanupRewarded(): void {
    this.rewardedUnsubscribers.forEach((unsub) => {
      unsub();
    });
    this.rewardedUnsubscribers = [];
  }

  private loadInterstitial(): void {
    this.cleanupInterstitial();
    if (!AD_UNIT_IDS.interstitial) return;

    const interstitial: AdInstance = InterstitialAd.createForAdRequest(AD_UNIT_IDS.interstitial, {
      requestNonPersonalizedAdsOnly: true,
    }) as unknown as AdInstance;
    this.interstitial = interstitial;

    this.interstitialUnsubscribers.push(
      interstitial.addAdEventListener(AdEventType.LOADED, () => {
        this.isInterstitialLoaded = true;
      }),
    );

    this.interstitialUnsubscribers.push(
      interstitial.addAdEventListener(AdEventType.CLOSED, () => {
        this.isInterstitialLoaded = false;
        this.loadInterstitial(); // Preload next ad
      }),
    );

    this.interstitialUnsubscribers.push(
      interstitial.addAdEventListener(AdEventType.ERROR, (error: unknown) => {
        console.warn('Interstitial ad error:', error);
        this.isInterstitialLoaded = false;
      }),
    );

    interstitial.load();
  }

  private loadRewarded(): void {
    this.cleanupRewarded();
    if (!AD_UNIT_IDS.rewarded) return;

    const rewarded: AdInstance = RewardedAd.createForAdRequest(AD_UNIT_IDS.rewarded, {
      requestNonPersonalizedAdsOnly: true,
    }) as unknown as AdInstance;
    this.rewarded = rewarded;

    this.rewardedUnsubscribers.push(
      rewarded.addAdEventListener(RewardedAdEventType.LOADED, () => {
        this.isRewardedLoaded = true;
      }),
    );

    this.rewardedUnsubscribers.push(
      rewarded.addAdEventListener(AdEventType.CLOSED, () => {
        this.isRewardedLoaded = false;
        this.loadRewarded(); // Preload next ad
      }),
    );

    this.rewardedUnsubscribers.push(
      rewarded.addAdEventListener(AdEventType.ERROR, (error: unknown) => {
        console.warn('Rewarded ad error:', error);
        this.isRewardedLoaded = false;
      }),
    );

    rewarded.load();
  }

  async showInterstitial(placement: AdPlacement = 'game_over'): Promise<boolean> {
    if (!this.isInterstitialLoaded || !this.interstitial) {
      return false;
    }

    trackAdShown({ ad_type: 'interstitial', placement });

    try {
      await this.interstitial.show();
      trackAdCompleted({ ad_type: 'interstitial', placement, reward_granted: false });
      return true;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      trackAdFailed({ ad_type: 'interstitial', placement, error: errorMessage });
      console.warn('Failed to show interstitial:', error);
      return false;
    }
  }

  async showRewarded(
    onRewarded: () => void,
    placement: AdPlacement = 'continue',
  ): Promise<boolean> {
    if (!this.isRewardedLoaded || !this.rewarded) {
      return false;
    }

    trackAdShown({ ad_type: 'rewarded', placement });

    const rewarded = this.rewarded;
    this.isRewardedLoaded = false;
    return new Promise((resolve) => {
      let rewardEarned = false;
      let finished = false;
      const cleanup: (() => void)[] = [];
      const finish = (success: boolean) => {
        if (finished) return;
        finished = true;
        cleanup.forEach((unsubscribe) => {
          unsubscribe();
        });
        if (success) onRewarded();
        trackAdCompleted({ ad_type: 'rewarded', placement, reward_granted: success });
        resolve(success);
      };
      cleanup.push(
        rewarded.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => {
          rewardEarned = true;
        }),
      );
      cleanup.push(rewarded.addAdEventListener(AdEventType.CLOSED, () => finish(rewardEarned)));
      cleanup.push(rewarded.addAdEventListener(AdEventType.ERROR, () => finish(false)));
      rewarded.show().catch((error: unknown) => {
        trackAdFailed({
          ad_type: 'rewarded',
          placement,
          error: error instanceof Error ? error.message : 'Ad failed',
        });
        console.warn('Failed to show rewarded:', error);
        finish(false);
      });
    });
  }

  isInterstitialReady(): boolean {
    return this.isInterstitialLoaded;
  }

  isRewardedReady(): boolean {
    return this.isRewardedLoaded;
  }

  destroy(): void {
    this.cleanupInterstitial();
    this.cleanupRewarded();
    this.interstitial = null;
    this.rewarded = null;
    this.isRewardedLoaded = false;
    this.isInterstitialLoaded = false;
  }
}

export const adManager = new AdManager();
