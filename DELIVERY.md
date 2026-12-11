# App Review release 1.1.2 (7), December 11, 2026

This section supersedes prior release evidence below. Work is confined to the `release/1.1.2` worktree. Android versionCode is 7 in config. Only iOS is built in this run. No upload, submission, review reply, backend deployment, push or physical-device run is authorized or performed.

Game Center leaderboard: **High Score**, vendor ID **`com.liorpolak.evade.highscore`**, App Store Connect resource **`76f3d0f6-3b61-47f6-a838-5004c0099289`**. Integer points, highest first, best score retained. English localization is High Score with `point` / `points`. App ID `6846003344` has Game Center enabled. Bundle resource `JWCMSA36JC` has GAME_CENTER capability. The existing Expo game-services plugin writes `com.apple.developer.game-center = true`. `.env.production` supplies the public vendor ID to the shipping JS bundle. `store/game-center.json` records the identifiers for attaching this leaderboard to review. Creation, localization, capability and read-back evidence are in `build/release-1.1.2/`. These are the only App Store Connect changes made. The leaderboard is not submitted or approved. Sandbox authentication is the verification boundary.

Found and fixed: the Scores button's unconfigured placeholder, generic Game Center sign-in failure text, and a disabled rewarded-ad button with an unexplained unavailable label. Added a store-price failure message and removed the misleading failure alert after canceling payment. Shortened the paywall and Restore text. Corrected the reset label to match which data is cleared. Frame inspection also exposed a hanging GameKit sign-in retry after startup authentication failed. iOS now reads the authentication already performed by GameKit and immediately shows the signed-out instruction. Android keeps its interactive sign-in. Configured online controls are shown only when the platform has a board. Purchase cancellation preserves balances and ownership and shows no failure alert. Other purchase errors retain their alerts. Existing game progress, prices, products and cosmetics are preserved.

`tests/ios/ReviewTour.swift` adds one shipping-path UI test. `scripts/prepare-ios-smoke.rb` creates the native ReviewTour target, Release scheme and recording test plan after Expo prebuild. The plan retains successful recordings and attachments. ReviewTour supplies no launch arguments, test data or StoreKit override. It rejects optional tracking/consent, dismisses account sign-in without entering credentials, uses the actual drag control, shows results, Scores and Game Center, cosmetics, the three store-priced diamond packs, a canceled Apple checkout, the Remove Ads price, Restore and Settings. Accounts and user-generated content do not exist in this release. The Debug screen is intentionally hidden from the shipping flow.

Recreate the native test targets after prebuild and pod install:

```sh
GEM_HOME=/opt/homebrew/Cellar/cocoapods/1.17.0_1/libexec /opt/homebrew/opt/ruby/bin/ruby scripts/prepare-ios-smoke.rb
```

Physical iPhone command, deliberately not run here. Run from this worktree. The factory script locks the shared phone, removes this app for a first launch, runs the Release ReviewTour with four build jobs and the 300-second timeout, retains xcresult attachments and exports the recording. Removing the app clears this installation's local progress.

```sh
zsh /Users/liorpollak/Web/apps/app-machine/review_video.sh "$PWD/ios" "$PWD/build/review-iphone.mp4"
```

Equivalent explicit test command for the paired iPhone, without the factory's first-launch reset or recording export:

```sh
xcodebuild -workspace ios/evade.xcworkspace -scheme ReviewTour -configuration Release -destination 'id=00008150-00162C1E3E61401C' -derivedDataPath build/review-device -jobs 4 -parallel-testing-enabled NO -allowProvisioningUpdates DEVELOPMENT_TEAM=KQU2J94F2F -test-timeouts-enabled YES -maximum-test-execution-time-allowance 300 -resultBundlePath build/review-device.xcresult test
```

This temporary worktree is reachable through both `/tmp` and `/private/tmp`. Xcode resolves the former while Metro indexes the latter. The local native build environment sets `ENTRY_FILE=src/index.ts` so bundling uses the project-relative entry. It also sets `EXTRA_PACKAGER_ARGS="--max-workers 4"` to limit Metro workers. This is a build-path setting only.

Release verification: `npm run check` passed Biome, strict TypeScript and Knip; 65 unit tests passed, zero failed/skipped. Final Release simulator Maestro: **4/4 passed in 68 seconds**. Native run/paywall and StoreKit recovery: **2/2 passed**, zero failed, 55.774-second test session (`build/release-1.1.2/StoreKit-final.xcresult`). Detailed results are recorded in `store/release-status.json`. The unit tests mock purchases; the native StoreKit tests use a local session established before app launch. Only ReviewTour follows the real store path.

ReviewTour passed 1/1 in **127.660 seconds**, with no launch arguments or StoreKit override. `build/release-1.1.2/ReviewTour-final2.xcresult` retains its screen recording and attachments. Exported with `xcrun xcresulttool export attachments --path build/release-1.1.2/ReviewTour-final2.xcresult --output-path build/release-1.1.2/tour-release`. The copied recording is `build/release-1.1.2/review-tour.mp4`, **125.485 seconds**. Eight ffmpeg-extracted frames were individually inspected under `store/review-tour/`; timestamps and subjects are in `frames.json`. They show the first-launch tutorial, actual moving player, results (score 16), signed-out Game Center response, three real diamond prices, Apple account prompt, Remove Ads price and Settings. Separate retained attachments show instructions, cosmetics and Restore. Prices loaded from the store were Remove Ads **$2.99**, 100 diamonds **$0.99**, 500 **$3.99**, 1500 **$9.99**. `store/iap-review.png` is the final Remove Ads capture.

