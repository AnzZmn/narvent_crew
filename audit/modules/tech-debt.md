# Module: Dev tooling, dead code & tech debt

Baseline taken 2026-11-26 on the working tree (uncommitted changes included).

## Quality gates
- **`tsc --noEmit`: 60 errors.** (Corrected in Phase 6: 30 `example/`, 13 kit demo routes, 7 edge fn, 5 dead kits, 5 live.) The non-app code is (`example/` is gitignored but still included by tsconfig `**/*.ts`, the Deno edge fn in `supabase/`, and kit demo routes `expo-discover/app-files`, `expo-tabs/app`). Live-code errors:
  - `lib/supabase.ts:10`: `string|undefined` env passed to `createClient`
  - `startup/Splash.tsx:12`: no SVG module declaration (metro svg-transformer is set up, but there's no `declarations.d.ts` for `*.svg`)
  - `*.png` "cannot find module" in android-login/verify/setup (the files exist, so it's a type-declaration gap; `expo-env.d.ts` is generated/gitignored and has a malformed 2nd line)
  - `ProfileSkeleton.tsx:35` / `my-profile PaymentSettings.tsx:59`: `onBack` passed to a header that doesn't accept it
  - `profile-v2 DocumentRow.tsx:21`: unsafe index by `DocStatus|"required"|"optional"`
  - `oval-tabbar TabBar.tsx:122` (unused kit)
  - Fix: exclude `example`, `supabase/functions` and kit `app*` demo folders in tsconfig, and add `src/types/assets.d.ts`.
- **`expo lint`: 227 problems (186 errors, 41 warnings).** About 158 are `react-hooks/refs` (reading `Animated.Value` refs / `.current` during render), plus 31 unused vars, 15 `set-state-in-effect`, 8 `import/no-unresolved`, 7 `exhaustive-deps`. Hot spots: profile-v2 components (52), discover (26), my-profile (16), android-docked-tabbar (15).
  - **`reactCompiler: true` is enabled.** Components that break the rules of hooks/refs get skipped by the compiler (or worse, behave incorrectly). Most kits use legacy RN `Animated` with `useRef(new Animated.Value())`. Migrating to Reanimated shared values resolves both.

## Dead / duplicate code
| Item | Evidence | Action |
|---|---|---|
| `expo-android-setup-profile/` (880 LOC) | not imported, about 200 lines differ from `expo-setup-profile/SetupProfileAndroid` | delete after diffing |
| `expo-android-login/` | only imported (unused) in phone.tsx. `expo-login/LoginAndroid` is the live one | delete or swap |
| `expo-discover-header-tabbar/`, `expo-oval-tabbar/`, `expo-tab-transition/`, `native-nativewind/`, `reanimated/` | never imported | delete/archive |
| `expo-my-profile/` (32 files) | superseded by profile-v2. Still supplies the logo asset to Home and `TabBar` re-export to profile-v2 | move the asset, then delete |
| `expo-worker-home/components/TabBar.tsx` | unused | delete |
| `components/tabs/TabOverlay.tsx` | duplicate context, see [[profile]] | delete, fix import |
| `expo-discover/app-files/`, `expo-tabs/app/` | kit sample routes (compile errors) | delete or exclude |
| `(tabs)/(ongoing|completed|earnings|payments)` routes | orphaned / colliding, see [[navigation]] | restructure |
| `example/` | Expo template (gitignored) | delete locally |
| Per-kit copies of `theme.ts`/`useGlass`, `GradientFill`, `icons`, `PrimaryButton`, `Toast`, `Panel`, `IconTile` | 4–5 copies each | extract to `src/components/ui` + one theme |

## Cross-cutting debt
- **No data/API layer.** Every screen uses `sample*` fixtures (see [[backend]]).
- **No auth gate / session**, see [[auth]], [[navigation]].
- **Multiple overlapping domain types** (4 profile shapes, 2 trade taxonomies, string money), see [[backend]].
- **Styling is inconsistent:** NativeWind is configured (babel/metro/tailwind) but the kits use `StyleSheet` + hard-coded hex. Hard-coded copy and strings, no i18n (the user base speaks Malayalam/Hindi/Tamil, per `LANGUAGES`).
- Fonts (DM Sans/Mono) are installed but there's no `useFonts` in the root layout (check per kit).
- Errors are only `console.error`'d in many handlers. There's no error boundary and no crash reporting.
- Kit leftovers: "Copy to: app/(tabs)/…" header comments, copy-pasted layout names.
- `expo-image` is installed, but the kits use RN `Image`? (unverified)

## Dev tooling
- Render profiler: `components/RenderProfiler.tsx` (React `<Profiler>` wrapper) → `ProfilerService.ts`/`ProfilerController.ts` (collect `RenderProfileEntry`, POST to a local HTTP server) → `scripts/profiler-server.mjs` (node http, writes `profiles/render-profile.csv`), `scripts/profiler-cli.mjs`. `package.json` scripts: `profiler`, `profiler:server`.
  - The uncommitted diff **removed** `<RenderProfiler id="root">` and the inline `Profiler` hook from `(app)/_layout.tsx`, so the profiler is currently unmounted.
  - **The Android `usesCleartextTraffic=true` plugin in `app.config.ts` is most likely there for this local HTTP profiler.** Restrict it to dev builds (env-gated plugin) before production.
  - `profiles/render-profile.csv` is tracked in git (generated data), so it should be gitignored.
- `scripts/init_expo_mac.zsh`: machine-setup script (not reviewed).

## Security / repo hygiene
- `.env` is in git history (`3968bee`): rotate the key(s). The Android keystore `.jks` is in the project root (gitignored, but back it up).
- `src/lib/` and `supabase/` are untracked.
- Hard-coded support phone/email in settings `pages.ts` (fine, but centralise).
