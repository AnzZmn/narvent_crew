# design-sync notes — Narvent Discover

Scope: `src/components/discover` only (user's choice, 2026-11-28). Artifact: "Narvent Design System" (see artifact.json).

## How the build works

- This repo is an Expo / React Native app with no web `dist/`. `.design-sync/web-build/build.mjs` (cfg.buildCmd) builds one:
  - It compiles `web-build/entry.ts` with esbuild (`react-native` → `react-native-web`, `.web.*` resolved first, React external) into `.design-sync/.cache/web-dist/index.js`.
  - It emits `.d.ts` with the repo's TypeScript (`tsc`, declarations only).
  - It writes the `package.json` the converter reads (`narvent-discover`, global `NarventDiscover`).
  - Run it before the converter on every sync. It needs esbuild staged in `.ds-sync/node_modules`.
- **Which components ship** is decided by `web-build/entry.ts` (plus the `componentSrcMap` pins; see Scope below). `JobMap`, `JobMarker`, `UserLocationMarker` and `DiscoverFlow` are excluded because react-native-maps has no web build.
- **Tokens:** `tokens.css` is generated from the live `C` object in `src/components/ui/theme.ts` (as `--nv-<kebab-name>`). Edit the theme, not the CSS. The radius and font tokens are hard-coded in build.mjs.
- **Stacking fix:** the generated CSS adds `svg { position: relative; }`. react-native-svg renders a bare `<svg>`, which an earlier absolutely positioned `GradientFill`/`BlurView` sibling paints over on the web (the `BookingConfirmed` check mark and the glass `LocateButton` icon were hidden). Inline styles still win, so `GradientFill`'s own absolute svg is unaffected.
- **Fonts:** `DiscoverHeader` names `DMSans_400Regular` and similar by expo-google-fonts family name. On the web those fell back to serif. `fonts.css` (via `cfg.extraFonts`) maps those exact names to the `.ttf` files in `node_modules/@expo-google-fonts/*`. Note that the app itself never calls `useFonts`, so on device these faces fall back to the system font. The artifact shows the intended DM Sans.
- **Provider:** `SafeAreaProvider` (re-exported from react-native-safe-area-context) with fixed `initialMetrics`, configured in `cfg.provider`. `componentSrcMap.SafeAreaProvider: null` keeps it from being listed as a DS component.
- **Render check browser:** the system Chromium, via `DS_CHROMIUM_PATH=/usr/sbin/chromium` (Arch). Only the `playwright` npm package is installed in `.ds-sync/`; no browser download.

## Previews

- All 26 components have authored previews in `.design-sync/previews/`.
- They use plain DOM wrappers with `--nv-*` tokens for layout glue. Never import `react-native` in a preview: it would bundle native RN.
- Dates are pinned with `buildDays(n, new Date(2026, 9, 3))`, and slot lists are hand-written. `buildDays()` with no date and `demoAvailability` depend on today, which would make renders (and grades) change daily.
- Card overrides: `JobDetails` and `JobSheet` are single-card with tall viewports. Wide stories use `cardMode: column`.

## Known render warns

- `JobSheet` (Open) and `Toast` (Error) capture blank in `package-capture`. Capture freezes the clock (`page.clock.setFixedTime`), so their `Animated` entrance never advances past frame 0. Both were verified in a real-time Chromium screenshot (sheet + pinned button; toast pill). This is expected, not a regression.

## Re-sync risks

- `web-build/entry.ts` hard-codes paths into `src/components/discover`. A moved or renamed component breaks the build, and a new one is silently left out until it's added there.
- The svg stacking rule and the DM Sans mapping live in build.mjs. If the components stop using the `DMSans_*` names, or gain other faces (e.g. `DMSans_600SemiBold` usage elsewhere), update `FACES`.
- React: the repo is on React 19.2. The converter vendors it (the artifact's page supplies 18). react-native-web 0.21 was fine with it in Chromium.
- The `tsc` declaration emit uses the repo tsconfig with `customConditions: []`. Type errors are reported but don't block emit.

## Scope: discover + profile-v2 (profile added 2026-11-28)

- One repo = one artifact, so Profile was added to the same design system. Bundle global renamed `NarventDiscover` → `Narvent`; `pkg` (and the previews' import) is `narvent`.
- Name clashes: only the clashing profile exports get a prefix (user's call): `ProfilePrimaryButton`, `ProfileToast`, `ProfileIconTile`, `ProfileVariantContext` (and `ProfileColors`, `ProfileStat` type). Profile's own `Icon` is NOT exported: Discover's `Icon` has the same props/defaults (+fill/viewBox); profile paths ship as `PROFILE_PATHS`. `ProfileFlow`'s tab bar comes from expo-my-profile; it isn't exported.
- 2026-11-28: shared code merged into `src/components/ui` (one theme, one `VariantContext`, one icon set, one PrimaryButton/Toast/IconTile/Toggle/ScreenBackground). The `Profile*` names are kept as aliases of the shared components so previews keep working; dropping them is a later decision. Token renames: Discover's `glassSoft`/`glassEdge` are now `glassTint`/`glassEdgeStrong` (`--nv-glass-tint`, `--nv-glass-edge-strong`); profile's are plain `--nv-glass-soft`/`--nv-glass-edge`, so the `--nv-profile-*` tokens are gone.
- `cfg.srcDir` is now `src/components` (parent of `ui/` and `export/`), so EVERY component is pinned in `cfg.componentSrcMap` (generated from entry.ts). Many folders under export/ share names (Card, TextField, PrimaryButton…), so fuzzy-find would pick the wrong file. Add a new component to entry.ts AND to componentSrcMap.
- Groups follow folders: `ui` (shared primitives, theme, icons, tabbar), `discover`, `profile-v2`, `pages`.
- Tokens: build.mjs merges the profile `C` palette. Keys Discover lacks join as `--nv-<name>`. Same key, different value (glassSoft, glassEdge) → `--nv-profile-<name>`.
- Authored profile previews (24): IdentityCard, CompletionCard, Card, TextField, FieldGrid, FieldCell, Segmented, Toggle, SkillTag, SelectChip, DashedChip, SoftPill, ProfilePrimaryButton, OutlineButton, WorkCard, WorkTimeline, DocumentRow, DocProgress, PageHeader, ManageRow, PhotoRing, SkillsSummary, BackArrow, ProfileIconTile. The other profile components (pages, sheets, ProfileScreen/Flow, Stepper, PhotoSlot, InfoNote, SectionTitle, HeaderAction, SkillsEmpty/Section, WorkForm, UploadSheet, QrSheet, ScreenBackground, SlidePage, BottomSheet, ProfileToast) are on floor cards, authorable on any later sync.
- Preview gotchas found while grading:
  - `Segmented`'s thumb animates from index 0, so a frozen-clock capture shows the thumb at 0 while the label at `index` is violet. Previews use `index={0}`.
  - `DashedChip` renders its own "+".
  - Rows (`DocumentRow`, `ManageRow`, `FieldCell`) need `Card style={{ paddingHorizontal: 14 }}`, as in the real pages. A DOM wrapper div collapses their width.
- Afterwards: the Discover loading-skeleton canvas (https://claude.ai/artifact/JYW4N2SidoGKvxXdaKnV8w) still uses `NarventDiscover.*` from its installed copy. Update it to `Narvent.*` when it's next touched.
- Status 2026-11-28: the Discover + Profile build is verified (verdict ok, 50 authored previews graded good, 19 floor cards) but NOT yet published. The user paused before the send because of their usage limit. Next run: re-stage the scripts, rebuild, anchor, run the driver (grades carry forward), plan, publish. The live artifact still holds the Discover-only build under `NarventDiscover`.