Simulator limitations: this simulator has no signed-in Game Center or Apple account. GameKit reported an unauthenticated local player; the online button's immediate signed-out guidance is verified, but an authenticated leaderboard dashboard/sign-in sheet was not observed. Checkout reached Apple's “Sign in to Apple Account” prompt and was canceled without credentials; payment confirmation was not reached. Restore returned its result after canceling account prompts. The consent driver handles both visible UMP forms and no-form launches; actual prompts depend on region and persisted SDK consent. The final run followed the shipping launch without injected consent state. No claim of a physical-device recording or authenticated sandbox score submission is made. The dedicated `am-evade-review` simulator was shut down after testing; no other simulator was stopped.

Signed App Store IPA: `build/ios-1.1.2-build7/app-store/evade.ipa` (26,911,576 bytes), SHA-256 `3c839aceb54ef6656a633f7ec79e69f33ff9d66d2f9128556c5f121301a96df8`. Version 1.1.2, build 7, team KQU2J94F2F. Archive/export used automatic signing and `-allowProvisioningUpdates`; no upload. `build/ios-1.1.2-build7/ipa-verification.json` verifies signature, App Store distribution profile, bundled leaderboard ID, Game Center entitlement and **23/23** privacy manifests with **zero ITMS-91064-invalid tracking/domain pairs**. The app manifest preserves its collected-data declarations. Production source in this IPA matches the final simulator build.

Exact final simulator command (after `build-for-testing` with the same workspace/scheme/configuration/destination/derivedDataPath and `-jobs 4 ONLY_ACTIVE_ARCH=YES DEVELOPMENT_TEAM=KQU2J94F2F`):

```sh
xcodebuild -workspace ios/evade.xcworkspace -scheme ReviewTour -configuration Release -destination 'id=AE7C6F85-5234-46ED-B02E-FC2A3642B81E' -derivedDataPath build/review -jobs 4 -parallel-testing-enabled NO -test-timeouts-enabled YES -maximum-test-execution-time-allowance 300 -resultBundlePath build/release-1.1.2/ReviewTour-final2.xcresult test-without-building
```

---

# RevenueCat migration — 1.1.1 (6), December 11, 2026

Runtime source: `ffa2f03` on `feat/shared-analytics-remote-config`. No push, store upload or submission. This section supersedes the legacy purchase/backend instructions below.

RevenueCat 11.1.1 replaces expo-iap on both platforms. SDK 12.1.0 requires the newer SPM/Expo workflow; RevenueCat's current installation guide explicitly directs CocoaPods apps to SDK 11. Anonymous configuration uses public per-platform keys. Only known packages with matching product IDs and store prices appear. Remove Ads follows the active entitlement on launch, purchase, restore and customer-info updates. Restore stays visible and reports its result. Shard transaction IDs and balances persist atomically in the existing commerce snapshot, with launch/update reconciliation. Existing progress is preserved; retired wallet credentials are removed.

Deleted backend/ completely: receipt verification, wallet/ack routes, D1 schema, provider credentials/env definitions, tests and deployment config. Deleted the Pages purchase API wrapper and deployment config under web-deploy/. No backend feature remains in use. No remote hosting or database resources were modified. Both platforms now use the com.liorpolak.evade product IDs. Analytics retains iap_initiated and iap_completed with actual shards_granted.

Privacy source, App Privacy worksheet, Android data safety notes and the app's privacy paragraph now disclose RevenueCat purchase history under an anonymous ID, not linked or tracked, for app functionality and analytics. A finalization plugin copies the reviewed app manifest after Expo's lossy merge. A separate plugin applies the documented Xcode 27 CocoaPods target fix. Repeated prebuild/pod installation preserved the exact reviewed manifest.

Verification: lint, strict TypeScript and Knip passed. Unit tests: 60 passed, zero failed or skipped. iOS Release Maestro: 4/4 passed in 1m09s. RevenueCat returned remove_ads $2.99, shards_100 $0.99, shards_500 $3.99, shards_1500 $9.99 without configuration errors; see build/rc-simulator-runtime.log. Native StoreKit test: 1/1 passed in 22.546s, with the real RevenueCat SDK and tests/ios/Evade.storekit. Balance went 0 → 100 on purchase, stayed 100 after restart, then reached 200 after a second payment made while the app was closed. Result: build/rc-storekit-run.xcresult. The separate paywall variant B/run test also passed (1/1, 24.959s), with a fresh inspected store/iap-review.png and store/screenshots/paywall-variant-b.png; result build/rc-paywall-b.xcresult. Total selected native UI tests: 2 passed, zero failed. All four iOS Maestro captures were inspected. The unit tests independently prove duplicate history grants once, first-seen-on-next-launch delivery, failed persistence retry, existing cosmetics migration and removal of old wallet data.

Samsung R9ZL50GXW9W: 4/4 Maestro flows passed in 2m17s on the Release build. The original project signing certificate matched the freshly pulled installed APK (SHA-256 fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c). A separate release copy was signed with that key and installed with adb install -r; no uninstall or data clear. BEST 21 and diamonds 0 were unchanged across the upgrade. Installed versionName 1.1.1 / versionCode 6 was verified. Device APK: build/android-1.1.1-build6/device/evade-device.apk, SHA-256 ace21d758010c5174366a2c531a30e92b696760e5449cf426c37f48b87551041. The shared lock was acquired and released using mkdir/rmdir. Progress, certificate and install proof: build/android-1.1.1-build6/device/upgrade-proof.json. The crash buffer is empty. The SDK reported the expected ConfigurationError: “there are no Play Store products registered in the RevenueCat dashboard for your offerings.” Settings hides Remove Ads and keeps Restore visible; the paywall test took its unavailable-products branch. Logs: build/android-1.1.1-build6/device/logcat.log and maestro.log. No fatal exception, signal or ANR was found.

