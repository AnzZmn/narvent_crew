# Narvent tabs: expo-router

The Home ↔ Profile tab bar, rendered once for both tabs.

```
TabOverlay.tsx           hides the bar while a detail screen is open
SwipeTabs.tsx            swipe left/right to switch tabs
```

The routes that use these live in `src/app/(app)/(tabs)/`. The tab slide comes from `tab-carousel`.

Each tab loads its data through `tab-loading` (`useTabData` + `TabLoadGate`) and shows `HomeSkeleton` / `ProfileSkeleton` until it arrives. See `tab-loading/README.md`.

## Why `router.push` in `onTabChange` lagged

- Every `push` added a new screen to the stack. It mounted a whole new page (blur views, SVGs, QR images) on every tap, and the stack kept growing.
- Each screen had its own tab bar. The highlight spring started on the old screen, then the new screen replaced it mid-animation and showed a new bar that started from scratch.

## What this setup changes

- Both tabs stay mounted (`lazy: false`), so switching only toggles visibility.
- One `TabBar` lives in the layout, so its spring runs uninterrupted.
- `hideTabBar` stops the flows drawing their own bar.
- `onOverlayChange` hides the shared bar while a detail screen or Settings is open.

If you keep your own stack instead, use `router.navigate('/profile')` rather than `push`. It reuses the existing screen instead of stacking a new one.

## Swipe between tabs

`SwipeTabs` wraps each tab screen. Swipe left on Home → Profile, swipe right on Profile → Home. A swipe counts at 60px of travel or a quick flick (500px/s), and it runs the same transition as tapping the bar.

- Only horizontal drags are claimed (`activeOffsetX ±20`, `failOffsetY ±14`), so vertical scrolling is unaffected.
- Swiping is off while a detail or Settings screen is open.
- Needs `react-native-gesture-handler` and `react-native-reanimated` (`npx expo install` both), and the root layout wrapped in `<GestureHandlerRootView style={{flex: 1}}>`.
- Horizontal scroll views inside a tab still scroll; the swipe only fires where nothing else claims the drag.
