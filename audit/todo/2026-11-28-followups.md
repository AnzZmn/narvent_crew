---
title: Follow-ups from the 2026-11-28 cleanup
generated: 2026-11-28
sources: [audit/journal/2026-11-28.md, audit/progress.md (Phase 7)]
tags: [audit, todo, navigation, performance, ios, cleanup, design-sync]
---

# Follow-ups from 2026-11-28

What's left after Phase 7 (cleanup, shared `components/ui/`, flattening `export/`, the iOS tab detach patch). Ordered by priority. Context: [[journal/2026-11-28]], [[progress]].

## P0: iOS tab switch, Discover still shows through

**Symptom:** after leaving Discover for Profile or Home, Discover stays visible for a few seconds and then vanishes. It doesn't happen every time.

The detach patch (`b5e8c28`, on `fix/ios-tab-detach`) fixed tabs on the left never being switched off. What's left looks like a delayed or stalled slide.

### Measure first (cheapest first)
- [ ] Open the developer menu, turn on **Perf Monitor**, and switch from Discover to Profile and from Discover to Home. Note whether the **JS** or the **UI** frame rate drops.
- [ ] Repeat in a release build: `bunx expo run:ios --configuration Release`. If the bug is gone, it's mostly debug-build slowness.
- [ ] Temporarily set `refetchOnFocus: false` in `(tabs)/index.tsx` and `(tabs)/profile.tsx` and retest.
- [ ] Temporarily replace the `MapView` in `discover/components/JobMap.tsx` with a plain `View` and retest.
- [ ] If still unclear, record a trace in Xcode Instruments (Time Profiler + Core Animation) during a switch.

### Likely fixes (pick based on what the measurements show)
- [ ] **Delay the reload until the slide ends.** Start the `refetchOnFocus` reload on `transitionEnd`, not on focus. Don't show the skeleton cover when data is already on screen; show a quiet refresh instead. Files: `tab-loading/useTabData.ts`, `tab-loading/TabLoadGate.tsx`.
- [ ] **Pause Discover when it's hidden.** Stop the `UserLocationMarker` ripple loops when the tab is blurred (`useIsFocused`), and consider hiding the `MapView` after the slide out. Files: `discover/components/UserLocationMarker.tsx`, `discover/components/JobMap.tsx`.
- [ ] **Narrow the detach patch.** Only switch off Discover, and keep Home and Profile attached, so their ~27 `BlurView` surfaces aren't rebuilt on every visit. Alternative: port upstream `@react-navigation/bottom-tabs` 7.20's `lastUpdate.animating` logic, which also makes `shouldFreeze` work. File: `patches/expo-router@57.0.28.patch`.
- [ ] **Make hidden tabs freeze.** `shouldFreeze` compares an animated value to `STATE_INACTIVE`, so it's never true. Fix it in the patch, or freeze manually with `useIsFocused`.
- [ ] **Use fewer blurs.** Use tinted fills instead of `BlurView` on cards that sit on the opaque `ScreenBackground`. Keep blur only over moving content (the map, the tab bar). Files: `profile-v2/components/Card.tsx`, `worker-home/components/Surface.tsx`.

### Then
- [ ] Verify on an iPhone and open a PR for `fix/ios-tab-detach` (with the fixes above, or as is).
- [ ] Report the left-side detach bug to Expo Router, since its bundled `BottomTabView` differs from upstream.

## P1: Repo and tooling
- [ ] **Track design-sync's build sources.** `.design-sync/web-build/` is excluded by the generic `web-build/` rule in `.gitignore`. Add `!.design-sync/web-build/` and commit `entry.ts` and `build.mjs`, which hold today's path changes.
- [ ] Run `/design-sync` so the renamed tokens (`--nv-glass-tint`, `--nv-glass-edge-strong`) and the removed `--nv-profile-*` tokens reach the design system.
- [ ] Add `supabase/functions` (Deno) and `example/` to `tsconfig.json` `exclude`, so `tsc` reports only app errors. Or delete `example/` if it's no longer needed (it's gitignored).
- [ ] Delete or rebase the stale branch `fix/discover-hide-carousel-on-sheet`; its commits are already on `main`.
- [ ] Update the 2026-11-26 audit notes (`audit/inventory.md`, `audit/modules/*.md`) and the Obsidian vault to the new `src/components/<kit>` paths. The mapping is in [[progress#7.3 Folder layout: old → new]].

## P1: Remaining type errors
- [ ] `profile-v2/components/DocumentRow.tsx:20`: TS7053, the status map doesn't cover every `DocStatus`.
- [ ] `startup/Splash.tsx:12`: no type declaration for `*.svg` imports (add a `declarations.d.ts`, or check the svg transformer setup).
- [ ] `lib/supabase.ts:10`: `EXPO_PUBLIC_SUPABASE_*` is typed `string | undefined`. Guard it or assert it (part of P0-2 in the roadmap).

## P2: Code cleanup leftovers
- [ ] Unused variables in `discover/DiscoverFlow.tsx`: `setHeaderH` (L124), `onFilter` (L150), `subtitle` (L235), `trades` (L240). These are left over from the removed `DiscoverHeader`. Either remove them, or bring the header back if it's wanted.
- [ ] `src/app/(app)/(tabs)/(payments)/index.tsx:85`: the local `emptyPaymentsDetailProps` is unused, and it duplicates the one exported from `worker-home/details/PaymentsDetail.sample.tsx`.
- [ ] `android-verify/VerifyNumberAndroid.tsx:21`: `ImageBackground` is imported but no longer used, since its block was removed on 2026-11-28.
- [ ] `discover/components/DiscoverHeader.tsx` is reachable only from design-sync. Decide whether to keep it.
- [ ] `Avatar` shows `"AZ"` for every worker. Pass real initials from profile data.
- [ ] The `Profile*` aliases in `.design-sync/web-build/entry.ts` (`ProfilePrimaryButton`, `ProfileToast`, `ProfileIconTile`, `ProfileVariantContext`, `ProfileColors`, `PROFILE_PATHS`) duplicate the shared components. Drop them once the design system no longer needs the old names.
- [ ] Lint: 86 errors and 11 warnings remain. Triage them by rule.

## P2: Unused assets (candidates; check before deleting)
Not referenced in `src/`, `app.config.ts` or `app.json`:
- `assets/images/Frame 418.png`, `NarventSVG.svg`, `logo-glow.png`, `tutorial-web.png`, `Untitled(6)/meter.svg`
- `assets/images/Onboarding/`: `Big Shoes Chatting.{png,svg}`, `SCREEN- 1…4.svg`, `chevron-down.png`
- `assets/images/tabIcons/`: `explore*.png`, `home*.png`
- Expo template leftovers: `expo-badge.png`, `expo-badge-white.png`, `expo-logo.png`, `react-logo*.png`, `splash-icon.png`
- `assets/expo.icon/` is probably used as a folder by the iOS icon config. Check before deleting.

## P2: Config
- [ ] `app.config.ts`: `withCleartextTraffic` sets `android:usesCleartextTraffic="true"` for all builds. Limit it to development, or remove it (see `08 - Security Audit`).