Signed release artifacts use existing signing credentials. The IPA signature and App Store distribution profile passed verification. All 23 PrivacyInfo.xcprivacy files passed; zero invalid tracking/domain pairs. The app's own manifest has neither tracking root key and Purchase History is not linked. No ExpoIap/openiap file remains in the IPA. AAB strict JAR signature and APK certificate verification passed against the existing upload certificate; native SDK/AGP build warnings were nonfatal.

- IPA: `/Users/liorpollak/Web/apps/evade/build/ios-1.1.1-build6/app-store/evade.ipa`. SHA-256 `7832263c1c7e1f432b48e78aa5e9fef4fcffe8391b4f35a08724be96f78e6d46`.
- AAB: `/Users/liorpollak/Web/apps/evade/build/android-1.1.1-build6/evade-release.aab`. SHA-256 `797e276b4d2257739d6f30e244ebedbe8eb014f367c63bc8b02f788ed2c40c5c`.
- APK: `/Users/liorpollak/Web/apps/evade/build/android-1.1.1-build6/evade-release.apk`. SHA-256 `63fa2535107061842a4bee520bbdc1442ea8e1e825ceafe4c58360100fafc910`.

IPA manifest/profile proof: build/ios-1.1.1-build6/ipa-verification.json. Native logs and evidence remain in ignored build/. The APK/AAB carry versionName 1.1.1 and versionCode 6; the IPA carries 1.1.1 build 6. No real-store purchase was tested: this iOS run used local StoreKit transactions, and Play has no Evade products. Store privacy questionnaires and hosted privacy text were prepared locally only. Production ads remain gated by existing ad/consent configuration.

---

# Evade 1.1.1 (4) — local release preparation, 2026-12-11

Branch `feat/shared-analytics-remote-config` was cut from `feat/diamonds-tutorial-analytics`. The owner reports 1.1.0 (3) is in App Review. This work did not access App Store Connect, upload, publish Remote Config, deploy the backend, push, or change the reviewed build.

Firebase iOS and Android configuration now use `lior-apps`; both files match `com.liorpolak.evade`, and read-only `firebase apps:list --project lior-apps` confirmed both active registrations. Firebase is used for Analytics and Remote Config. PostHog is no longer an active analytics provider. No Firebase authentication/database was added.

`src/config/flags.ts` owns the shared keys, in-app defaults, input validation, launch activation, background fetch and real-time updates. Defaults match the shared template's `app_evade` conditions as read during this task: first ad after 3 completed runs, session 2 or later, 90-second interval, 8/day. Session count and UTC daily impression budget persist across launches; a continued death does not count as another completed run. The remote clamps retain a 60-second floor and 8/day ceiling. A read-only Firebase CLI fetch returned an empty published template; offline defaults are sufficient. No remote publication was performed.

Overrides: iOS launch arguments `-rc.paywall_variant b`, `-rc.ads_interstitial_after_tasks 3`, etc. (React Native Settings exposes UserDefaults); `setFlagOverrides` supports automated tests and development tools on both platforms. `-uitest YES` skips consent/ads, custom analytics and Remote Config networking. No new `ff_` keys. Banner and default subscription-plan keys are retained for shared-schema compatibility; Evade has no supplied banner unit or subscription products. Its existing Remove Ads purchase keeps its actual StoreKit price. Layout A emphasizes the permanent benefit; B emphasizes price and moves purchase ahead of the description. Both provide restore, close, Terms and Privacy. Automatic paywall defaults to off.

Shared analytics: `task_complete` (`task=run`) once per finalized run; `paywall_view` (`source`, `variant`); `rewarded_unlock` (`feature`) after the reward is earned, the ad closes and the benefit is granted; `share` (`method=share_sheet`, `content_type=score`); `rating_prompt` with no parameters; `plan=free|removeads` follows entitlements. Useful detailed run/tutorial/cosmetic/ad-funnel events remain. Duplicate shop-view and rewarded-completion emissions were removed. Rating uses StoreReview after the shared threshold, once per installation; Apple controls whether the request actually displays a dialog. Screens use the existing React Navigation screen tracking with native automatic screen reporting disabled.

Production iOS AdMob app/interstitial/rewarded IDs come from the supplied `google/ids.json`. Debug builds use Google's platform-specific test IDs. Android production ad units remain disabled because the supplied IDs identify only the iOS app/units. Interstitials are preloaded and presented only after final run completion, with input blocked until dismissal; impressions count only on OPENED, once. Rewarded continues pause the run; diamond rewards stay in the existing secondary balance sheet. UMP completes before ATT, then the ads SDK initializes; denial/errors/ownership/disposal are covered by regressions. Privacy choices remain in Settings.

**ATT is now present:** the final app contains `NSUserTrackingUsageDescription`. App Privacy answers must change for this update. `store/privacy-label.md` records SDK disclosure answers and Remote Config installation identifiers; `site/privacy-section.html` is a prepared local privacy paragraph, not published. App and dependency privacy manifests are packaged.

## Reproduce the native build

