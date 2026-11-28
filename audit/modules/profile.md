# Module: Profile v2 (identity, personal/address/education, skills, bank/UPI, KYC documents)

**Status:** A rich UI with a clean service/callback contract. Save callbacks only `console.log`. 2 of 3 services are mocks.

## Files
- Route: `src/app/(app)/(tabs)/profile.tsx` (ProfileTab)
- Kit: `components/export/expo-profile-v2/` (50 files)
  - `ProfileFlow.tsx` (orchestrator, page router + persist/toast), `ProfileScreen.tsx` (main screen: IdentityCard, PhotoRing, CompletionCard, 4 Segmented tabs)
  - `pages/`: `SkillsPage`, `BankPage` (346 LOC), `DocumentsPage`
  - `services/profileServices.ts`: `ProfileServices` interface + `defaultServices`
  - `catalog.ts` (TRADES, SUGGESTIONS, LANGUAGES, TOOLS, EMPTY_SKILLS), `profileRows.ts` (PROFILE_TABS, `maskAccount`, `docStatusLabel`), `sampleData.ts`, `types.ts`
  - `components/`: BottomSheet & SlidePage (Android BackHandler), UploadSheet, QrSheet, Work{Card,Form,Timeline}, Skills*, FieldGrid/FieldCell, TextField, Toggle, Segmented, Stepper, etc.
- `index.ts` re-exports `TabBar` from `../expo-my-profile` (a cross-kit dependency, see [[tech-debt]])

## Composition
`SwipeTabs(tab="profile") → TabLoadGate(ProfileSkeleton) → ProfileFlow(hideTabBar, onOverlayChange=setOverlay, onSave*=console.log)`

## ProfileFlow
- Local state: `profile` (seeded from `data`), `tab`, `draft: EditDraft|null` (edit mode for Personal/Address/Education), `page: skills|bank|documents|null`, `qr`, `toast`.
- `onOverlayChange(page !== null || qr)` hides the tab bar.
- `persist(fn, value, apply, okMsg)`: awaits the callback, and **only applies the local update if it succeeds**. Otherwise it shows the toast "Couldn't save". This is a good pattern for wiring up the backend.
- `services = {...defaultServices, ...props.services}`.
- Callbacks: `onSaveProfile(EditDraft)`, `onSaveSkills(SkillsData)`, `onSaveBank(BankDetails)`, `onUploadDocument(DocumentUpload)`, `onAddMissing(id)`, `onEditPhoto`, `onCopyId(nuId)`, `rateQr` image, `onTabChange`, `onBack`.

## Services
| Service | Impl | Used in |
|---|---|---|
| `lookupIfsc(ifsc)` | **Real**, `GET https://ifsc.razorpay.com/{ifsc}` (public, 404 → null) | BankPage (after `IFSC_RE` passes) |
| `verifyUpi(vpa)` | **MOCK** (700ms delay, always returns a hard-coded name). Needs a server-side payout provider (Razorpay X / Cashfree) | BankPage |
| `pickDocumentPhoto(docId, side)` | **MOCK** (`mock://side_id.jpg`). expo-image-picker is installed (and used in [[onboarding]]) | DocumentsPage → UploadSheet |
Regexes: `IFSC_RE = /^[A-Z]{4}0[A-Z0-9]{6}$/`, `UPI_RE = /^[\w.-]{2,}@[a-zA-Z]{2,}$/`. BankPage copy promises a "₹1 penny-drop" verification, which doesn't exist.

## Data model (`types.ts`)
- `ProfileData {name, initials, photoUri?, nuId, verified, workDone 0–1, rating, jobs, personal, address, education, bank, documents[], skills|null, completion{total, missing: MissingItem[]}}`
- `Personal {fullName, dob, gender, phone, email, …}`, `Address {line, city, pin, district, state, …}`, `Education` (about 15 fields, studying vs. passed variants)
- `BankDetails {mode: bank|upi, holder, accountNumber, ifsc, bankName?, branch?, accountType: Savings|Current, upi, upiVerified, upiName?}`
- `DocumentItem {id, name, number?, status: none|review|verified, required, hasBack, hasExpiry?, expiry?, icon, numberLabel, numberPlaceholder, hint}` and `DocumentUpload {id, number, expiry?, frontUri, backUri?}`
- `SkillsData {trade, years, skills[], languages[], tools: ToolsAnswer, history: WorkEntry[]}`
- `nuId` (e.g. `KL11ST03AK`) is a worker ID, so its generation rules need to be defined server-side.

## Issues
- **`profile.tsx` doesn't pass `data` to `ProfileFlow`.** `useTabData` only gates the skeleton, and ProfileFlow falls back to `sampleProfile` by default. Wiring a real fetch won't show up until `data={data}` is passed.
- **Context bug:** `pages/SkillsPage.tsx` imports `useTabOverlay` from the duplicate `@/components/tabs/TabOverlay`, which creates a *separate* context that's never provided. If it's called, it's a no-op (currently only imported, so it's dead too). Fix by importing from `expo-tabs/TabOverlay`, or delete.
- Saves are `console.log` only. Bank and document data are sensitive PII: they need a server, encryption and RLS.
- `TRADES` here (Electrician, Plumber, Painter, Carpenter, Delivery, Mason) ≠ Discover's `Trade` union (Electrical, Plumbing, Carpentry, Painting, Helper). **There are two trade taxonomies.**
- `Personal`/`ProfileData` overlap with the onboarding `ProfileData` (same type name, different shape) and with `expo-my-profile` types.
- `onAddMissing` only logs for `"emergency"`.
- Uncommitted diff removed the import of `useWhyDidYouRender` from `@/app/(app)/_layout` (profiler cleanup).
