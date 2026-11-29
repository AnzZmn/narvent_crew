# Audit Progress

Phase 1 — Inventory: ✅ `audit/inventory.md`
Phase 2 — Module analysis (`audit/modules/`): ✅ complete

| # | Module | File | Status |
|---|---|---|---|
| 1 | Auth (phone/OTP + WhatsApp hook) | modules/auth.md | ✅ |
| 2 | Navigation shell (root, tabs, overlay, transitions, splash) | modules/navigation.md | ✅ |
| 3 | Onboarding / profile setup | modules/onboarding.md | ✅ |
| 4 | Worker home, earnings, payments, work details | modules/worker-home.md | ✅ |
| 5 | Discover / jobs / booking | modules/discover.md | ✅ |
| 6 | Profile v2 / KYC / bank | modules/profile.md | ✅ |
| 7 | Settings | modules/settings.md | ✅ |
| 8 | Backend & data (Supabase client, schema, models) | modules/backend.md | ✅ (remote schema pending: NarventDB paused) |
| 9 | Dev tooling, dead code, tech debt (+ tsc/lint baseline) | modules/tech-debt.md | ✅ |

Phase 5 — Status, roadmap, debt, security: ✅ complete
- Renamed + rewrote (links updated vault-wide, old names kept as aliases): `09 - Project Status`, `06 - Development Roadmap`, `07 - Technical Debt`, `08 - Security Audit`
- Status: features classified Implemented / Partial / Scaffolded / Planned / Unverified
- Roadmap: P0-1…P0-6, P1-1…P1-8, P2-1…P2-9, P3 list; each with reason/status/deps/notes/files/done-when; mermaid dependency graph; independent vs backend vs config tasks
- Debt: 9 categories, confirmed vs potential, evidence/impact/priority/action mapped to roadmap IDs
- Security: 9 areas, confirmed / potential / unverified + open-risk table
- Verified during Phase 5: `runOnJS` not deprecated in Reanimated 4.5 (re-export from worklets); no tests/CI/error boundary; unused deps (`expo-image`, `animejs`, `@expo/ui`, `expo-glass-effect`, `expo-symbols`, `expo-device`); edge fn 500 body generic, 400 echoes err.message
- **Next task:** P0-4 Auth session + route guard (incl. P0-2 client fix); prerequisites P0-1 commit/rotate, P0-3 active Supabase project

Phase 6 — Final validation: ✅ complete. Status: **Ready with limitations**
- Report: vault `NarventCrew/Audit/Final Validation.md` (linked from the hub); 49 notes, 0 broken links/anchors, 0 orphans, secret scan clean
- Corrected: tsc split (5 live errors, not ~23); the Android login `[6-9]` claim (it came from the dead copy); animejs usage in the inventory; added Key dependencies + icon/experiments config to Development Setup; Feature Index breadcrumbs on feature notes
- Limitations: DB schema unknown (NarventDB paused); snapshot includes uncommitted changes; edge fn/Meta/EAS/expo-doctor unverified; mermaid not rendered here

## Open items carried forward
- Remote schema: restore NarventDB (`cyeztc…`, INACTIVE), then list tables + security advisors.
- Unverified: edge fn deploy and hook enablement; `scripts/init_expo_mac.zsh`.

Phase 3 — Obsidian knowledge base: ✅ complete
- Vault: `~/Projects/Obsidian/NarventApp/NarventApp/NarventCrew/` (48 notes; hub = `NarventCrew.md`)
- Root: NarventCrew (overview/MOC), Architecture, Development Setup, Source File Map, Project Status, Roadmap, Technical Debt, Security Review
- `Features/`: Feature Index + 6 features (Auth, Onboarding, Worker Home, Discover and Booking, Profile and KYC, Settings)
- `Screens/`: Screens and Routes + 7 screen notes (incl. Orphan Detail Routes)
- `Components/`: Components Index + 7 kit notes (worker-home, discover, profile-v2, settings, setup-profile, Auth UI, Navigation Shell); dead kits listed in index only
- `Reference/`: Hooks, Services, APIs and Integrations
- `Data Models/`: index + 6 models (Worker Profile, Skills, KYC Document, Bank and Payout, Job and Booking, Work and Payments)
- `Workflows/`: index + 6 workflows (Login and OTP w/ mermaid, Onboarding, Find and Book a Job, Track Earnings and Payments, Manage Profile and KYC, Tab Navigation and Overlay)
- All notes: YAML frontmatter (`type`, `tags`, `updated`, + `route`/`path`/`source`/`status`), wikilinks by note title
- Resolved during Phase 3: DM Sans fonts referenced but never loaded; `expo-image` unused (RN `Image` in 6 files)