```sh
npm run check
npm test
npm --prefix backend run check
node --test web-deploy/*.test.mjs
npx expo prebuild --platform ios --clean --no-install
(cd ios && pod install)
xcodebuild -workspace ios/evade.xcworkspace -scheme evade -configuration Release -sdk iphoneos -destination 'generic/platform=iOS' -derivedDataPath build/ios-1.1.1-build4/DerivedData -archivePath build/ios-1.1.1-build4/Evade.xcarchive DEVELOPMENT_TEAM=KQU2J94F2F CODE_SIGN_STYLE=Automatic IPHONEOS_DEPLOYMENT_TARGET=15.1 archive
xcodebuild -exportArchive -archivePath build/ios-1.1.1-build4/Evade.xcarchive -exportPath build/ios-1.1.1-build4/export-final -exportOptionsPlist store/ios-ExportOptions.plist
```

CocoaPods initially hit a sandbox HTTP 403 for Hermes; rerunning with network access succeeded (118 pods). Native SDK privacy manifests are supplied by CocoaPods. Expo's static frameworks configuration includes RNFBApp, RNFBAnalytics and RNFBRemoteConfig. The existing iOS 27 scene plugin is preserved.

Native smoke tests use `tests/ios/Evade.storekit`, a local-only product fixture. After prebuild/pods, run `scripts/prepare-ios-smoke.rb` with the CocoaPods Ruby environment to add a generated `EvadeSmoke` target/scheme; then `xcodebuild test -workspace ios/evade.xcworkspace -scheme EvadeSmoke -configuration Release -destination 'id=<isolated simulator UDID>' -parallel-testing-enabled NO IPHONEOS_DEPLOYMENT_TARGET=15.1 ONLY_ACTIVE_ARCH=YES`. The fixture price is never hard-coded in app UI. Opt into the separate live ad check with `TEST_RUNNER_EVADE_LIVE_AD_SMOKE=1`; UMP must be configured in the AdMob account first.

Final verification/artifact details follow in `store/release-status.json`; logs, archive, exports, source manifest and device evidence are under `build/ios-1.1.1-build4/`.

## Final results for 1.1.1 (4)

- `npm run check`: passed, no lint warnings. App tests: **63 passed, 0 failed**. Backend tests: **21 passed, 0 failed**. Pages routing: **1 passed, 0 failed**. iOS and web production JavaScript exports passed.
- Native deterministic suite: **1 passed, 1 opt-in test skipped, 0 failed** (`Smoke-final.xcresult`). It exercises hold/drag/release through a finished run, share control, menu/settings, the actual StoreKit fixture price, variant B launch override and dismissal. `store/screenshots/paywall-variant-b.png` and `store/iap-review.png` were exported from the passing test and visually inspected. They use a local StoreKit fixture price, not a quote from the production store.
- A separate live rewarded-ad UI attempt **failed (1 timeout)**. An isolated native SDK diagnostic then established the exact external cause: **Google UMP domain `com.google.user_messaging_platform`, code 4**, “Failed to read publisher's account configuration; no form(s) configured for the input app ID.” Received ID: `ca-app-pub-4529248472834919~1152044884`. Evidence: `build/ios-1.1.1-build4/AdSmoke/production-consent.log`. SDK initialization is correctly blocked; no ad or reward was claimed. The diagnostic uses the production app ID and Google's sample rewarded unit. An AdMob account owner must configure and publish Evade's UMP message before ads can serve. No AdMob account configuration was changed here.
- Signed archive and App Store export passed with team **KQU2J94F2F**. Final IPA: `build/ios-1.1.1-build4/app-store/evade.ipa`, **21,027,036 bytes**, SHA256 **`7edcf73455cf18601359c3133580cf2862b516741e70a75630ca946499ce646c`**. Strict deep signature verification passed; signer is **Apple Distribution: Lior Pollak (KQU2J94F2F)**. The distribution profile has no device list and disallows debugging. Embedded bundle/version/build, Firebase project/configuration, production AdMob app and unit IDs, ATT description and 22 privacy manifests were checked. The source manifest matches final runtime inputs and the archive bundle postdates the source edits.
- The final **development-signed Release archive app** installed and launched successfully on paired iPhone `00008150-00162C1E3E61401C`, taking and releasing the shared app-machine device lock. Evidence: `device-install-current.log`, `device-launch-current.log`, `device-launch-current.json`. This is install/launch evidence for the Release source, not a claim of installing the App Store distribution IPA or completing live ad/purchase flows. The isolated simulator was shut down after testing.
- Remaining account action: configure/publish the AdMob UMP message, and update App Privacy for ATT/advertising/Remote Config from `store/privacy-label.md` when the owner prepares the next submission. Consumable provider credentials and real paid transactions remain outside this update; their unavailable buttons stay hidden. No App Store Connect access, upload, backend deployment, Remote Config publication or push occurred.

## Historical delivery evidence


Branch: codex/evade-delivery. Base: 7060ff4. Worktree: .worktrees/delivery.

Native managed worktree tool failed because its host cwd is not a Git repository; used repository-local Git worktree fallback. No other project modified.

Store/device work is owned by parent. No store mutation, publishing, device installation or launch performed here.

## Checks and blockers

Pending baseline installation and checks. Store product registration, receipt verification credentials, production ad units, game services configuration, and physical-device proof remain unverified.

## Implementation and verification (2026-12-04)

