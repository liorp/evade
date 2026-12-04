# Evade release verification — 2026-12-04

The redesigned game runs on the connected Samsung SM-A075F (Android 16) and iPhone 17 Pro Max (iOS 27.2.1). Physical evidence is retained locally in `build/evidence/physical/` and excluded from Git.

Evade: standalone Android hold/drag run reached 21 points and Retry; signed iPhone UI test passed menu, instructions, hold/drag, release and Retry (13.693 seconds, zero failures). Lint/typecheck, 16 app tests and 5 purchase-verifier tests passed.

App Store distribution IPA exported and signature verified. Dedicated production upload signing keys were created separately for each Android app, with credentials retained only in ignored local files. Artifact details are in `release-status.json`; signing alone does not prove store ownership.

No App Store/Google Play upload, review submission or release succeeded. App Store Connect rejected upload because the configured bundle has no app record. Store access/product configuration, live purchase/restore and production ads remain unverified. Support email is deliberately unset at the owner's request; public policies/support pages and questionnaires must be completed before submission.

Evade retains 19 dependency audit findings (9 high, 10 moderate); do not treat it as a clean security audit.
