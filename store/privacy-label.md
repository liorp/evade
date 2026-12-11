# Evade 1.1.2 privacy disclosure worksheet

The build contains NSUserTrackingUsageDescription and requests ATT after Google's UMP consent flow and before starting Google Mobile Ads. App Privacy must be updated before submission of this build. ATT refusal does not prevent nonpersonalized ads when UMP permits ad requests. Privacy choices in Settings reopens the required UMP form.

Firebase project: lior-apps. Firebase is used for Analytics and Remote Config only, with no Firebase authentication or database. Remote Config uses Firebase installation identifiers for configuration delivery and analytics-based experiments. Custom events contain run statistics, cosmetic identifiers, interaction and purchase-funnel metadata, never user text or contact details. The plan property is free or removeads. PostHog is no longer an active provider.

App Store Connect answers for these SDKs (collected off-device):

| Data category | Purposes | Linked to identity | Tracking |
| --- | --- | --- | --- |
| Identifiers: User ID | Analytics, app functionality | Yes (installation-scoped identifiers) | No |
| Identifiers: Device ID | Analytics, third-party advertising | Yes | Yes for advertising identifiers when ATT allows |
| Usage Data: Product Interaction, Advertising Data | Analytics, app functionality, third-party advertising | Yes (installation-scoped identifiers) | Yes |
| Diagnostics: Crash Data, Performance Data, Other Diagnostic Data | Analytics, app functionality, third-party advertising | No | No |
| Location: Coarse Location (IP-derived by advertising SDK) | Third-party advertising, analytics | Yes (SDK/device identifiers) | Yes |
| Purchases: Purchase History | Analytics, app functionality | No | No |

No precise location permission, contacts, photos, email address, name or other user content is collected by these integrations. RevenueCat receives purchase history under its anonymous app identifier for app functionality and analytics. There are no app accounts and no custom verification server. If you sign in to Game Center, Apple receives your best score and associates it with your Game Center player profile.

Sources reviewed 2026-12-11:

- Firebase Apple SDK disclosures: https://firebase.google.com/docs/ios/app-store-data-collection
- Firebase installation identifiers: https://firebase.google.com/docs/projects/manage-installations
- Analytics collection controls: https://firebase.google.com/docs/analytics/ios/configure-data-collection
- Google Mobile Ads disclosures: https://developers.google.com/admob/ios/privacy/data-disclosure
- UMP / ATT sequencing: https://developers.google.com/admob/ios/privacy/strategies

The native SDK privacy manifests are included by CocoaPods in the archive. This document records the answers required for the new build; no App Store Connect answers were changed.

Android data safety: purchase history is collected by RevenueCat for app functionality and analytics using an anonymous identifier, encrypted in transit, and not used for advertising or tracking. Local progress and transaction grant IDs stay on device. Firebase and Google Mobile Ads disclosures above also apply on Android.

RevenueCat: https://www.revenuecat.com/docs/platform-resources/apple-platform-resources/apple-app-privacy