- Installed dependencies with `npm ci` (sandbox registry block resolved through authorized escalation). Baseline `npm run check` passed.
- Web export initially failed native Google Ads imports. Platform `.web.ts` managers now exclude native billing/ads SDKs and return unavailable. Removed timed fake web ads and their modal/event bus.
- Production export initially had raw Zustand `import.meta` and blanked in browser. Metro now resolves only `zustand/middleware` to its published CommonJS entry, preserving other package exports. A broad package-exports workaround was discarded.
- Web menu also crashed subscribing to unavailable accelerometer. Decorative parallax now stays neutral on web; native calibration is unchanged. Parent verified menu, first-play instructions, hold/drag gameplay and game over at 390x844 with no uncaught browser errors. Evidence: `/private/tmp/app-revival-proof/evade-web-menu.png`, `evade-web-gameover.png`.
- Purchases now use typed SDK APIs, platform request nesting, store event listeners, verified product/transaction matching and nonconsumable completion. iOS checks StoreKit verification and revocation. Android requires a trusted HTTPS verification endpoint (see `.env.example`). Pending, failed, mismatched or unverifiable transactions never grant. Restore matches `productId` and verifies the entitlement. App billing lifetime no longer reconnects on every entitlement change. Existing player balances and saved entitlements preserved.
- Consumable shard sales disabled pending a durable server grant ledger. Earned shards and owned cosmetics remain intact. No Expo Go/mock purchase can grant entitlement.
- Native ads initialize their SDK, use platform-correct development test IDs, disable missing production units, grant rewarded ads only once and await close before reporting success. Missing web provider never earns rewards.
- Installed MIT `@tubinex/expo-game-services` 0.0.4 (Expo >=54 compatible) rather than implementing native GameKit/Play Games bridges. Settings provides native sign-in, high scores opens native leaderboard, signed-in sessions submit valid scores. Android requires its real numeric Play Games app ID; leaderboard submissions require the actual platform leaderboard ID. Game Center entitlement is generated. No fake login/remote leaderboard success claimed.
- Added ten regression tests covering billing, Android validation, cancellation, rewarded-close timing, leaderboard gates and browser sensors. `npm test`: 10 passed. `npm run check`: passed before final native build; rerun before commit.
- `npx expo prebuild --no-install`: passed. CocoaPods needed supported `expo-build-properties` static frameworks plus `forceStaticLinking` for RNFBApp/RNFBAnalytics. Xcode 27 requires `IPHONEOS_DEPLOYMENT_TARGET=15.1` override for older third-party resource pods.
- Android `assembleDebug`: passed. Standalone `assembleRelease -PreactNativeArchitectures=arm64-v8a`: passed in 1m10s; artifact `android/app/build/outputs/apk/release/app-release.apk` (~50MB). Release configuration currently uses the generated development signing key, not a store upload key. Parent owns Samsung install/test.
- Signed iPhone Release build SUCCEEDED with team KQU2J94F2F and automatic provisioning after supported static linking fix. Artifact `/private/tmp/evade-ios-build/Build/Products/Release-iphoneos/evade.app`. Parent owns installation/physical testing.
- `npm audit`: 40 findings (5 critical, 20 high, 14 moderate, 1 low). All five critical transitive dependencies advertise nonbreaking fixes; postcss needs separate compatibility review. No audit fix applied during native compilation.

## Native build commands

Android (from `android/`):

```sh
JAVA_HOME=/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home ANDROID_HOME=/Users/liorpollak/Library/Android/sdk GRADLE_USER_HOME=/private/tmp/evade-gradle ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a --console=plain
```

iPhone (development signed, from worktree):

```sh
xcodebuild -workspace ios/evade.xcworkspace -scheme evade -configuration Release -sdk iphoneos -destination 'generic/platform=iOS' -derivedDataPath /private/tmp/evade-ios-build DEVELOPMENT_TEAM=KQU2J94F2F CODE_SIGN_STYLE=Automatic IPHONEOS_DEPLOYMENT_TARGET=15.1 -allowProvisioningUpdates build
```

## Outstanding delivery gates

Actual store identities/SKUs, production ad identifiers and consent readiness, Play Games project+leaderboards, Game Center dashboard leaderboard, trusted Play Publisher credentials, real sandbox purchase/restore testing, Android upload signing, Apple distribution signing, dependency audit remediation, physical Samsung+iPhone proof, and eventual production approval. Parent owns store/ and physical testing; backend agent owns backend/. No publishing performed.

## Follow-up: physical proof, security patches, backend and iOS 27

- Implementation unit committed as `8829f9f`. Parent verified physical Samsung standalone release: hold/drag play reached game over, process remained alive. iPhone initially compiled but crashed immediately at runtime. Device `.ips` identifies `_UIApplicationEvaluateRuntimeIssueForNoSceneLifecycleAdoption`, not Firebase. iOS 27 requires UIScene for Xcode 27 binaries.
- Reused MIT `YesterdaysLemon/expo-ios-scene-lifecycle-plugin` source and license as a local config plugin because the published package peers require SDK56. Adapted its startup match to preserve Firebase's inserted initialization on SDK54. It creates the window from UIWindowScene and starts RN there, keeping AppDelegate.window and forwarding URL contexts. Fixture regression verifies startup, manifest and repeatability. Native rebuild/test remains required.
- `npm audit fix --ignore-scripts` applied compatible updates (including Expo54.0.30 ->54.0.38); total findings fell 40 ->19 and critical 5 ->0. Remaining 9 high/10 moderate include SDK/tooling issues and i18next major compatibility. This does not constitute a clean production audit. App checks and web export passed after patches; native artifacts must be rebuilt and retested.
- Backend implemented under `backend/` and deployed as isolated `evade-purchases` Worker. No existing Worker with that name was overwritten. No D1 was needed for idempotent permanent-entitlement verification. JOSE handles RS256 OAuth assertion signing; Google's API is authoritative for configured package/product/token and completed/unconsumed exact order. Five backend tests pass, including real RSA signature verification with mocked Google responses.
- Live `/health`: HTTP200 `{ok:true,service:"evade-purchases",verificationConfigured:false}`. Valid-shaped `/verify-purchase`: HTTP503 `{verified:false}`. Worker URL `https://evade-purchases.telepa.workers.dev`; version `0cc86345-9d91-4b55-876b-d6edb01b066e`. Google Play service-account secret is absent. No real purchase verification success claimed; Android app URL remains empty so it cannot charge while verification is unconfigured.
- Parent owns authenticated App Store Connect/store ownership work, store metadata and physical-device testing. No App Store or Play publishing performed here.

