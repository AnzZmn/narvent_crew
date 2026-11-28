# Module: Settings

**Status:** UI complete. The pages are static content plus editable fields. Logout, save and notifications aren't wired up.

## Files
- Mounted from [[worker-home]] (`(tabs)/index.tsx`) via `SettingsCarousel`. There's no route of its own; the Home screen's menu opens it.
- Kit: `components/export/expo-settings/` (19 files): `SettingsCarousel.tsx` (slides Settings over its children, RN `Animated` with a bezier curve, `onTransitionEnd`), `Settings.tsx` (list, handles Android back), `SettingsDetail.tsx` (renders `Block[]`), `pages.ts` (content), `components/BlockView.tsx` (block renderer), `types.ts`, `theme.ts` (`useGlass`)

## Structure
- `ACCOUNT_ROWS` / `ABOUT_ROWS` → `SettingsPageId = profile|payment|docs|about|terms|privacy|contact`
- Each `SettingsPage {title, blocks: Block[]}`. The block types are `hero | meta | text | row(status Verified/Pending) | field(key,label,value,keyboardType) | note | button`. This is a small data-driven page DSL.
- `pages` prop merges over `samplePages`. `user` defaults to `sampleUser`.
- `SettingsDetail` gathers `field` values → `onSave(id, values)`.
- Contact page: `tel:`, `wa.me/` and `mailto:` links (hard-coded support numbers/email in `pages.ts`).

## Contract (`SettingsProps`, minus `onBack`/`active` when used via the carousel)
`user?, pages?, onOpenPage?(id) → return true to intercept, onSave?(id, values), notificationsOn?, onToggleNotifications?, onLogout?, version?, logo?, variant?, onPageChange?`

## Issues
- HomeTab passes only `onLogout: noop`, `onSave: noop` and `logo`. The user is always `sampleUser`, the version isn't passed, and notifications are an uncontrolled local toggle (no push setup, `expo-notifications` isn't installed).
- The profile, payment and docs pages **duplicate [[profile]]** (profile-v2 BankPage/DocumentsPage) using a different model (`Block` fields keyed by string). There are two edit paths for the same data. Consider `onOpenPage` → route to profile-v2 pages instead.
- Legal text (terms/privacy) is hard-coded in `pages.ts`, so changing it means shipping an app update.
- Logout will need `supabase.auth.signOut()` + an auth-gate redirect (see [[auth]], [[navigation]]).
