# Module: Backend & data (Supabase, data models, integrations)

**Status:** The Supabase client exists but the app makes **zero live calls**. There's no schema or migrations in the repo, and the remote DB is paused.

## Supabase projects (from MCP, 2026-11-26)
| Project | Ref | Region | Status | Relation |
|---|---|---|---|---|
| NarventDB | `cyeztc…` | ap-south-1 | **INACTIVE (paused)** | `.env` `EXPO_PUBLIC_SUPABASE_URL` points here |
| AnzZmn's Project | `vaxeyc…` | ap-northeast-1 | active | not referenced by the app |
The schema hasn't been inspected because the project is paused. Restoring it is the owner's call. **Pending:** restore → `list_tables(verbose)` + `get_advisors(security)`.

## Client: `src/lib/supabase.ts` (untracked)
- `createClient(EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_KEY)`. Auth storage = `localStorage` from `expo-sqlite/localStorage/install` (SQLite-backed, the officially supported Expo pattern), with `persistSession`, `autoRefreshToken`, and `detectSessionInUrl:false`. Imports `react-native-url-polyfill/auto`.
- **Bug:** the AppState listener calls `stopAutoRefresh()` on both `active` and background, so tokens never auto-refresh after the first background. Fix: `startAutoRefresh()` when active.
- Env vars are typed `string|undefined` and passed without a guard (TS strict may complain, and there's no runtime error if they're missing).
- The session tokens are stored in plain SQLite (not SecureStore). That's acceptable for Supabase, but worth noting.

## Usage map
| Caller | Call | State |
|---|---|---|
| `(tabs)/index.tsx` | `from("workers").select("*").limit(1)` | commented-out connectivity test |
| anything else | — | none: no auth, no storage, no RPC |
Only one table name is known: **`workers`**.

## Edge function: `send-whatsapp-otp` (untracked)
See [[auth]]. Auth "Send SMS" hook → Meta WhatsApp Cloud API. `deno.json` imports `@supabase/functions-js` and `@supabase/server` (both unused by `index.ts`, which only imports `standardwebhooks` from esm.sh). Secrets: `SEND_SMS_HOOK_SECRET`, `META_WA_*`.

## Other external integrations
- `ifsc.razorpay.com` (public IFSC lookup, from the client) — [[profile]]
- Maps: Google (Android key) / Apple (iOS); `Linking` deep links for directions and contact — [[discover]], [[settings]]
- Mock / missing: UPI verification + penny-drop (needs a payout provider server-side), document upload (Storage), chatbot backend, push notifications.

## Implied domain model (from client types, needs a DB design)
| Entity | Source types | Notes |
|---|---|---|
| Worker / profile | onboarding `ProfileData`, profile-v2 `ProfileData`/`Personal`/`Address`/`Education`, my-profile `ProfileData`, settings `SettingsUser` | **4 overlapping shapes**. `nuId` worker ID |
| Skills | `SkillsData`, `WorkEntry` | trade taxonomy conflicts with `Job.trade` |
| KYC document | `DocumentItem`, `DocumentUpload`, onboarding Aadhaar | PII. Status none/review/verified implies an admin review workflow |
| Bank/payout | `BankDetails` (bank \| upi) | sensitive |
| Job | discover `Job`, `Trade`, `PayUnit`, client{} | needs geo (PostGIS) for "near you" |
| Availability / booking | `TimeSlot`, `Booking` | |
| Work assignment | worker-home `OngoingWork`, `CompletedWork` | not linked to Booking |
| Payment / payout | `Payment`, `PaymentEntry`, `PaymentBreakdown`, `PayoutStatus` | amounts as formatted strings |
| Performance / rating / activity | `WorkerHomeData.performance/rating`, `ActivityNote`, `DayPayout` | derived/aggregates |
| Chat | `ChatItem` | bot only |

## Recommendations (for later phases)
1. Restore NarventDB (or choose a project), then version the schema as migrations in `supabase/migrations/`.
2. Generate types (`supabase gen types`) and map them to the kit types in one `src/lib/api/` layer (fetchers for `useTabData`, plus `onSave*`/`onBook` handlers).
3. Commit `src/lib/` and `supabase/` (currently untracked).