## Final implementation handoff

- `806045d`: compatible dependency patches plus iOS 27 scene lifecycle integration.
- `8c2d2e6`: isolated verification Worker, deployment config/tests and evidence.
- Post-patch iOS signed Release rebuild: **BUILD SUCCEEDED**. Latest artifact `/private/tmp/evade-ios-build/Build/Products/Release-iphoneos/evade.app`; parent must reinstall this newer scene-enabled build for physical retest. Earlier crash evidence applies to the preceding app binary.
- Post-patch Android arm64 standalone Release rebuild: **BUILD SUCCESSFUL in 1m35s**, 1030 tasks. Latest artifact `android/app/build/outputs/apk/release/app-release.apk`; parent must reinstall this updated dependency build to make final physical evidence exact.
- Latest `npm run check` passed. App tests: 11 passed. Backend tests: 5 passed. Web production export passed after compatible patches. Live deployed backend assertions verified HTTP200 health + `verificationConfigured:false` and HTTP503 `verified:false` for a valid-shaped test request.
- Backend remains intentionally unconfigured for real purchases. Native online leaderboard IDs and authenticated store purchase/restore proof remain missing. Existing saved local data was retained. No store publishing or cross-project data/configuration writes performed.

## Independent-review corrections (2026-12-04)

Three source-review findings reproduced with failing regressions, then corrected:

1. Native ads now run the SDK's `AdsConsent.gatherConsent()` before SDK initialization or ad loads, and continue only with `canRequestAds`. Denied/error tests prove zero initialization and zero loads. Native configuration sets delayed app measurement on both platforms; generated Info.plist/Android manifest were inspected and confirmed true.
2. IAP connection now queries current available purchases and iOS unfinished transactions after connecting, deduplicates transaction IDs, and sends them through the existing verified nonconsumable completion path. Eventless available/unfinished recovery and invalid-verification tests pass. This matches bundled OpenIAP behavior: its initialization stores unfinished transactions without emitting updates.
3. Reward-earned events only mark eligibility. The caller runs once after successful ad close; failed or unearned closes never grant. Regression checks prove zero callback calls while the ad is open, one after close and no duplicate application, preserving the continue shield's full duration after dismissal.

Verification: `npm run check` passed; app tests 16 passed; backend tests 5 passed; web export passed. Signed iPhone Release rebuild **BUILD SUCCEEDED** and Android standalone arm64 Release **BUILD SUCCESSFUL in 27s**. Artifact paths unchanged, binaries refreshed. No real ad/store sandbox transactions were available. Parent received final scoped independent review: all three fixes satisfied, no remaining must-fix findings. Reviewer checked source and did not rerun tests/native binaries; build/test proof above was produced by the implementation agent. Parent/release agent owns `store/` and `web-deploy/`; latest `dist/` frozen for web deployment.

## Claude-guided Hazard field UI (2026-12-04)

Applied the approved direction from the actual Claude critique at `/private/tmp/app-revival-proof/claude-ui-critique.txt`. Shared controls now use flat black/bone/yellow, square edges, one OFL Barlow Condensed Bold font, stable touch targets and no decorative glow/sun/halos. Main menu uses the actual three hazard shapes, a64px title, compact action row and bottom72px Play. Ambient drift respects reduced-motion settings. Game over dims the frozen field to40%, removes the duplicate HUD/panel and shows a120px score/best plus anchored Retry and accessible Menu control. Red outlines the actual killing hazard. Medium-shape rotation is now in its shared animated transform, so the live hazard and fatal outline both show the intended45-degree diamond. Collision math, retry delay, engine pacing, haptics, commerce, audio and owned cosmetic IDs/options/colors are preserved. Instructions reuse the actual enemy lifetime-color calculation.

Replaced all four Expo template assets using `assets/hazard-mark.svg` and `scripts/render-assets.sh` (existing ImageMagick). Store icon1024x1024 is RGB/opaque; splash is opaque; favicon64x64. Android foreground1024x1024 is transparent and a pixel mask assertion confirms every visible pixel lies within the central312px-radius safe circle. Black adaptive/splash backgrounds configured. Renderer assertions passed; icon visually inspected. No AI-generated art or new packages used.

Validation: required check passed; existing16 app tests and5 backend tests passed. Real browser at360x640,390x844 and1280x900 verified44px secondary controls,72px Play/Retry safe bounds, menu/shop/settings/scores navigation, first-play tutorial, hold/drag gameplay, death and retry with no uncaught errors. A separate actual-collision run reached79 points, froze the field and verified/rendered the red fatal outline. Screenshots inspected: `evade-hazard-menu-360.png`, `evade-hazard-menu-390.png`, `evade-hazard-gameover.png`, `evade-hazard-fatal-outline.png`, `evade-hazard-shop.png`, `evade-hazard-settings.png`, `evade-hazard-instructions.png` under `/private/tmp/app-revival-proof/`.