Phase 4 — Knowledge graph strengthening: ✅ complete
- Every non-hub note now has a `## Related` section with typed links (screens ↔ features ↔ kits ↔ hooks/services ↔ models ↔ workflows); indexes/reference notes carry `↑ [[NarventCrew]]` breadcrumbs
- Hub links to all indexes, all 6 features, all reference/planning notes (0 → 15 inbound)
- Screens link navigation destinations (Phone → OTP → Profile Setup → Home ↔ Discover ↔ Profile)
- Data models link related entities (worker ↔ skills/KYC/payout; job → booking → work → payout)
- Mermaid: 1 → 10 diagrams (hub system map, architecture route tree, lifecycle, ER diagram, onboarding, find-and-book, tab overlay, earnings, profile persist, login sequence)
- Verification: 48 notes, 0 broken links, 0 orphans; relationship matrix checked by script
- Intentionally not linked (no real relationship): Onboarding/Auth UI → Hooks; Tab overlay workflow → Services/models; Skills → Services; Orphan routes → Services

Phase 7 — Code cleanup and shared UI (2026-11-28): ✅ complete. The iOS tab-switch bug is only partly fixed.
- Journal: `audit/journal/2026-11-28.md`. Follow-ups: `audit/todo/2026-11-28-followups.md`

## Phase 7 — Code cleanup and shared UI (2026-11-28)

### Commits
| Commit | Branch | Summary |
|---|---|---|
| `4d2543f` | main | Hide the job carousel while the job details sheet is open |
| `85553cb` | main | Fix stale selected state on the day/time pills in the job sheet |
| `ed34e4d` | main | Tab loading skeletons (`tab-loading/`), Supabase client, map marker fixes |
| `80002aa` | main | Audit notes (`audit/`) and design-sync config |
| `47a0ad3` | main | Remove dead code, merge shared UI into `components/ui/`, flatten `components/export/` |
| `b5e8c28` | `fix/ios-tab-detach` (pushed, no PR) | Patch Expo Router's tab detach logic; remove `SwipeTabs` from Discover |

`main` was fast-forwarded from `f88fc3a` to `47a0ad3`. The branch `fix/discover-hide-carousel-on-sheet` is now behind `main`.

### 7.1 Dead code removed
- **Folders:**
  - `export/expo-discover-header-tabbar`, `export/expo-oval-tabbar`, `export/expo-tab-transition`
  - `export/native-nativewind`, `export/expo-android-login`, `export/expo-android-setup-profile`
  - `export/expo-my-profile` (v1 profile, replaced by profile-v2)
  - `expo-discover/app-files/`, `expo-tabs/app/`
- **Files:**
  - `expo-tabs/tabTransition.ts`, the old `expo-tabs/TabOverlay.tsx`, `worker-home/components/ChatFab.tsx`
  - the profiler set: `src/components/ProfilerController.ts`, `ProfilerService.ts`, `RenderProfiler.tsx`, `scripts/profiler-cli.mjs`, `scripts/profiler-server.mjs`, `profiles/`, and the package.json `profiler*` scripts
  - `login-illustration.png`
- **Duplicate assets:** each kit's own `arrow-texture.png` → `assets/images/arrow-texture.png`, and `narvent-mark.png` → `assets/images/narvent-mark.png`.
- **Unused imports:** stripped in all app and kit files, driven by tsc TS6133.

### 7.2 Shared UI: `src/components/ui/`
Merged from the per-kit copies. Each file follows the live (route-reachable) copy.

