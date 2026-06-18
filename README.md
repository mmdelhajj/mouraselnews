# مراسل نيوز — Mourasel News app

React Native (Expo SDK 56) mobile app for **mouraselnews.com**. Arabic, RTL, white theme with brand purple `#7a26c1`.

## What it does
- **Home** — breaking-news ticker + latest articles (pull-to-refresh, infinite scroll)
- **Categories** — all menu/home categories → articles per category
- **Article** — hero image, title, summary, full HTML body (rendered in a WebView with RTL styling), share button
- **Search** — full-text search

## Data source
Read-only JSON API on the live site (added in the CMS, `app/Controllers/ApiController.php`):

| Endpoint | Returns |
|---|---|
| `GET /api/latest?page=N` | latest posts (15/page) |
| `GET /api/breaking` | breaking news |
| `GET /api/categories` | categories |
| `GET /api/category/{name_slug}?page=N` | posts in a category |
| `GET /api/post/{id}` | full article (with HTML `content`) |
| `GET /api/search?q=...&page=N` | search results |

Base URL is set in `src/api.ts` (`SITE`). Image fields are relative paths — `mediaUrl()` prepends the domain.

## Run locally (simulator / device)
```bash
cd ~/development/mourasel-news-app
npm install
npx expo start          # then press i (iOS sim) or a (Android), or scan with Expo Go
```
> RTL: the UI forces RTL (`I18nManager.forceRTL`). On an LTR-locale device the very first launch may need one relaunch to fully mirror; Arabic-locale devices are RTL immediately.

## Build for the stores (local, no cloud CI)
Same local pipeline you use for ProxRad/MES. Generate native projects first:
```bash
npx expo prebuild --clean         # creates ios/ and android/
```
**iOS:**
```bash
cd ios && pod install && cd ..
# open ios/*.xcworkspace in Xcode, or archive headless with xcodebuild + your dist cert/profile
```
**Android:**
```bash
cd android && ./gradlew assembleRelease   # or bundleRelease for an .aab
```
Bundle ID / package: **`com.mouraselnews.app`** (both platforms).

## Branding assets
- `assets/logo.png` — original site logo (used in the home header)
- `assets/icon.png` — app icon (white star mark on purple), generated from the logo
- `assets/splash-icon.png` — splash (purple wordmark on white)
- Android adaptive icon: `assets/android-icon-*.png` (purple background)

## Phase 2 — push notifications for breaking news (not yet wired)
The `/api/breaking` endpoint already exists. To deliver push:
1. Add `expo-notifications`, register the device token.
2. On the server, when an editor marks a post **breaking**, send a push (Expo Push API or FCM/APNs) to subscribed tokens.
3. Needs an FCM server key (Android) + APNs key (iOS) — same Apple team used for ProxRad/MES.

## Project layout
```
App.tsx                 # RTL + navigation root
src/api.ts              # API client, types, image/time helpers
src/theme.ts            # brand colors/spacing
src/usePagedPosts.ts    # infinite-scroll + refresh hook
src/navigation/         # bottom tabs + stack (logo header)
src/components/         # PostCard, BreakingTicker, States
src/screens/            # Home, Categories, Category, Article, Search
```