Native regeneration passed after new assets. iPhone development-signed Release build **BUILD SUCCEEDED** at `/private/tmp/evade-ios-build/Build/Products/Release-iphoneos/evade.app`; Android standalone arm64 Release **BUILD SUCCESSFUL in27s** at `android/app/build/outputs/apk/release/app-release.apk`. Updated distribution archive **ARCHIVE SUCCEEDED** at `/private/tmp/evade-hazard-store-2026-12-04/Evade.xcarchive`. Release agent owns final IPA export/proof and publishing this frozen tested `dist/`. Parent owns physical-device testing; no devices operated here. Existing backend/store credential gates remain unchanged. No store upload performed here.

## Separate Google Play upload signer and AAB (2026-12-04)

Created a separate permanent Evade upload key at `/Users/liorpollak/Web/apps/evade/.local/android-upload.jks`, alias `evade-upload`, RSA2048, self-signed certificate validity10000days. Random passwords live only in mode600 `.local/android-upload.json`; the keystore is also mode600 inside mode700 `.local/`. No credentials or key material were printed or committed. Shared Git excludes guard `.local/` and `/build/` in main/all worktrees; tracked branch `.gitignore` includes both. Main checkout remains clean.

`scripts/build-android-upload.py` reuses existing credentials, refuses incomplete/invalid signing setups, passes passwords using environment references and standard AGP `android.injected.signing.*` environment properties, and leaves generated Gradle sources untouched. Its self-check validates required credentials, file modes, RSA strength, non-debug subject, AAB ZIP structure/integrity, strict JAR signature verification against the owned key, and exact DER certificate equality. No new dependency or Gradle framework added; settings survive Expo prebuild because signing overrides are supplied at build time.

First full-ABI `:app:bundleRelease`: **BUILD SUCCESSFUL in1m27s**. Repeat build: **BUILD SUCCESSFUL in15s**; key/config inode, modification timestamp and size stayed unchanged, proving reuse without overwrite. Both runs produced the same AAB SHA. `jarsigner -verify -strict` returned0 and `jar verified`; exact bundle certificate matched the permanent upload key and was not AndroidDebug. JDK also emitted POSIX-attribute/JarInputStream manifest-order warnings for AGP's AAB layout; logs retained, no Google Play validation inferred.

- Persistent artifact: `build/android-upload/app-release.aab` (also under generated `android/app/build/outputs/bundle/release/`).
- AAB SHA256: `d8a50cef040d8b461e5cb46af5cfb562e8fee195951e1dafc3d9cc43e92c9150`.
- Public signer certificate SHA256: `dbae72bf2f3631c81a31239f6ce8323994ac67c67efbb888d2dd9dc0ab9f4c14`.
- Public signing proof: main checkout `.local/android-upload-proof.json` (mode600, no secrets).
- Logs: `/private/tmp/evade-upload-aab-build.log`, `/private/tmp/evade-upload-aab-reuse.log`.
- Existing development APK retained unchanged: SHA256 `eec8bd96b193c6381702fbd67c65d9e3848603e94ec85e7636c516bbd64f6bd6`. Existing IPA/device evidence untouched.

Rebuild from this checkout with installed JDK21/Android SDK:

```sh
JAVA_HOME=/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home ANDROID_HOME=/Users/liorpollak/Library/Android/sdk GRADLE_USER_HOME=/private/tmp/evade-gradle python3 scripts/build-android-upload.py
```

Required repository check passed. No device/UI/backend/cloud changes or Google Play upload performed. Google Play account authentication, app ownership, app-signing enrollment and store acceptance remain unverified.

## Hosting correction (2026-12-04)

Owner clarified: same personal Cloudflare account is acceptable, with separate game domains and resources. Removed `evade-game` and `evade-purchases` Workers from `telepa.workers.dev`. Replaced them with dedicated Pages project https://evade-game.pages.dev, serving the game and verification API. `/health` returned HTTP200 with verificationConfigured:false; removed host returned HTTP404. Existing signed app proof predates the requested music/shard-pack additions. Final artifacts will need rebuilding after those changes.


## Verified native consumable shards (2026-12-04)

Added the existing100/500/1500 packs to the native shop using actual localized store prices. Checkout requires native product metadata and a fresh configured-provider health response; missing provider credentials disable purchases. Products remain the existing platform SKU identifiers and still need actual store records/provider setup. No real charge or sandbox transaction is claimed.

The purchase manager binds checkout to a persisted random wallet capability, verifies the exact store transaction, writes balance plus grant ID in one serialized commerce snapshot, acknowledges durable delivery to the D1 ledger, then finishes/consumes through expo-iap. Startup and unfinished-event recovery reuse this path. Global unique receipt keys prevent cross-wallet replay; already-acknowledged grants never credit again. Google verifies package/product/token/order/account/state/quantity; Apple uses the official App Store Server Library with pinned official roots, server lookup, online signature checks, exact transaction and appAccountToken, consumable type and revocation checks.

Migrated earned shards and existing cosmetics into the same snapshot so shard spending and cosmetic ownership commit together. Reset scores/settings preserves the wallet, shard balance, grant history and cosmetics. Currency/cosmetics remain device scoped: clearing app data loses access, and finished consumables are not permanently restorable entitlements. D1 schema: `backend/schema.sql`, binding `PURCHASES_DB`. Backend deployment now uses dedicated Pages, with the former Worker deployment entry removed.

