# Module: Navigation shell

**Status:** Tabs work. Route tree has structural problems: auth bypass, route-group collisions, partial swipe.

## Route tree (Expo Router, `src/app`)
```
_layout.tsx        Root: SplashScreen.preventAutoHide → (stub init) → <StartupAnimation 2.5s> → SafeAreaProvider + Stack(headerless)
index.tsx          <Redirect "/(app)/(tabs)">          ← unconditional
(auth)/            Stack: phone → otp                  [[auth]]
(onboarding)/      Stack: profile_setup                [[onboarding]]
(app)/_layout      GestureHandlerRootView + Stack
  (tabs)/_layout   Tabs (custom tabBar): index · discover · profile
    index.tsx      Home        [[worker-home]]
    discover.tsx   Discover    [[discover]]
    profile.tsx    Profile     [[profile]]
    (ongoing)/  (completed)/  (earnings)/  (payments)/(details)/   ← group-only folders, each with index.tsx
```

## Tab bar
- `tabBar` render prop: iOS → `expo-discover/tabbar/TabBar` (floating pill, 200×58), Android → `expo-android-docked-tabbar/TabBarAndroid` (docked M3 style, labels Home/Discover/Profile).
- `Tab = 'home'|'discover'|'profile'`. ROUTE/TAB maps convert between tab id and route name (`home`↔`index`). Unknown route names fall back to `home`.
- Bar bottom offset = `max(insets.bottom,10)+14` (duplicated as a magic number in DiscoverFlow).
- Returns `null` while the overlay flag is true.
- `lazy:false` + `backBehavior:"history"` + `useCarouselTabTransition()` (horizontal slide by window width, 'fade' 180ms when Reduce Motion is on).

## Overlay context (`expo-tabs/TabOverlay.tsx`)
- `TabOverlayContext` (setter) + `TabOverlayOpenContext` (bool), provided in the tabs layout.
- Screens call `useTabOverlay()(true)` when an in-screen detail/Settings view opens → the bar hides and `SwipeTabs` turns off.
- Duplicate: `components/tabs/TabOverlay.tsx` creates a separate, never-provided context. It is imported by profile-v2 `SkillsPage` (see [[profile]]).

## SwipeTabs (`expo-tabs/SwipeTabs.tsx`)
- Pan gesture (60px or 500px/s) → `navigation.navigate(next/prev)`. `ORDER = ['index','profile']`.
- **Bug:** `discover` is missing from ORDER, so swiping from Home jumps straight to Profile, and Discover isn't swipeable (by design, because of the map?).
- Uses `runOnJS` from reanimated (deprecated in Reanimated 4 in favour of `scheduleOnRN` from worklets, so verify).

## Startup
- `components/startup/Splash.tsx`: an SVG splash + 3 animated dots, then a fixed `setTimeout(2500)` → `onComplete`. It's purely cosmetic, so there's always a 2.5s delay.
- The `initializeApp()` body is a placeholder (restoreSession/loadFonts/initializeStorage are commented out). **Fonts (DM Sans/Mono) are never loaded here** (check whether the kits load them).

## Issues
1. **Auth gate missing:** no session check, `index` always goes to tabs. Needed: a session from Supabase (`getSession` + `onAuthStateChange`) → `Stack.Protected` guards or redirect logic in the root layout.
2. **Route collisions:** `(tabs)/(ongoing)/index.tsx`, `(completed)/index.tsx`, `(earnings)/index.tsx`, `(payments)/index.tsx` all resolve to the URL `/` (groups add no segment) and clash with `(tabs)/index.tsx`. They're also auto-registered as extra Tabs children (not in `Tabs.Screen` list). The only nav into them is `(payments)/index` → push `/(app)/(tabs)/(payments)/(details)`. Nothing navigates *to* `(payments)`. In practice the details are rendered **inside** `WorkerHomeFlow` instead, so these route files look orphaned or experimental. Fix: rename to real segments (`ongoing/`, `payments/[id]`) under `(app)` Stack, or delete them.
3. `(ongoing)/_layout.tsx` and the others are named `TabsLayout` (copy-paste).
4. `(tabs)/_layout.tsx` header comment says "Copy to: app/(tabs)/_layout.tsx" (leftover from the kit).
5. Fixed 2.5s splash, even on warm start.
6. No deep-link handling beyond the default scheme `narventcrew`.
