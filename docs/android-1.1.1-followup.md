# Android 1.1.1 follow-up verification

Base: `a6d6ec6`, branch `feat/shared-analytics-remote-config`. Checked 2026-12-11.

## Samsung: stopped before installation

Acquired `~/Web/app-machine/.android.lock` after waiting and retrying individual `mkdir` commands. Pulled the currently installed base APK from Samsung `R9ZL50GXW9W`, package `com.liorpolak.evade`; `dumpsys package` reported version 1.0.0 / versionCode 1 and signature hash `51ed3f60`.

Copied the upload-signed release APK to `build/android-followup/evade-device.apk` and signed only that copy with `~/.android/debug.keystore`, alias `androiddebugkey`. `apksigner verify --print-certs` reported:

| APK | Certificate SHA-256 |
| --- | --- |
| Freshly pulled installed APK | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` |
| Re-signed device copy | `c7bf8b7b26d2852682a435b03596825efe885a94a24f36de9e6348d1b9c11a36` |

These certificates differ. Per the owner's stop condition, no installation, uninstall, data clear, phone launch, phone walkthrough, Android Maestro run, Android screenshots, or runtime logcat verification followed. Released our lock with `rmdir`. A matching original signing key is needed before resuming the in-place upgrade; do not uninstall to bypass this blocker.

The original upload artifacts remain unchanged:

| Artifact | File SHA-256 |
| --- | --- |
| `build/android-1.1.1-build5/evade-release.apk` | `4fc96ce0a8b9edb74d75788d8867c7937b24d18cd2525268390d9c0497c0ec44` |
| `build/android-1.1.1-build5/evade-release.aab` | `bc0957f881b2e348224813b7c851bc1f3d99ef26c8d2902c5640891a3660d509` |

## Shared Maestro suite

Maestro 2.13.0. All four flows use `${APP_ID}`, RN `testID` selectors, condition-based waits, and `clearState: false`. The smoke launch sets ephemeral `uitest` and rating overrides. UI-test audio is silent, ads/consent are skipped, and the tutorial preference is not rewritten. The iOS Expo plugin bridges bare Maestro arguments into temporary registered UserDefaults; Android uses the existing intent-extras bridge.

`make e2e-ios` builds and installs a Release iOS Simulator app with `xcrun simctl`, then runs smoke, core-flow, settings, and paywall. The simulator is selected by `IOS_SIMULATOR_ID`; its default is the local iPhone 18 Pro simulator. No physical iPhone was used.

The iOS Simulator suite passed 4/4: menu launch; start/touch/end a real run, numeric result and return to menu; settings/restore visibility; paywall purchase/restore/legal links visibility and close. Live checkout, restored entitlements and opening external legal pages were not exercised. Missing store prices are shown as unavailable, with checkout disabled; no fake prices or purchase grants are injected.

Maestro writes screenshots inside each result directory. The collector copies the four captures to:

- `store/screenshots/en-US/01-menu.png`
- `store/screenshots/en-US/02-play.png` (ready to touch/start)
- `store/screenshots/en-US/03-results.png`
- `store/screenshots/en-US/04-settings.png`

`make e2e-android` takes the shared lock, runs the identical YAML on the Samsung without clearing state, collects captures under `store/screenshots/android/`, and releases its lock. It assumes an instrumented build signed with the installed certificate has already been installed safely. It was not run in this session due to the signing mismatch.

## Source checks

`make check`: Biome plus AST checks for forbidden casts, explicit any, non-null assertions and unreasoned suppressions; strict TypeScript with unchecked index access; Knip; 68 app tests; 21 backend tests. Zero source lint errors or warnings. The backend and its tests are JavaScript: they receive Biome/AST checks, syntax checks and runtime tests; this is not a claim of checked-JavaScript type coverage.

Functions are limited to 50 lines, cognitive complexity to 15 and parameters to 6. Dead modules/dependencies were removed. Knip's explicit source entries cover exports loaded by the CJS VM test harness; its single dependency exception is `@expo/ngrok`, loaded dynamically by Expo's `--tunnel` command. Node's unused experimental browser-storage API is disabled in the Node test runner; source modules declare ESM so backend tests can import the shared TypeScript catalog without module-type warnings.

Lefthook replaces Husky: staged format/lint and gitleaks plus the required `npm run check` before commit; `make check` before push. Generated native/third-party code remains outside source lint scope. Xcode's Pods still emit upstream build warnings.

No Rust core work, upload, push or account creation was performed.
