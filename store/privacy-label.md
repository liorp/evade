# Evade 1.0.0 privacy disclosure worksheet

The build contains NSUserTrackingUsageDescription and requests ATT after Google's UMP consent flow and before starting Google Mobile Ads. App Privacy must be updated before submission of this build. ATT refusal does not prevent nonpersonalized ads when UMP permits ad requests. Privacy choices in Settings reopens the required UMP form.

Firebase project: lior-apps. Firebase supports Analytics, Remote Config, optional Authentication and Cloud Firestore account sync. Remote Config uses Firebase installation identifiers for configuration delivery and analytics-based experiments. Custom events contain run statistics, cosmetic identifiers, interaction and purchase-funnel metadata, never user text or contact details. The plan property is free or removeads. PostHog is no longer an active provider.

App Store Connect answers for these SDKs (collected off-device):

| Data category | Purposes | Linked to identity | Tracking |
| --- | --- | --- | --- |
| Identifiers: User ID | Analytics, app functionality | Yes (installation-scoped identifiers) | No |
| Identifiers: Device ID | Analytics, third-party advertising | Yes | Yes for advertising identifiers when ATT allows |
| Usage Data: Product Interaction, Advertising Data | Analytics, app functionality, third-party advertising | Yes (installation-scoped identifiers) | Yes |
| Diagnostics: Crash Data, Performance Data, Other Diagnostic Data | Analytics, app functionality, third-party advertising | No | No |
| Location: Coarse Location (IP-derived by advertising SDK) | Third-party advertising, analytics | Yes (SDK/device identifiers) | Yes |
| Purchases: Purchase History | Analytics, app functionality | Yes | No |
| Contact Info: Email Address, Name | App functionality | Yes | No |
| User Content: Gameplay Content | App functionality | Yes | No |

Optional accounts use Google on iOS and Android (Apple sign-in is gated behind a remote flag until server revocation keys are configured). Firebase stores email, provider profile name and user ID. Firestore stores shard grants and spends, granted transaction IDs, cosmetic ownership, best scores and settings under users/{uid}/evade/state/records. The app works signed out. Account deletion is in Settings and removes Evade's remote records and the Firebase user while keeping local data. If you sign in to Game Center, Apple receives your best score and associates it with your Game Center player profile.

Sources reviewed 2026-12-11:

- Firebase Apple SDK disclosures: https://firebase.google.com/docs/ios/app-store-data-collection
- Firebase installation identifiers: https://firebase.google.com/docs/projects/manage-installations
- Analytics collection controls: https://firebase.google.com/docs/analytics/ios/configure-data-collection
- Google Mobile Ads disclosures: https://developers.google.com/admob/ios/privacy/data-disclosure
- UMP / ATT sequencing: https://developers.google.com/admob/ios/privacy/strategies

The native SDK privacy manifests are included by CocoaPods in the archive. This document records the answers required for the new build; no App Store Connect answers were changed.

Android data safety: optional accounts collect email address, name, user IDs, purchase history and gameplay activity for app functionality. RevenueCat uses an anonymous identifier when signed out and the Firebase UID when signed in. Firebase and RevenueCat encrypt data in transit. Account deletion is available in Settings. Apple-linked account deletion needs iOS Apple reauthentication to revoke its authorization. Ads and Analytics disclosures above remain applicable.

RevenueCat: https://www.revenuecat.com/docs/platform-resources/apple-platform-resources/apple-app-privacy
Firebase Auth: https://firebase.google.com/docs/auth/ios/apple