Validation: `npm run check` passed; all39 app tests and21 backend tests passed. Focused tests cover legacy migration, serialized writes, concurrent duplicate delivery, persistence/ack/finish failures, consumed-token replay, cross-wallet denial, exact verification, provider outages/config gates and atomic cosmetic spending. Provider signing tests use generated fixture keys; Apple negative tests exercise the real official verifier, while positive provider responses are mocked. Parent owns live Pages bundling/deployment, independent review, final native builds and store/provider configuration.

## Final music, purchase review and ad ownership checks (2026-12-04)

Settings now offers the original CC0 Level 1/2/3 recordings by Juhani Junkala. Selection persists; changing tracks unloads the old player, and mute/background interrupts pending playback. Nine audio regressions and real browser playback/switch/mute/reload/visibility/loop checks passed. Sources and license statements are in `assets/audio/soundtracks/README.md`.

An independent money review found checkout-correlation races: a recovered transaction could complete a later same-SKU checkout; an old native promise rejection could cancel a new checkout; and an error for another SKU could cancel the active checkout. Each was reproduced before correction and covered by a passing regression. The reviewer accepted the final fixes and found no other must-fix issue in the reviewed scope.

App startup now waits for saved purchase ownership and a successful native entitlement lookup before ad initialization. Remove-ads ownership stops active loaders and subsequent requests; consent completion after disposal cannot start ads. Focused startup/ownership checks passed. Final app suite: 42 tests passed; backend: 21 passed; Pages routing: one passed; lint/typecheck passed. Actual store charges/restores and production ad units remain untested and disabled without configuration.

Live dedicated Pages deployment `3a7d4ee5` returned HTTP200 health with both consumable providers false, and HTTP503 for wallet creation without provider credentials. The official Apple server SDK is loaded inside the request handler because its dependency initialization requires request-time randomness in workerd; the actual local nodejs_compat check passed. No custom cryptographic verifier was added.

## Balance entry for shards (2026-12-04)

The owner requested a currency-balance entry instead of pack buttons in the cosmetic shop. MainMenu and Shop now share the same44px balance button and compact native Modal sheet. It contains the actual store-priced packs and explicit Watch ad +10 choice; the cosmetic grid has its full space back. Disabled/unconfigured states stay visible without fake prices or rewards. iOS waits for Modal.onDismiss before presenting a rewarded ad; ordinary dismissal never starts one. Android uses the completed interaction callback. Two presentation regressions passed; all44 app tests and lint/typecheck passed, plus real-browser360x640 checks for both entrypoints, closing/Escape and control bounds. Billing and ledger logic are unchanged.

## Android 1.1.1 (5), 2026-12-11

The current branch builds signed release AAB and APK files for `com.liorpolak.evade`, with the same version name as iOS and a rising Android versionCode of 5. The existing upload key was reused. Its certificate SHA-256 is `dbae72bf2f3631c81a31239f6ce8323994ac67c67efbb888d2dd9dc0ab9f4c14`. The key and credentials remain in ignored `.local/android-upload.jks` and `.local/android-upload.json`, both mode 600. No key or password was committed.

- AAB: `build/android-1.1.1-build5/evade-release.aab`. SHA-256: `bc0957f881b2e348224813b7c851bc1f3d99ef26c8d2902c5640891a3660d509`.
- APK: `build/android-1.1.1-build5/evade-release.apk`. SHA-256: `4fc96ce0a8b9edb74d75788d8867c7937b24d18cd2525268390d9c0497c0ec44`.
- Gradle release bundle and APK build passed in 6m44s. Strict AAB JAR verification, APK v2 verification against the same upload certificate, ZIP integrity, standalone JavaScript bundle, packaged version/package, Firebase project and 16 KB ZIP alignment passed. AGP emitted nonfatal D8 warnings for existing Google Auth bytecode and JAR manifest-order/POSIX warnings during AAB verification. The strict verifier returned success.
- `npm run check` passed. App tests: 69 passed. Backend tests: 21 passed. Routing tests: 1 passed. No failures.
- Android loads `app-machine/google/evade/google-services.json`, whose parsed configuration matches the repository's Firebase file. The packaged Firebase project is `lior-apps`; automatic screen reporting is false. An optional plugin and runtime guards keep Android functional without Firebase when the shared file is absent.
- Android launch extras now support `--ez uitest true` and `--es rc.paywall_variant b`, including all shared validated flags. No new `ff_` keys were added. Android uses its sample AdMob app ID. Release ads stay disabled until production app and unit IDs are supplied through the documented config keys. Missing, malformed and sample IDs are covered by regressions. See `docs/android-release.md`.

The shared Android lock was acquired before phone access. The Samsung appeared after an initial USB absence. It is SM-A075F, Android 16, native 720x1600. The installed Evade is 1.0.0 (1), signed with AndroidDebug. Its certificate differs from the upload key. The prior APK was saved under the evidence directory. Android denied a local data backup with `run-as: package not debuggable: com.liorpolak.evade`. Replacing the install requires uninstalling and deleting its local game progress. Owner approval was requested before doing that. The shared lock was released while waiting for approval. At this point the new APK has not run on the phone, and no release phone screenshots or crash-log pass is claimed. `store/release-status.json` records that boundary.

No Google Play access, account creation, upload or push occurred. Android account work remaining: create the AdMob app/units and UMP message, and configure Google Play billing products plus provider credentials for live purchasing. Build logs, public signature proof, packaged metadata and source hashes are in `build/android-1.1.1-build5/`.
