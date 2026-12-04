# Evade delivery evidence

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
