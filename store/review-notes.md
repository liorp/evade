# App Review notes: Evade: Dodge the Shapes 1.0.0 (build 8)

The text below the line is the Notes field in App Review Information (App Store Connect app 6846003344). It answers items 2 to 7 of Apple's Guideline 2.1 information request. Under 3600 characters.

---

Evade 1.0.0 (build 8). Answers to the Guideline 2.1 information request.

2. Purpose and audience
Evade is an arcade game for casual players. The player holds a finger on the screen and drags to dodge shapes that fly in from the edges. Most runs last under a minute. Each run earns a score and diamonds. Diamonds buy cosmetic items in the Shop: colors, shapes, trails, glows and themes.

3. Setup and access
No login is needed. The app works as a guest. Optional Google sign-in in Settings syncs progress across devices; account deletion is in Settings under Account and deletes remote Evade data and the Firebase account while keeping local data.
First launch: a short tutorial (Skip is available). No tracking or ad consent prompts appear at launch. After the first completed run, an explanation screen introduces ad preferences before Google's consent form (where required) and the App Tracking Transparency prompt. Declining changes no features.
Main menu: Play, Shop, Scores, How to, Settings.
Play: touch and drag to move. Lifting the finger ends the run. After a run ends, "Watch Ad to Continue" offers an optional rewarded ad when loaded.
Shop: tap an item to buy it with diamonds.
Diamond packs: tap the diamond balance on the main menu or Shop. The sheet lists "100 Diamonds", "500 Diamonds" and "1500 Diamonds" with App Store prices.
Remove Ads: Settings, Purchases, "Remove Ads". The sheet shows Remove Ads with its price, Restore Purchases, Privacy and Terms. Restore Purchases is also in Settings.
Game Center: "Game services" in Settings is optional. On Scores, "Online leaderboard" opens the High Score leaderboard (com.liorpolak.evade.highscore). Local high scores work offline.
Settings: audio, controls, Shake to send feedback, optional Account sign-in and deletion, Purchases, and About (version, build, commit, copyright, evade@liorp.dev, Privacy, Terms, licenses).
Ads: a full-screen ad can show after a run from the third completed run and second session on, at most every 90 seconds and 8 times a day.

4. External services
- RevenueCat with Apple In-App Purchase: products, purchases and restore.
- Google AdMob with Google User Messaging Platform (UMP): ads and the consent form.
- Apple App Tracking Transparency: the tracking prompt.
- Firebase Analytics, Remote Config, Auth and Cloud Firestore: usage events, settings, and optional account sync.
- Apple Game Center: optional sign-in and High Score leaderboard (com.liorpolak.evade.highscore).
The app has no custom backend of its own and no AI service.

5. Regional differences
The game works the same in every region with no locale gates. Google's consent form shows only where required, such as the EEA and UK. The app is in English.

6. Regulated industry and third-party material
Evade is a game outside any regulated industry. Diamonds buy cosmetics at fixed prices and cannot be cashed out, traded or sent. There are no random paid items.
Third-party material: three music tracks by Juhani Junkala (CC0) and Barlow Condensed font (SIL Open Font License). Sound effects and artwork are original.

7. In-App Purchases (US prices)
Product IDs start with com.liorpolak.evade.
- Remove Ads (.removeads), non-consumable, $2.99. Turns off all ads.
- 100 Diamonds (.diamonds100), consumable, $0.99. Adds 100 diamonds.
- 500 Diamonds (.diamonds500), consumable, $3.99. Adds 500 diamonds.
- 1500 Diamonds (.diamonds1500), consumable, $9.99. Adds 1500 diamonds.
Free: the whole game, scores and the tutorial. Every run earns diamonds, so each cosmetic can be earned through play.
