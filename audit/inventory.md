---
title: Inventory
phase: 1
generated: 2026-11-26
tags: [audit, inventory]
---

# NarventCrew — Phase 1 Inventory

A gig-worker mobile app ("Crew"), India-focused (₹, IFSC/UPI, WhatsApp OTP). Workers can find nearby jobs, book time slots, track their earnings and payments, and manage a profile with KYC documents and bank details.
Scope: inventory only. The deep analysis per module happens in later phases. See [[#Next phases]].

## 1. Stack

| Area | Choice |
|---|---|
| Runtime | Expo SDK **57** (`expo ~57.0.30`), RN 0.86.3, React 19.2.3, TS ~6.0 strict |
| Package manager | Bun (`bun.lock`). Use `bunx` |
| Routing | expo-router ~57 (`typedRoutes`, `reactCompiler` experiments on) |
| Styling | NativeWind 4 + Tailwind 3 (`global.css`). Most components actually use `StyleSheet` |
| Animation | Reanimated 4.5 + worklets, gesture-handler, animejs (installed, never imported; verified in Phase 5) |
| UI natives | `@expo/ui`, expo-glass-effect, expo-blur, expo-symbols, react-native-svg (+ svg transformer) |
| Maps/location | react-native-maps 1.27, expo-location |
| Backend | Supabase (`@supabase/supabase-js` 2.119) + one Deno edge function |
| Local storage | expo-sqlite (`localStorage` polyfill used as the Supabase auth store) |
| Fonts | DM Sans, DM Mono (expo-google-fonts) |

## 2. Entry points & config

- `package.json` → `main: expo-router/entry`
- `app.config.ts`: name/slug `NarventCrew`, scheme `narventcrew`, bundle/package `com.narvent.narventcrew`, EAS projectId set. Custom inline plugin `withCleartextTraffic` sets Android `usesCleartextTraffic=true`. Plugins: expo-sqlite, expo-router, expo-splash-screen (#7D69FF), datetimepicker, expo-location, react-native-maps (Android key from env), expo-build-properties (iOS `enableSceneSupport`).
- Permissions: location only (when-in-use / coarse+fine).
- `eas.json`: profiles `development` (dev client, internal), `preview` (internal), `production` (autoIncrement). Remote app versioning.
- `metro.config.js`: SVG-as-component + NativeWind.
- `tsconfig.json`: aliases `@/*` → `src/*`, `@/assets/*` → `assets/*`.
- `ios/` and `android/` are present but gitignored (CNG output). Don't edit them.

## 3. Environment variable names (values not recorded)

| Name | Used by |
|---|---|
| `EXPO_PUBLIC_SUPABASE_URL` | `src/lib/supabase.ts` |
| `EXPO_PUBLIC_SUPABASE_KEY` | `src/lib/supabase.ts` (publishable key) |
| `MAPS_ANDROID_API_KEY` | `app.config.ts` → react-native-maps |
| `SEND_SMS_HOOK_SECRET` | edge fn (Supabase secret) |
| `META_WA_PHONE_NUMBER_ID`, `META_WA_SYSTEM_TOKEN`, `META_WA_TEMPLATE_NAME` | edge fn (Supabase secrets) |

## 4. Directory map (excl. node_modules, .git, ios, android, .expo)

```
NarventCrew/
├─ src/
│  ├─ app/            # 20 route files (Expo Router)
│  ├─ components/
│  │  ├─ export/      # 21 self-contained UI "kits" (~230 files, most of the code)
│  │  ├─ startup/Splash.tsx
│  │  ├─ tabs/TabOverlay.tsx           # duplicate of export/expo-tabs/TabOverlay
│  │  └─ Profiler{Controller,Service}.ts, RenderProfiler.tsx  # dev render profiler
│  └─ lib/supabase.ts  # (untracked)
├─ supabase/           # (untracked) config.toml + functions/send-whatsapp-otp
├─ scripts/            # profiler-server.mjs, profiler-cli.mjs, init_expo_mac.zsh
├─ profiles/render-profile.csv   # profiler output (tracked)
├─ example/            # Expo template sample (gitignored, ignore)
└─ assets/             # icons, splash, onboarding, tab icons, expo.icon
```
Size: about 25k LOC of TS/TSX/MD in `src/` + `supabase/`.

## 5. Routes (`src/app`)

| Route file | Screen / component | Notes |
|---|---|---|
| `_layout.tsx` | Root `Stack` + `StartupAnimation` (Splash) | `initializeApp()` is a stub: session restore, fonts and storage are commented out |
| `index.tsx` | `<Redirect href="/(app)/(tabs)">` | **Skips auth and onboarding entirely** |
| `(auth)/phone.tsx` | `expo-login` (iOS) / `expo-android-login` | → push `/otp?phone=` |
| `(auth)/otp.tsx` | `expo-verify` (iOS) / `expo-android-verify` | → replace `/(onboarding)/profile_setup`. No real OTP call |
| `(onboarding)/profile_setup.tsx` | `expo-setup-profile` | → replace `/(app)/(tabs)` |
| `(app)/_layout.tsx` | Stack in GestureHandlerRootView | |
| `(app)/(tabs)/_layout.tsx` | `Tabs` with custom bar: `expo-discover` TabBar (iOS) / `TabBarAndroid` | Tabs: index·discover·profile. Carousel transition, overlay hides bar |
| `(tabs)/index.tsx` | `WorkerHomeFlow` + `SettingsCarousel` in `SwipeTabs` | `useTabData` with sample data. Supabase test query on `workers` is commented out |
| `(tabs)/discover.tsx` | `DiscoverFlow` | Map + jobs from `SAMPLE_JOBS` |
| `(tabs)/profile.tsx` | `ProfileFlow` (profile-v2) | `sampleProfile` |
| `(tabs)/(ongoing)/index.tsx` | `OngoingWorkDetail` | sample |
| `(tabs)/(completed)/index.tsx` | `CompletedWorksDetail` | sample |
| `(tabs)/(earnings)/index.tsx` | `EarningsDetail` | sample |
| `(tabs)/(payments)/index.tsx` | `PaymentsDetail` | inline sample array |
| `(tabs)/(payments)/(details)/index.tsx` | `PaymentBreakdownDetail` | sample |

The group-only folders `(ongoing)`, `(completed)` and so on inside `(tabs)` need verifying. Expo Router may treat them as extra tab routes or as hidden routes. They aren't declared in `Tabs.Screen`.

## 6. Component kits (`src/components/export/*`)

Each kit is a self-contained module with its own `theme.ts`, `GradientFill`, `icons`, and `README`. A lot of primitives are duplicated across kits.

| Kit | Files | Used by | Domain |
|---|---|---|---|
| expo-worker-home | 45 | home + all detail routes | Dashboard: earnings, payments, ongoing/completed work, performance, chatbot |
| expo-discover | 45 | discover, tabs layout | Job map, carousel, sheet, slot picker, booking. Hook `useUserLocation` |
| expo-profile-v2 | 50 | profile | Profile, skills, documents, bank/UPI. **Only `services/` layer** |
| expo-my-profile | 32 | home (and discover app-files) | Older profile kit (superseded by v2?) |
| expo-settings | 19 | home | Settings carousel/pages |
| expo-setup-profile | 4 | onboarding | iOS + Android setup forms (~900 LOC each) |
| expo-login / expo-android-login | 4/2 | auth/phone | |
| expo-verify / expo-android-verify | 3/2 | auth/otp | |
| expo-tabs | 7 | tabs | `SwipeTabs`, `TabOverlay` context (`useTabOverlay`, `useTabOverlayOpen`) |
| expo-tab-carousel | 2 | tabs layout | `useCarouselTabTransition` |
| expo-tab-loading | 6 | home, profile | `useTabData`, skeletons, `TabLoadGate` |
| expo-android-docked-tabbar | 2 | tabs layout | Android tab bar |
| **Unused:** expo-android-setup-profile, expo-discover-header-tabbar, expo-oval-tabbar, expo-tab-transition, native-nativewind, reanimated | | — | Dead or alternative variants |
| `expo-discover/app-files/` | | — | Kit's sample route files (not live routes) |

## 7. Hooks

`useTabData` (tab-loading), `useUserLocation` (discover), `useCarouselTabTransition`, `useTabTransition` (unused kit), `useTabOverlay` / `useTabOverlayOpen` (two copies), `useLoginMetrics` (unused kit), and `useGlass` (re-declared in 5 themes).

## 8. Services / APIs / integrations

| Integration | Where | Status |
|---|---|---|
| Supabase client | `src/lib/supabase.ts` | Configured. **Not called anywhere live** |
| Supabase Auth SMS hook → WhatsApp | `supabase/functions/send-whatsapp-otp` (Standard Webhooks verify → Meta Graph API v21 template message). `verify_jwt=false` | Written, deploy state unknown. The app never calls `signInWithOtp` |
| IFSC lookup | `profileServices.lookupIfsc` → `ifsc.razorpay.com` | Real (public API) |
| UPI verify | `profileServices.verifyUpi` | **MOCK** |
| Document photo pick | `profileServices.pickDocumentPhoto` | **MOCK** (expo-image-picker is installed but not wired up) |
| Maps / location | react-native-maps + expo-location | Live (device location) |
| Render profiler | `components/Profiler*` + `scripts/profiler-*.mjs` | Dev tool, not mounted in the app |

## 9. Data models (TS types, no DB schema in repo)

- `expo-discover/types.ts`: Trade, LatLng, PayUnit, **Job**, Day, TimeSlot, **Booking**
- `expo-worker-home/types.ts`: Stat, OngoingWork, Payment, PayoutStatus, PaymentBreakdown, PaymentEntry, ActivityNote, DayPayout, ChatItem, WorkerDetailsData, CompletedWork, **WorkerHomeData**
- `expo-profile-v2/types.ts`: Personal, Address, Education, PayoutMode, AccountType, BankDetails, DocStatus, DocumentItem, DocumentUpload, ToolsAnswer, …
- `expo-my-profile/types.ts`, `expo-settings/types.ts`: overlap with profile-v2
- DB: only one known table reference, `workers` (commented out). There are no migrations in `supabase/`. The schema is in the remote project and hasn't been inspected yet.

## 10. State management

There's no global store. State is local `useState`, with React context only for the tab overlay. Data comes from `sample*` fixtures passed as props. Auth state isn't wired up.

## 11. Flagged early (verify in later phases)

- **Security:** `.env` was committed in `3968bee` and removed in `7e4e7b3`, so it's still in git history. Rotate whatever key it held. `@anaszamanpa__NarventCrew.jks` (an Android keystore) is in the project root. It's gitignored, but keep a backup outside the repo.
- **Bug:** in `lib/supabase.ts`, the AppState handler calls `stopAutoRefresh()` in both branches. It should call `startAutoRefresh()` when the app becomes active.
- Android cleartext traffic is enabled globally.
- Auth/onboarding flow can't be reached: the root redirect goes straight to tabs, and there's no session gate.
- All screens run on sample data. There are no live backend reads or writes.
- Two TabOverlay implementations, two profile kits (my-profile vs profile-v2), six unused kits, and per-kit duplicated theme/primitives.
- Uncommitted work: `lib/`, `supabase/`, edits to tabs/discover/profile/layouts, and dependency bumps.

## Next phases

Phase 2 onwards, one note per module: Auth, Onboarding, Home/Earnings, Discover/Booking, Profile/KYC, Settings, Navigation shell, Backend (Supabase schema via MCP), Tech debt. Each one links back here.