| File | Notes |
|---|---|
| `theme.ts` | `Variant`, one `VariantContext`, `useGlass`, merged `C` palette (94 tokens, 0 value changes), `BG`, `GLASS_BG`, `HEADER_FADE`, `SHEET_BG`, `FAMILY`, `MONO`, `font()`, `GAP`, `EASE`, `SLIDE_MS` 420, `CAROUSEL_SLIDE_MS` 500, `DETAIL_MS` 280 |
| `icons.tsx` | One `PATHS` map (Settings' phone and pin kept as `phoneAlt` and `pinAlt`), `Icon`, `BackArrow`, `Chevron`, worker-home glyphs |
| `GradientFill.tsx`, `ScreenBackground.tsx` | `ScreenBackground` is always opaque and takes a `gradient` prop (Settings passes `GLASS_BG`) |
| `PrimaryButton.tsx` | Props: `height`, `fontSize`, `loading`, `icon` (Discover passes 42 / 13.5) |
| `IconTile.tsx` | Props: `size`, `iconSize`, `radius`, `flatColor` |
| `Toast.tsx` | Discover's translucent pill, with an `offset` prop (Discover passes 118) |
| `Toggle.tsx` | Spring animation; renders without a `Pressable` when there's no `onChange` |
| `DetailHeader.tsx` | Settings passes `paddingTop: 8` |
| `Avatar.tsx` | Takes an `initials` prop, defaulting to `"AZ"` |
| `tabbar/TabBar.tsx`, `tabbar/TabIcons.tsx` | Moved from discover; used by the tabs layout, ProfileFlow and WorkerHome |
| `index.ts`, `README.md` | Barrel export and docs |

Colour names that clashed between kits and were renamed:
- `body` → `bodyNeutral` (worker-home, #444444)
- `star` → `starYellow` (worker-home, #FFEE00)
- `glassSoft` → `glassTint` (discover)
- `glassEdge` → `glassEdgeStrong` (discover)
- Settings: `divider` → `hair`, `SLIDE_MS` → `CAROUSEL_SLIDE_MS`

Kit-specific icon maps stay in their kits: `discover/tradeIcons.ts` and `profile-v2/catalog.ts` (`MISSING_ICONS`). `ProfileSkeleton` was rebuilt from profile-v2 components.

Design-sync:
- Tokens are generated from `ui/theme`.
- The `--nv-profile-*` tokens are gone.
- `--nv-glass-tint` and `--nv-glass-edge-strong` take effect with the next `/design-sync` run.
- The `Profile*` names in the entry file are kept as aliases of the shared components.

### 7.3 Folder layout: old → new
The audit notes from 2026-11-26 use the old paths. `components/export/` no longer exists.

| Old (`src/components/export/…`) | New (`src/components/…`) |
|---|---|
| `expo-android-docked-tabbar` | `android-docked-tabbar` |
| `expo-android-verify` | `android-verify` |
| `expo-discover` | `discover` |
| `expo-login` | `login` |
| `expo-profile-v2` | `profile-v2` |
| `expo-settings` | `settings` |
| `expo-setup-profile` | `setup-profile` |
| `expo-tab-carousel` | `tab-carousel` |
| `expo-tab-loading` | `tab-loading` |
| `expo-tabs` | `tabs` |
| `expo-verify` | `verify` |
| `expo-worker-home` | `worker-home` |
| `reanimated` | `reanimated` |
| shared copies in each kit | `ui` |

Moves were done with `git mv`, so file history is kept. Imports use `@/components/<kit>`; inside kits, `ui` is imported by relative path because the design-sync esbuild build has no `@/` alias.

### 7.4 iOS tab-switch bug (partly fixed)
- **Symptom:** after leaving Discover, the Discover map stays visible on Profile or Home.
- **Cause 1, fixed in `b5e8c28`:**
  - `expo-router/build/react-navigation/bottom-tabs/views/BottomTabView.js` mapped transition progress `[0, 1-ε, 1]` to "inactive" only at `+1`, with `extrapolate: 'extend'`.
  - The carousel transition puts tabs on the left at `−1`, so they were never detached.
  - The patch (`patches/expo-router@57.0.28.patch`, listed in `patchedDependencies`) maps `[-1, -1+ε, 0, 1-ε, 1]` to `[inactive, visible, visible, visible, inactive]` with `clamp`.
  - Separately, `SwipeTabs` was removed from `(tabs)/discover.tsx`, so drags on the map and carousel no longer switch tabs.
- **Still open:** Discover shows for a few seconds and then vanishes, intermittently. Most likely the slide is delayed by JS or UI-thread load during the switch. Suspects:
  - `refetchOnFocus` skeleton covers on Home and Profile
  - about 27 `BlurView` surfaces, now rebuilt on every visit because of the patch
  - MapKit plus the ripple loops that never stop
  - hidden tabs never freeze (`shouldFreeze` compares an animated value to a number)
  - a debug build

  Plan in `audit/todo/2026-11-28-followups.md`.

### 7.5 Verification (end of day)
- **`tsc`:** 3 live app errors, unchanged:
  - `profile-v2/components/DocumentRow.tsx` TS7053
  - `startup/Splash.tsx` svg module types
  - `lib/supabase.ts` env typing

  Also reported, but not app code: `example/` (gitignored) and `supabase/functions/send-whatsapp-otp` (Deno).
- **Lint:** 97 problems (86 errors, 11 warnings). It was 149 at the start of the day; the 2026-11-26 baseline was 186 errors and 41 warnings.
- **Reachability:** 184 files reachable from `src/app`. Unreachable: `discover/components/DiscoverHeader.tsx` (design-sync only) and `src/lib/supabase.ts` (not wired in).
- **Builds:** `expo export` succeeds for Android and iOS. The design-sync web build writes `.design-sync/.cache/web-dist`.
- **Not verified:** on-device iOS behaviour after `b5e8c28`, and performance numbers.

## Checkpoint log
- 2026-11-26: Phase 1 inventory.
- 2026-11-26: Phase 2 all 9 modules. Baseline: tsc 60 errors, lint 186 errors / 41 warnings.
- 2026-11-26: Phase 3 Obsidian vault generated (48 notes).
- 2026-11-26: Phase 4 graph strengthened (0 broken, 0 orphans, 10 mermaid).
- 2026-11-26: Phase 5 status/roadmap/debt/security notes; next task = P0-4.
- 2026-11-26: Phase 6 validation, Ready with limitations.
- 2026-11-28: Phase 7. Dead code removed, shared `components/ui/`, `export/` flattened (`47a0ad3` on main). Lint 149 → 97.
- 2026-11-28: iOS tab detach patch (`b5e8c28`, `fix/ios-tab-detach`). Tab-switch bleed still intermittent; performance follow-ups in todo.
