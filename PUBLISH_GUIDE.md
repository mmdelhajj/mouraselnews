# Mourasel News — Publish guide (step by step)

App: **مراسل نيوز / Mourasel News**
Bundle ID / package: **`com.mouraselnews.app`**  ·  Apple Team: **XBFQG26XPT**
Privacy Policy (live): **https://mouraselnews.com/app-privacy.html**
Listing text: see `STORE_LISTING.md`

There are 2 jobs that need YOUR accounts:
- **A. Firebase** → turns ON breaking-news push.
- **B. Store submission** → puts the app on the App Store + Google Play.

---

## A. Firebase (push notifications)

### A1. Create the project
1. Go to https://console.firebase.google.com → **Add project** → name it `Mourasel News` → create (you can skip Google Analytics).

### A2. Add the Android app
1. In the project, click **Add app → Android**.
2. Package name: `com.mouraselnews.app` → Register.
3. **Download `google-services.json`.**  ← send me this file.

### A3. Add the iOS app
1. **Add app → iOS (Apple)**.
2. Bundle ID: `com.mouraselnews.app` → Register.
3. **Download `GoogleService-Info.plist`.**  ← send me this file.

### A4. APNs key (so iOS push works)
1. Apple Developer → https://developer.apple.com/account/resources/authkeys/list → **+** (new key).
2. Name it `Mourasel Push`, tick **Apple Push Notifications service (APNs)** → Continue → Register.
3. **Download the `.p8` file** and note the **Key ID** (and your Team ID = XBFQG26XPT).
4. In Firebase → Project settings → **Cloud Messaging** → iOS app → **APNs Authentication Key** → Upload the `.p8` + Key ID + Team ID.

### A5. Server key (so our server can send)
1. Firebase → Project settings → **Service accounts** → **Generate new private key** → downloads a JSON.
2. **Send me that JSON** — I'll place it at `/home/mouraselnews/fcm-service-account.json` and set the 3-minute cron.

### What to send me for push
- `google-services.json`
- `GoogleService-Info.plist`
- the service-account `.json`
Then I drop them in, rebuild, and we test a real breaking-news push together.

---

## B. Store submission

### B0. Build the release files (on your Mac — local, no cloud)
```bash
cd ~/development/mourasel-news-app
npx expo prebuild --clean        # regenerates ios/ and android/ with all config

# iOS: open in Xcode, set your team (XBFQG26XPT), Product ▸ Archive ▸ Distribute App
open ios/*.xcworkspace

# Android (AAB for Play):
cd android && ./gradlew bundleRelease
#   output: android/app/build/outputs/bundle/release/app-release.aab
```
> Android needs a signing keystore (you already have keystores under `~/development/keystores` for your other apps — reuse the same pattern or make a new one for this package).

### B1. Apple — App Store Connect
1. https://appstoreconnect.apple.com → **Apps → +** → New App.
   - Platform iOS · Name **مراسل نيوز** · Primary language Arabic · Bundle ID `com.mouraselnews.app` · SKU `mouraselnews`.
2. Fill listing from `STORE_LISTING.md` (description, keywords, promo, support URL, **Privacy Policy URL** above).
3. **App Privacy** questionnaire: you collect "Device ID / push token" (for notifications) and "User content" (comments) — both **not used for tracking**.
4. Screenshots: 6.7" + 6.5" iPhone (capture in the simulator: Home light, Home dark, an article, categories).
5. Upload the build via Xcode Organizer (the Archive). Pick it under the version → **Submit for Review**.

### B2. Google — Play Console
1. https://play.google.com/console → **Create app** → name **مراسل نيوز**, Arabic, App, Free.
2. Upload the **`.aab`** under **Production → Create release**.
3. Store listing: short + full description from `STORE_LISTING.md`, icon (512×512), feature graphic (1024×500), phone screenshots (≥2).
4. **Data safety** form: push token + comments, not shared/sold.
5. Set content rating + target audience → **Send for review**.

---

## Quick status
- App code: ✅ done (push code, bookmarks, dark mode, related, comments, deep links, font-size, skeletons, About, privacy).
- Privacy policy: ✅ live.
- Push delivery: ⏳ waiting on A2/A3/A5 files from you.
- Store records + builds: ⏳ your accounts (B).
