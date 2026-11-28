---
title: Supabase Integration Plan
generated: 2026-11-26
sources: [audit/inventory.md, audit/progress.md, audit/modules/*.md, NarventDB (live, via MCP), src/**]
tags: [audit, todo, backend, supabase]
---

# NarventCrew ↔ NarventDB: Supabase Integration Plan

How the live **NarventDB** schema maps onto the app in `src/`, what blocks the app from using it today, and the ordered work to get every screen off sample data.

> **Status change since the audit:** `audit/modules/backend.md` recorded NarventDB as *paused*, with the schema not inspected. As of 2026-11-26 the project is **ACTIVE_HEALTHY**, and this document is based on the live schema. `.env` → `EXPO_PUBLIC_SUPABASE_URL` points at this project (ref `cyeztc…`).

---

## 0. TL;DR

1. **The DB is designed well for the app's domain.** It covers worker identity, profile, education, KYC documents, bank/UPI, client jobs, applications → assignments → geo-fenced attendance → payouts. It is a better model than the app's types, which are 4 overlapping profile shapes, money stored as strings, and no lifecycle.
2. **The app can reach only `public` today.** The `jobs`, `finance` and `clients` schemas have **no `USAGE` grant for `authenticated`** and aren't exposed through the API. Jobs, applications, assignments, attendance, payouts and bank details are unreachable from the client, even though their RLS policies already exist.
3. **`jobs.jobs` has RLS on and no policy.** Workers can't read jobs directly. The only path is `public.worker_job_feed`, a **SECURITY DEFINER view that `anon` can read**. Anyone holding the publishable key can list open jobs and client names. The view also has no coordinates, so Discover can't place pins from it.
4. **Workers can promote themselves.** The `ALL` policies let a worker `UPDATE public.workers.status` to `active`, `finance.payment_details.verification` to `verified`, and `worker_education.verification_status` to `verified`.
5. **Missing infrastructure:** no trigger creates a `workers` row on sign-up, there are **no storage buckets** (but `documents.storage_path` and `records.geotag_*_path` expect them), **no migrations** are recorded (the schema exists only in the remote DB), the `send-whatsapp-otp` edge function **isn't deployed** to this project, and every table has 0 rows (no seed data).
6. **There are schema gaps against the UI:** skills, ratings/performance, payout breakdown, document number/expiry/back side, avatar, worker code (`nuId`), and job pay unit/requirements/area/urgent. And the **Discover day/time slot picker has no DB equivalent**, because the DB models a job as one scheduled shift with a headcount (`slots_given`).
7. **App-side order:** fix `src/lib/supabase.ts` → generate types → `AuthProvider` + `Stack.Protected` route guard → real OTP → onboarding writes → profile → Discover (RPC) → Home/attendance/payouts → Settings.

---

## 1. Project structure recap (from `audit/`)

| Layer | Where | State |
|---|---|---|
| Routes | `src/app/` (Expo Router, SDK 57) | `index.tsx` redirects straight to `/(app)/(tabs)`. **No auth gate** |
| Auth UI | `(auth)/phone.tsx`, `(auth)/otp.tsx` → `expo-login`, `expo-verify` | No `signInWithOtp` or `verifyOtp` calls |
| Onboarding | `(onboarding)/profile_setup.tsx` → `expo-setup-profile` | 4 steps (photo+name, DOB, Aadhaar no., Aadhaar image). The data is discarded |
| Home | `(tabs)/index.tsx` → `expo-worker-home` + `expo-settings` | `useTabData(fetchHome)` returns `sampleWorkerHome` |
| Discover | `(tabs)/discover.tsx` → `expo-discover` | `SAMPLE_JOBS`, no `onBook`, GPS off in demo mode |
| Profile | `(tabs)/profile.tsx` → `expo-profile-v2` | `data` isn't passed. Saves only `console.log` |
| Data layer | `src/lib/supabase.ts` (untracked) | Client only. AppState bug (`stopAutoRefresh` in both branches). **Zero live calls** |
| Backend code | `supabase/functions/send-whatsapp-otp` | Auth "Send SMS" hook → Meta WhatsApp. Not deployed (see §2.8) |

Integration seams that already exist and should be kept:
- `useTabData(fetcher)` + `TabLoadGate`: swap the fetcher and loading/skeleton work unchanged.
- `ProfileFlow.persist()`: applies a local change **only if the save promise resolves**, so throwing from a Supabase call shows the "Couldn't save" toast for free.
- `DiscoverFlow` props: `jobs`, `userLocation`, `onBook` (throwing → "Couldn't book" toast), `getAvailability`, `initialBookings`.
- `WorkerHomeFlow` props: `home`, `details`, `onUploadProof`, `onCurrentLocation`, `onSubmitWork`, `onPressPayment`, `onMonthPress`.
- `ProfileServices`: `lookupIfsc` (real), `verifyUpi` (mock), `pickDocumentPhoto` (mock).

---

## 2. NarventDB structure (live, 2026-11-26)

Postgres 17, region `ap-south-1`. Extensions: `postgis 3.3.7`, `pgcrypto`, `uuid-ossp`, `pg_stat_statements`, `supabase_vault` (all in `extensions`/`vault`). **19 app tables, 1 view, 0 rows everywhere, 0 migrations, 0 edge functions, 0 storage buckets.**

### 2.1 Schemas

| Schema | Tables | Purpose | Reachable from the app? |
|---|---|---|---|
| `public` | workers, profiles, locations, availability, worker_education, documents, institutions, degrees, field_of_study + view `worker_job_feed` | Worker identity and profile | ✅ Yes (default grants + exposed) |
| `jobs` | jobs, applications, assignments, records | Work lifecycle | ❌ No `USAGE` for `authenticated`, not exposed |
| `finance` | payment_details, payouts, invoices, transactions | Money | ❌ Same |
| `clients` | clients, client_poc | Employers (admin side) | ❌ Same (and should stay that way) |

### 2.2 Entity-relationship diagram

```mermaid
erDiagram
  AUTH_USERS ||--|| WORKERS : "id (cascade)"
  WORKERS ||--o| PROFILES : worker_id
  WORKERS ||--o{ LOCATIONS : worker_id
  WORKERS ||--o| AVAILABILITY : "worker_id (unique)"
  WORKERS ||--o{ WORKER_EDUCATION : worker_id
  INSTITUTIONS ||--o{ WORKER_EDUCATION : institution_id
  DEGREES ||--o{ WORKER_EDUCATION : degree_id
  FIELD_OF_STUDY ||--o{ WORKER_EDUCATION : field_of_study_id
  WORKERS ||--o{ DOCUMENTS : worker_id
  CLIENTS ||--o{ CLIENT_POC : client_id
  CLIENTS ||--o{ JOBS : client_id
  JOBS ||--o{ APPLICATIONS : job_id
  WORKERS ||--o{ APPLICATIONS : "worker_id (unique per job)"
  APPLICATIONS |o--o| ASSIGNMENTS : application_id
  JOBS ||--o{ ASSIGNMENTS : job_id
  WORKERS ||--o{ ASSIGNMENTS : "worker_id (unique per job)"
  ASSIGNMENTS ||--o{ RECORDS : "(id, worker_id, job_id)"
  WORKERS ||--o{ PAYMENT_DETAILS : worker_id
  PAYMENT_DETAILS ||--o{ PAYOUTS : bank_account_id
  WORKERS ||--o{ PAYOUTS : worker_id
  JOBS ||--o{ PAYOUTS : job_id
  ASSIGNMENTS |o--o{ PAYOUTS : assignment_id
  CLIENTS ||--o{ PAYOUTS : client_id
  CLIENTS ||--o{ INVOICES : client_id
  TRANSACTIONS }o..o| PAYOUTS : "reference_type/reference_id (polymorphic, no FK)"
  TRANSACTIONS }o..o| INVOICES : "reference_type/reference_id (polymorphic, no FK)"
```

### 2.3 Tables: `public` (worker identity)

| Table | Key columns (type, default) | Constraints and notes |
|---|---|---|
| **workers** | `id uuid` PK → `auth.users.id` (cascade), `status text = 'onboarding'`, `collar_class text?`, timestamps | `status ∈ onboarding, pending_verification, active, suspended, inactive`; `collar_class ∈ blue, grey, white`. **Nothing creates this row on sign-up** |
| **profiles** | `worker_id` PK → workers, `first_name` NOT NULL, `last_name?`, `dob date?`, `gender?`, `phone` NOT NULL **unique**, `whatsapp?`, `address text?`, `is_studying bool = false`, timestamps | `gender ∈ male, female, other, prefer_not_to_say`. 1:1 with workers |
| **locations** | `id`, `worker_id`, `city`, `district`, `state = 'Kerala'`, `pincode` (all NOT NULL), `coordinates geography?`, `is_primary = false` | Partial unique index: one `is_primary` per worker |
| **availability** | `id`, `worker_id` **unique**, `available_days text[] = '{}'`, `available_time jsonb = '{}'` | No check on the day values or the JSON shape. **No UI collects this yet** |
| **worker_education** | `id`, `worker_id`, `institution_id?`, `degree_id?`, `field_of_study_id?`, `specialization?`, `start_date?`, `end_date?`, `exp_grad_date?`, `status = 'completed'`, `grade?`, `grade_type?`, `is_current`, `is_highest_qualification`, `verification_status = 'pending'` | `status ∈ studying, completed, dropped`; `grade_type ∈ cgpa, percentage, grade`; one highest qualification per worker; FKs to lookups are `RESTRICT` |
| **documents** | `id`, `worker_id`, `document_type text`, `storage_path text` NOT NULL, `verification_status = 'pending'`, `rejection_reason?`, `verified_at?`, `verified_by uuid?` | `verification_status ∈ pending, verified, rejected`. **No number, expiry or back-side columns.** `document_type` is free text |
| **institutions** | `id`, `name`, `institution_type?`, `city?`, `state = 'Kerala'`, `country = 'India'`, `website?`, `is_verified = true` | Workers may insert with `is_verified = false` |
| **degrees** | `id`, `name` unique, `level` | Lookup, read-only to workers |
| **field_of_study** | `id`, `name` unique | Lookup, read-only to workers |

### 2.4 Tables: `jobs` (work lifecycle)

| Table | Key columns | Constraints and notes |
|---|---|---|
| **jobs** | `id`, `title`, `desc?` (⚠ reserved word), `client_id` → clients (restrict), `status = 'open'`, `payout numeric` ≥0, `service_fee numeric = 0`, `type text`, `class text`, `initiated_by?`, `committed_by?`, `slots_given int = 1` (>0), `slots_filled int = 0` (0..given), `site_address?`, `site_location geography?`, `geofence_radius_meters = 200`, `scheduled_start?`, `scheduled_end?` | `status ∈ draft, open, filled, in_progress, qa, completed, cancelled`; `class ∈ blue, grey, white`. **`type` (trade) is free text.** No GiST index on `site_location` |
| **applications** | `id`, `worker_id`, `job_id`, `status = 'applied'`, `applied_at` | `status ∈ applied, shortlisted, accepted, rejected, withdrawn`; unique `(worker_id, job_id)` |
| **assignments** | `id`, `worker_id` (restrict), `job_id`, `application_id?` (set null), `status = 'assigned'`, `assigned_at` | `status ∈ assigned, checked_in, completed, no_show, cancelled`; unique `(worker_id, job_id)`. Trigger `trg_sync_job_slots` keeps `jobs.slots_filled` in sync |
| **records** (attendance) | `id`, `(assignment_id, worker_id, job_id)` composite FK, `status = 'checked_in'`, `geotag_start_path?`, `geotag_end_path?`, `check_in_location geography?`, `check_out_location geography?`, `distance_from_site_meters?`, `is_mock_location = false`, `exif_verified = false`, `check_in_at = now()`, `check_out_at?` | `status ∈ checked_in, checked_out, flagged_out_of_bounds, qa_approved, qa_rejected`. Built for photo-geotag + geofence anti-fraud |

### 2.5 Tables: `finance`

| Table | Key columns | Constraints and notes |
|---|---|---|
| **payment_details** | `id`, `worker_id`, `acc_name`, `acc_no?`, `acc_ifsc?`, `bank_name?`, `upi_id?`, `is_primary = true`, `verification = 'pending'` | `verification ∈ pending, verified, failed`; one primary per worker. **No account type, branch or mode column.** `acc_no` is plaintext |
| **payouts** | `id`, `worker_id`, `bank_account_id` → payment_details, `job_id`, `assignment_id?`, `client_id`, `amount` >0, `currency = 'INR'`, `status = 'pending'`, `initiated_at?`, `completed_at?` | `status ∈ pending, initiated, completed, failed, reversed`. **No breakdown (base/travel/food/bonus/overtime/deductions)** and no expected date |
| **invoices** | `id`, `client_id`, `invoice_no` unique, `subtotal`, `tax_amount`, `total_amount`, `issue_date`, `due_date`, `paid_at?`, `reference_ids uuid[]` | Client-side billing. The links to jobs/payouts are an untyped uuid array |
| **transactions** | `id`, `transaction_type`, `direction`, `amount` >0, `status`, `reference_type`, `reference_id`, `description?`, `gateway_utr?`, `transaction_at` | `type ∈ worker_payout, client_invoice_payment, refund, adjustment, fee`; `direction ∈ inflow, outflow`; `reference_type ∈ payout, invoice, manual` (polymorphic, no FK). `gateway_utr` is the UI's `payoutReference` |

### 2.6 Tables: `clients` (admin-only)

`clients` (legal_name, display_name, client_type check, registration_number, tax_identifier, industry, website, email, phone, status) and `client_poc` (contact people). These hold PII and tax IDs. Workers should only ever see `display_name`.

### 2.7 Functions, triggers, views

| Object | What it does | Issue |
|---|---|---|
| `public.handle_updated_at()` | `BEFORE UPDATE` trigger on 10 tables (missing on `applications`, `assignments`, `records`, `payouts`, `invoices`, `client_poc`, `degrees`, `field_of_study`, `institutions`) | Mutable `search_path` (advisor WARN) |
| `jobs.sync_job_slots_filled()` | `AFTER INSERT/UPDATE/DELETE` on assignments, adjusts `slots_filled` | SECURITY DEFINER + mutable `search_path`. Doesn't handle re-activating a cancelled assignment. Doesn't set the job to `filled` |
| `public.rls_auto_enable()` | Event-trigger function that enables RLS on new `public` tables | **Callable by `anon`/`authenticated` via `/rest/v1/rpc/rls_auto_enable`** (advisor WARN) |
| `public.worker_job_feed` (view) | `jobs.jobs ⋈ clients.clients WHERE status='open'`: id, title, desc, client_display_name, status, payout, type, class, slots, site_address, geofence, schedule, created_at | **SECURITY DEFINER view (advisor ERROR), readable by `anon`.** No lat/lng, no distance |

### 2.8 RLS and grants matrix

All 19 tables have RLS enabled. Policies (all `TO authenticated`, all keyed on `auth.uid()`):

| Table | SELECT | INSERT | UPDATE | DELETE | Grant to `authenticated` |
|---|---|---|---|---|---|
| public.workers | own | own | own ⚠ (incl. `status`) | own | ✅ |
| public.profiles | own | own | own | own | ✅ |
| public.locations / availability / worker_education | own | own | own ⚠ (education `verification_status`) | own | ✅ |
| public.documents | own | own, **must be `pending`** ✅ | — | — | ✅ |
| public.institutions | all | `is_verified=false` only | — | — | ✅ |
| public.degrees / field_of_study | all | — | — | — | ✅ |
| jobs.jobs | **no policy** | — | — | — | ❌ no schema usage |
| jobs.applications | own | own | — (can't withdraw) | — | ❌ |
| jobs.assignments / records | own | — | — | — | ❌ |
| finance.payment_details | own | own | own ⚠ (incl. `verification`) | own | ❌ |
| finance.payouts | own | — | — | — | ❌ |
| finance.invoices / transactions | no policy | — | — | — | ❌ |
| clients.* | no policy | — | — | — | ❌ |

`anon` has table privileges on every `public` table (Supabase default). RLS blocks rows because no policy targets `anon`, but **not the definer view**.

### 2.9 Advisors (2026-11-26)

- **Security:** 1 ERROR (`worker_job_feed` security definer view), 2 WARN (`rls_auto_enable` executable by anon and authenticated), 2 WARN (mutable `search_path` on both trigger functions), 5 INFO (RLS without policy: `clients.clients`, `clients.client_poc`, `finance.invoices`, `finance.transactions`, `jobs.jobs`). [Linter docs](https://supabase.com/docs/guides/database/database-linter)
- **Performance:** 13 WARN `auth_rls_initplan` (every policy uses `auth.uid()` instead of `(select auth.uid())`), 16 INFO unindexed foreign keys (`payouts.*`, `applications.job_id`, `assignments.job_id/application_id`, `jobs.client_id`, `records` composite FK, `documents.worker_id`, `worker_education.*`, `invoices.client_id`, `client_poc.client_id`).

### 2.10 Things that don't exist yet

- **Storage buckets:** none. These are needed for avatars, KYC images and attendance geotag photos.
- **Edge functions:** none deployed on NarventDB. `supabase/functions/send-whatsapp-otp` is only local. The Auth "Send SMS" hook and phone provider settings couldn't be checked through SQL (see §9).
- **Migrations:** `supabase_migrations` is empty. The schema was created through the dashboard/SQL editor and isn't in git.
- **Seed data:** every table has 0 rows. Degrees, fields of study, institutions, and at least one test client and job are needed for development.

---

## 3. Blockers to fix in the DB before the app can use it

These are proposals and **haven't been applied**. Each one should become a migration file in `supabase/migrations/` (see §8, P0-A).

### B1. Make `jobs` and `finance` reachable (keep `clients` private)

**Recommendation:** expose `jobs` and `finance` through the Data API, and grant only what the existing RLS policies already allow. Put anything with business rules behind RPCs (§3 B4, B6). This reuses the RLS that's already written and lets the client use `supabase.schema('jobs').from(...)`.

1. Dashboard → Project Settings → Data API → **Exposed schemas**: add `jobs` and `finance`. Do **not** add `clients`.
2. Grants:
```sql
grant usage on schema jobs, finance to authenticated;
grant select on jobs.jobs, jobs.applications, jobs.assignments, jobs.records to authenticated;
grant insert on jobs.applications to authenticated;
grant update (status) on jobs.applications to authenticated;          -- for withdraw, paired with a policy
grant select on finance.payouts to authenticated;
grant select, insert, delete on finance.payment_details to authenticated;
grant update (acc_name, acc_no, acc_ifsc, bank_name, upi_id, is_primary)
  on finance.payment_details to authenticated;                         -- not `verification`
```
The alternative is to keep all three schemas private and expose only `public` RPCs and views. That's safer but means much more SQL. Pick one (decision D1).

### B2. Let workers read jobs (without exposing clients)

```sql
create policy "Workers read open or own jobs" on jobs.jobs
for select to authenticated
using (
  status = 'open'
  or exists (
    select 1 from jobs.assignments a
    where a.job_id = jobs.jobs.id and a.worker_id = (select auth.uid())
  )
);
```
Then fix the feed view. Either drop it in favour of the `nearby_jobs` RPC (B6), or at minimum run `revoke all on public.worker_job_feed from anon;` and set `alter view public.worker_job_feed set (security_invoker = true);`. Note that with `security_invoker` the join to `clients.clients` returns no rows for workers, which is another reason to prefer the RPC.

### B3. Stop self-verification and self-activation

Supabase grants table-wide `UPDATE` to `authenticated` by default, so the `ALL` policies let workers write the status columns. Replace them with column grants:
```sql
revoke update on public.workers from authenticated;
grant  update (collar_class) on public.workers to authenticated;      -- status changes only via RPC/admin

revoke update on public.worker_education from authenticated;
grant  update (institution_id, degree_id, field_of_study_id, specialization, start_date, end_date,
               exp_grad_date, status, grade, grade_type, is_current, is_highest_qualification)
  on public.worker_education to authenticated;                         -- not verification_status
```
Also tighten the `INSERT` checks so new rows can't arrive pre-verified: `worker_education.verification_status = 'pending'`, `payment_details.verification = 'pending'`, `workers.status = 'onboarding'`.

### B4. Create the worker row on sign-up

```sql
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.workers (id) values (new.id) on conflict (id) do nothing;
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users for each row execute function public.handle_new_user();

revoke execute on function public.handle_new_user() from public, anon, authenticated;
```
`profiles` needs `first_name` and `phone` (NOT NULL), so the profile row is written at onboarding submit, not here.

### B5. Storage buckets and policies

| Bucket | Public | Path convention | Used by |
|---|---|---|---|
| `avatars` | no (signed URLs) | `{uid}/avatar.jpg` | onboarding step 0, profile photo |
| `worker-documents` | **no** | `{uid}/{document_type}/{front\|back}-{timestamp}.jpg` | onboarding Aadhaar, profile DocumentsPage |
| `attendance` | **no** | `{uid}/{assignment_id}/{start\|end}.jpg` | ongoing work → upload proof |

Policy template (repeat it per bucket, using `insert` and `select` only, with no `update`/`delete` for KYC and attendance):
```sql
create policy "own folder read" on storage.objects for select to authenticated
using (bucket_id = 'worker-documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "own folder write" on storage.objects for insert to authenticated
with check (bucket_id = 'worker-documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
```

### B6. RPCs for operations that carry business rules

| RPC (in `public`, `security definer`, `set search_path = ''`, revoke from `anon`) | Why it can't be a plain table write |
|---|---|
| `nearby_jobs(p_lat, p_lng, p_radius_m)` | Needs PostGIS distance and lat/lng extraction. Only exposes safe client columns |
| `complete_onboarding()` | Validates that the profile and Aadhaar document exist, then moves `workers.status` from `onboarding` to `pending_verification` (which workers can't write directly after B3) |
| `check_in(p_assignment_id, p_lat, p_lng, p_photo_path, p_is_mock)` / `check_out(...)` | Workers only have `SELECT` on `records`. The geofence distance has to be computed server-side or it can be spoofed |
| `withdraw_application(p_job_id)` | Or an UPDATE policy limited to `status = 'withdrawn'` |
| `get_worker_home(p_month date)` | One round trip for the dashboard. It aggregates across `jobs` and `finance`, and cross-schema embedding via PostgREST is unreliable |

Sketch of `nearby_jobs` (review it before applying, and add the GiST index):
```sql
create index if not exists jobs_site_location_gix on jobs.jobs using gist (site_location);

create or replace function public.nearby_jobs(p_lat double precision, p_lng double precision, p_radius_m integer default 25000)
returns table (
  id uuid, title text, description text, client_name text, trade text, class text,
  payout numeric, slots_given int, slots_filled int, site_address text,
  lat double precision, lng double precision, distance_m double precision,
  scheduled_start timestamptz, scheduled_end timestamptz
)
language sql stable security definer set search_path = '' as $$
  with me as (
    select extensions.st_setsrid(extensions.st_makepoint(p_lng, p_lat), 4326)::extensions.geography as g
  )
  select j.id, j.title, j."desc", c.display_name, j.type, j.class,
         j.payout, j.slots_given, j.slots_filled, j.site_address,
         extensions.st_y(j.site_location::extensions.geometry) as lat,
         extensions.st_x(j.site_location::extensions.geometry) as lng,
         extensions.st_distance(j.site_location, me.g) as distance_m,
         j.scheduled_start, j.scheduled_end
  from jobs.jobs j
  join clients.clients c on c.id = j.client_id
  cross join me
  where j.status = 'open'
    and j.slots_filled < j.slots_given
    and extensions.st_dwithin(j.site_location, me.g, p_radius_m)
  order by distance_m;
$$;
revoke execute on function public.nearby_jobs(double precision, double precision, integer) from public, anon;
grant  execute on function public.nearby_jobs(double precision, double precision, integer) to authenticated;
```

### B7. Advisor clean-up (one migration)

- `revoke execute on function public.rls_auto_enable() from public, anon, authenticated;`
- `alter function public.handle_updated_at() set search_path = '';` and `alter function jobs.sync_job_slots_filled() set search_path = '';` (the latter already references `jobs.jobs` schema-qualified).
- Recreate all 17 policies with `(select auth.uid())`.
- Add btree indexes for the 16 unindexed FKs. Prioritize the ones the app filters on: `payouts(worker_id)`, `assignments(job_id)`, `applications(job_id)`, `documents(worker_id)`, `records(assignment_id, worker_id, job_id)`.

---

## 4. Feature-by-feature mapping (`src/` ↔ DB)

Legend: ✅ maps directly · ➗ derive/transform · ❌ missing in DB (see §5).

### 4.1 Auth: `src/app/(auth)/phone.tsx`, `otp.tsx`

| UI | DB / API |
|---|---|
| `Login.onRequestOtp("+91XXXXXXXXXX")` | `supabase.auth.signInWithOtp({ phone })` → Auth sends the OTP through the **Send SMS hook** → `send-whatsapp-otp` → WhatsApp |
| `Verify.onSubmit(code)` | `supabase.auth.verifyOtp({ phone, token: code, type: 'sms' })` → session stored in SQLite `localStorage` |
| `Verify.onResend()` | `signInWithOtp({ phone })` again (the component already has a 30 s cooldown) |
| new `auth.users` row | → trigger B4 creates `public.workers(id, status='onboarding')` |

`otp.tsx` must read `const { phone } = useLocalSearchParams<{ phone: string }>()` and pass `phone` to `<Verify>`. Throw on `error` so the component's catch path runs. It currently only `console.error`s, so add user-visible error UI.

Prerequisites (dashboard): enable the Phone provider, deploy `send-whatsapp-otp` to NarventDB, set the secrets `SEND_SMS_HOOK_SECRET` and `META_WA_*`, and enable Auth Hooks → Send SMS → the function URL.

### 4.2 Route guard: `src/app/_layout.tsx`, `src/app/index.tsx`

The route group is chosen from `session` + `workers.status`:

| Session | `workers.status` | Allowed group |
|---|---|---|
| none | — | `(auth)` |
| yes | `onboarding` | `(onboarding)` |
| yes | `pending_verification`, `active` | `(app)` (show a "verification pending" banner for `pending_verification`) |
| yes | `suspended`, `inactive` | a blocked screen (new route), or sign out |

`expo-router` 57 exports `Stack.Protected` (confirmed in `node_modules/expo-router/build/layouts/StackClient.d.ts`):
```tsx
// src/app/_layout.tsx (after the splash)
<AuthProvider>
  <Stack screenOptions={{ headerShown: false }}>
    <Stack.Protected guard={!session}>
      <Stack.Screen name="(auth)" />
    </Stack.Protected>
    <Stack.Protected guard={!!session && status === 'onboarding'}>
      <Stack.Screen name="(onboarding)" />
    </Stack.Protected>
    <Stack.Protected guard={!!session && status !== 'onboarding'}>
      <Stack.Screen name="(app)" />
    </Stack.Protected>
  </Stack>
</AuthProvider>
```
Replace the unconditional `<Redirect href="/(app)/(tabs)">` in `src/app/index.tsx` (or delete it). Move `restoreSession()` into the existing `initializeApp()` stub: `await supabase.auth.getSession()`, then `select status from workers`. Read the SDK 57 Protected-routes doc before implementing.

### 4.3 Onboarding: `src/app/(onboarding)/profile_setup.tsx` (`expo-setup-profile` `ProfileData`)

| UI field | DB target | Status |
|---|---|---|
| `firstName` | `profiles.first_name` | ✅ |
| `dob` (ISO) | `profiles.dob` | ✅ |
| *(session)* `user.phone` | `profiles.phone` (NOT NULL, unique) | ➗ Auth stores the phone without `+` (verify), so normalize to E.164 in one helper |
| `photoUri` | Storage `avatars/{uid}/avatar.jpg` → `profiles.avatar_path` | ❌ column missing |
| `aadhar` (12 digits) | `documents` has no number column | ❌ Decide what to store (D3) |
| `aadharCardUri` | Storage `worker-documents/{uid}/aadhaar/front-….jpg` → `documents(document_type='aadhaar', storage_path, verification_status='pending')` | ✅ (after B5) |
| submit | `rpc('complete_onboarding')` → `workers.status = 'pending_verification'` | ➗ RPC B6 |

Submit order: upload images → `upsert profiles` → `insert documents` → `rpc complete_onboarding` → refresh the auth context, which switches the guard to `(app)` automatically (no `router.replace` needed).

### 4.4 Profile: `src/app/(app)/(tabs)/profile.tsx` (`expo-profile-v2`)

First fix: pass `data={data}` to `<ProfileFlow>`. It currently always falls back to `sampleProfile`.

**`ProfileData` (read)**

| UI field | Source | Status |
|---|---|---|
| `name`, `initials` | `profiles.first_name + last_name` | ➗ |
| `photoUri` | signed URL of `profiles.avatar_path` | ❌ column |
| `nuId` (e.g. `KL11ST03AK`) | — | ❌ add `workers.worker_code` (unique, server-generated, rules TBD: D5) |
| `verified` | `workers.status = 'active'` | ➗ |
| `workDone` (0–1), `jobs` | count of `jobs.assignments` with status `completed` / total | ➗ (in RPC or view) |
| `rating` | — | ❌ no ratings table |
| `completion` | computed client-side from which sections are empty (photo, emergency, skills, docs) | ➗ (ids: `photo`, `emergency`, `skills`) |

**`Personal` / `Address` / `Education` (`onSaveProfile(EditDraft)`)**

| UI | DB | Status |
|---|---|---|
| `personal.fullName` | `profiles.first_name` / `last_name` (split on first space) | ➗ |
| `personal.dob` | `profiles.dob` | ✅ (UI string ↔ ISO date) |
| `personal.gender` | `profiles.gender` | ➗ Map display labels ↔ `male/female/other/prefer_not_to_say` |
| `personal.phone` | `profiles.phone` | ✅ read-only in the UI (it's the login identity) |
| `personal.email` | — | ❌ add `profiles.email` (phone auth gives no email) |
| *(no UI)* | `profiles.whatsapp` | Consider defaulting it to the phone |
| `address.line` | `profiles.address` | ✅ |
| `address.city/district/state/pin` | `locations` row with `is_primary = true` (`city`, `district`, `state`, `pincode`) | ✅ Upsert the primary row. `coordinates` can come from `expo-location` |
| `education.qualification` | `worker_education.degree_id` → `degrees.name` | ➗ Lookup picker (degrees table is empty, needs seeding) |
| `education.stream` | `field_of_study_id` → `field_of_study.name` | ➗ |
| `education.institution`, `institutionCity` | `institution_id` → `institutions.name/city`. If not found, insert with `is_verified=false` | ➗ |
| `education.course` | `specialization` | ✅ |
| `education.studying` | `worker_education.status = 'studying'`, `is_current`, mirror to `profiles.is_studying` | ➗ |
| `education.expectedCompletion` | `exp_grad_date` | ✅ |
| `education.yearOfPassing` | `end_date` (year → `YYYY-06-01` or similar) | ➗ |
| `education.grade` | `grade` + `grade_type` | ➗ UI needs a grade-type selector |
| `education.board`, `currentYear`, `classTimings`, `mode` | — | ❌ add columns, or drop them from the UI (D6) |
| `education.certificate`, `certificateVerified` | `documents(document_type='education_certificate')` + its `verification_status` | ➗ |

**Skills (`onSaveSkills(SkillsData)`)**: there's no table. ❌ Add `public.worker_skills (worker_id PK, trade text, years int, skills text[], languages text[], tools text check, history jsonb)`, or normalized tables. The `trade` must come from the same taxonomy as `jobs.jobs.type` (see §5, D2).

**Bank (`onSaveBank(BankDetails)`)** → `finance.payment_details` (after B1)

| UI | DB | Status |
|---|---|---|
| `holder` | `acc_name` | ✅ |
| `accountNumber` | `acc_no` | ✅ but plaintext. Show it masked (`maskAccount` exists). Consider Vault or column encryption (D4) |
| `ifsc` | `acc_ifsc` | ✅ |
| `bankName` | `bank_name` (from the `lookupIfsc` result) | ✅ |
| `branch` | — | ❌ add `branch` |
| `accountType` | — | ❌ add `account_type check (savings, current)` |
| `mode` (bank/upi) | Infer from which of `acc_no`/`upi_id` is set, or add a `mode` column. The `is_primary` row is the active payout method | ➗ |
| `upi` | `upi_id` | ✅ |
| `upiVerified`, `upiName` | `verification = 'verified'` + ❌ `upi_name` | ➗ Must be set **server-side** by an edge function (`verify-upi`) that calls the payout provider. This replaces the mock `verifyUpi` |

**Documents (`onUploadDocument(DocumentUpload)`)** → Storage + `public.documents`

| UI (`DocumentItem` / `DocumentUpload`) | DB | Status |
|---|---|---|
| `id` (`aadhaar`, `pan`, `pcc`, `dl`, `voter`, `cert`) | `document_type` | ➗ Add a check constraint with these values |
| `frontUri` | `storage_path` | ✅ |
| `backUri` (`hasBack`) | — | ❌ add `back_storage_path` (or one row per side) |
| `number` | — | ❌ add `document_number_masked` (+ optionally an encrypted full number: D3) |
| `expiry` | — | ❌ add `expiry_date` |
| `status: none / review / verified` | no row → `none`; `pending` → `review`; `verified` → `verified`; **`rejected` → ?** | ➗ The UI has no rejected state. Add `rejected` + show `rejection_reason` |
| `name`, `required`, `hasBack`, `icon`, labels, hints | static catalog in the app (`sampleData.ts` → move to `catalog.ts`) | stays client-side |

There's no UPDATE policy on `documents`, so a re-upload is a new row. Read the **latest row per `document_type`**. `pickDocumentPhoto` mock → `expo-image-picker` (already installed and used in onboarding).

### 4.5 Discover: `src/app/(app)/(tabs)/discover.tsx` (`expo-discover`)

Data: `rpc('nearby_jobs', { p_lat, p_lng, p_radius_m })`, with the location from `useUserLocation`. Passing `jobs` takes `DiscoverFlow` out of demo mode, which turns real GPS on. Use the worker's primary `locations.coordinates` as `fallbackLocation`.

| UI `Job` field | DB | Status |
|---|---|---|
| `id`, `title` | `id`, `title` | ✅ |
| `description` | `jobs."desc"` | ✅ (rename the column to `description`: `desc` is a reserved word) |
| `trade: Trade` | `jobs.type` (free text) | ➗ Needs a constrained vocabulary (D2) |
| `coordinate` | `lat`, `lng` from the RPC | ✅ (via B6) |
| `area`, `city` | only `site_address` text | ❌ add `site_area`, `site_city` (the UI says the exact address is shared only after confirmation) |
| `pay` | `payout` | ✅ (numeric rupees) |
| `payUnit` | — | ❌ add `pay_unit check (fixed, per_day, per_hour)` |
| `when`, `duration` | `scheduled_start` / `scheduled_end` | ➗ Format on the client |
| `urgent` | — | ➗ derive (`scheduled_start < now() + 24h`) or ❌ add a column |
| `slotsNote` | `slots_given - slots_filled` | ➗ `"${open} of ${given} slots open"` |
| `requirements[]` | — | ❌ add `requirements text[]` |
| `client.name` | `clients.display_name` (RPC) | ✅ |
| `client.rating`, `client.jobsPosted` | — | ➗ count jobs per client in the RPC. ❌ no rating |

**Booking model mismatch (decision D7).** The UI picks a **day + time slot** (`Booking {jobId, date, time}`, `getAvailability(job, day)`). The DB models a job as **one shift** (`scheduled_start..end`) with a **headcount** (`slots_given`), and a worker **applies** (`applications`) and is later **assigned** by an admin.
- **Recommended for MVP:** treat "Book" as "Apply". `onBook` → `supabase.schema('jobs').from('applications').insert({ worker_id: uid, job_id })`. Hide the day/time picker, or show the job's fixed shift as the only slot via `getAvailability`. `initialBookings` ← the worker's `applications` (status ≠ withdrawn/rejected).
- **Alternative:** add `jobs.shifts (job_id, starts_at, ends_at, capacity, filled)` and an `applications.shift_id`. This is more work but keeps the current UI.
- A unique violation (`23505`, already applied) should be shown as "already booked", not as an error toast.

### 4.6 Home dashboard and detail screens: `src/app/(app)/(tabs)/index.tsx` (`expo-worker-home`)

Data: `fetchHome` → `rpc('get_worker_home', { p_month })`, returning numbers. Pass `details` as well (it's never passed today). Format money client-side with `inr()` from `components/money.ts`.

| UI | DB source | Status |
|---|---|---|
| `name` | `profiles.first_name` | ✅ |
| `ongoing: OngoingWork` (single) | `assignments` with status `assigned`/`checked_in` ⋈ `jobs` (title, payout, scheduled_start, site_address), next upcoming first | ➗ The UI supports only one, so pick the nearest. Multiple active assignments would need a list |
| `completed` / `details.completed[]` | `assignments` with status `completed` ⋈ `jobs` + `records` (`check_in_at..check_out_at` → `hours`) | ➗ `incentive`/`travel` need the payout breakdown ❌ |
| `payments[]` / `details.payments[]` | `finance.payouts` (own) ⋈ `jobs.title` | ✅ |
| `PaymentEntry.status` (3 values) | see status map §4.8 | ➗ |
| `PaymentBreakdown` base/travel/food/other/bonus/overtime/deductions | — | ❌ add `finance.payout_components (payout_id, kind, amount)` |
| `route.narventFee` | `jobs.service_fee` | ✅ |
| `route.clientPayment`, `clientReceived`, `clientPaymentDate` | `finance.invoices` (`paid_at`) via `reference_ids` | ➗ Weak link (uuid array, no FK). Workers have no policy on invoices, so expose a boolean through the RPC only |
| `route.payoutMethod` | `payment_details` row of `payouts.bank_account_id` (bank vs UPI) | ➗ |
| `route.payoutReference` | `finance.transactions.gateway_utr` where `reference_type='payout'` | ➗ (via RPC: no worker policy on transactions) |
| `route.expectedPayoutDate` | — | ❌ add `payouts.expected_at` |
| `route.actualPayoutDate`, `amountReceived` | `payouts.completed_at`, `amount` | ✅ |
| `earnings.monthTotal`, `bars[]`, `details.earnings.days[]` | `sum(payouts.amount)` grouped by day for `p_month` | ➗ (RPC) |
| `stats` Earned / Pending / Works done / Works pending | sums of payouts by status, counts of assignments by status | ➗ (RPC) |
| `performance.score/label`, `details.performance.activity[]` | — | ❌ No source. Derive from completed vs `no_show` and `qa_approved` vs `qa_rejected` records, or add a `worker_metrics` table |
| `rating.value/subtitle` | — | ❌ add `jobs.ratings (assignment_id PK, score 1–5, comment, rated_by, created_at)` |
| `chat: ChatItem[]` (Chatbot) | — | Out of scope. No backend |

**Ongoing-work actions → attendance (`jobs.records`)**

| `WorkerHomeFlow` callback | Implementation |
|---|---|
| `onCurrentLocation` | `expo-location` `getCurrentPositionAsync`. On Android `location.mocked` exists (confirmed in `expo-location/build/Location.types.d.ts`) → pass it as `p_is_mock` |
| `onUploadProof` | `expo-image-picker` camera → upload to `attendance/{uid}/{assignment_id}/start.jpg` |
| `onSubmitWork` (check-in, then check-out) | `rpc('check_in', …)` / `rpc('check_out', …)`. The server computes `distance_from_site_meters` against `jobs.site_location`, flags `flagged_out_of_bounds` beyond `geofence_radius_meters` or when mocked, and updates `assignments.status` |

`exif_verified` should be set server-side (edge function or admin QA), never by the client.

### 4.7 Settings: mounted in `(tabs)/index.tsx` via `SettingsCarousel`

| UI | DB |
|---|---|
| `onLogout` | `supabase.auth.signOut()`. The guard returns to `(auth)` automatically |
| `user` (`SettingsUser`) | same source as the profile header (profiles + workers) |
| pages `profile` / `payment` / `docs` + `onSave(id, values)` | **Don't build a second write path.** Use `onOpenPage(id)` → return `true` and open the profile-v2 Personal/Bank/Documents pages, which already map to the tables above |
| `version` | `expo-constants` |
| notifications toggle | no table and no `expo-notifications`. Defer |

### 4.8 Status and enum mapping (put this in `src/lib/mappers/status.ts`)

| Domain | DB value | UI value |
|---|---|---|
| Payout → `PayoutStatus` (breakdown route) | pending / initiated / completed / failed / reversed | pending / processing / paid / failed / cancelled* |
| Payout → `PaymentEntry.status` (list chip) | completed → paid; pending, initiated → pending; failed, reversed → cancelled* | paid / pending / cancelled |
| Document → `DocStatus` | (no row) / pending / verified / rejected | none / review / verified / **(add `rejected`)** |
| Gender | male / female / other / prefer_not_to_say | display labels |
| Education status | studying / completed / dropped | `studying: boolean` (+ dropped is lost) |
| Job class ↔ worker collar | blue / grey / white | not shown in the UI yet (could filter `nearby_jobs`) |

\* `reversed` ≠ `cancelled` semantically. Consider adding `reversed` to the UI types.

---

## 5. Schema gaps: proposed additions

| # | Change | Needed by | Priority |
|---|---|---|---|
| G1 | `profiles.avatar_path text`, `profiles.email text` | Onboarding, Profile | P1 |
| G2 | `workers.worker_code text unique` + generator trigger | Profile `nuId`, ID card / QR | P1 |
| G3 | `documents`: `document_number_masked`, `back_storage_path`, `expiry_date`, check on `document_type` | Onboarding, Profile docs | P1 |
| G4 | `worker_skills` table (or normalized) | Profile Skills | P1 |
| G5 | **One trade taxonomy**: a `public.trades` lookup (or a check) used by `jobs.type` **and** `worker_skills.trade`. The app currently has two (`Trade` in discover vs `TRADES` in profile-v2) | Discover filter, Skills, matching | P1 |
| G6 | `payment_details`: `account_type`, `branch`, `upi_name` (+ optional `mode`) | Bank page | P1 |
| G7 | `jobs.jobs`: rename `desc` → `description`; add `pay_unit`, `requirements text[]`, `site_area`, `site_city`, (`urgent`); GiST index on `site_location` | Discover | P1 |
| G8 | `finance.payout_components` + `payouts.expected_at` | Payment breakdown | P2 |
| G9 | `jobs.ratings` (+ optional `worker_metrics`) | Home rating/performance, Profile rating | P2 |
| G10 | `updated_at` + trigger on `applications`, `assignments`, `records`, `payouts` | Sync / refetch logic | P2 |
| G11 | `jobs.shifts` (only if D7 = keep the slot picker) | Discover slots | P2 |
| G12 | Check constraints on `availability.available_days` + a JSON shape; plus a UI to collect availability | Matching (future) | P3 |
| G13 | `sync_job_slots_filled`: set `jobs.status='filled'` when full, handle un-cancel | Discover correctness | P2 |

---

## 6. Proposed `src/` structure for the data layer

Everything non-route stays outside `src/app/` (per AGENTS.md). The kits under `components/export/*` stay presentational. They keep receiving props, and the mappers adapt DB rows to the kit types, so the kits don't change.

```
src/lib/
├─ supabase.ts               # FIX: startAutoRefresh() on 'active'; throw if env missing; createClient<Database>()
├─ database.types.ts         # generated: public + jobs + finance
├─ auth/
│  ├─ AuthProvider.tsx       # session (getSession + onAuthStateChange), worker status, refresh()
│  └─ useAuth.ts
├─ api/                      # thin, typed, each throws on error (so kit toasts work)
│  ├─ auth.ts                # requestOtp(phone), verifyOtp(phone, code), signOut()
│  ├─ storage.ts             # uploadImage(bucket, path, localUri) → path; signedUrl(bucket, path)
│  ├─ onboarding.ts          # submitOnboarding(ProfileData)
│  ├─ profile.ts             # getProfile(): ProfileData; saveProfile(EditDraft); saveSkills(SkillsData)
│  ├─ documents.ts           # uploadDocument(DocumentUpload); listDocuments()
│  ├─ bank.ts                # getBank(); saveBank(BankDetails); verifyUpi(vpa) → edge fn
│  ├─ lookups.ts             # degrees, fields of study, institutions (cache once)
│  ├─ jobs.ts                # nearbyJobs(loc); applyToJob(id); myApplications()
│  ├─ attendance.ts          # checkIn(...), checkOut(...)
│  └─ home.ts                # getWorkerHome(month): {home, details}
└─ mappers/
   ├─ status.ts              # §4.8 tables
   ├─ discover.ts            # NearbyJobRow → Job
   ├─ home.ts                # RPC JSON → WorkerHomeData / WorkerDetailsData
   └─ profile.ts             # rows ↔ ProfileData / EditDraft / BankDetails / DocumentItem
```

Route files only wire these together, for example:
```tsx
// src/app/(app)/(tabs)/profile.tsx
const { data, loading, ready } = useTabData(getProfile, { refetchOnFocus: true });
<ProfileFlow
  data={data!}
  onSaveProfile={saveProfile}
  onSaveSkills={saveSkills}
  onSaveBank={saveBank}
  onUploadDocument={uploadDocument}
  services={{ verifyUpi, pickDocumentPhoto }}
/>
```

Client notes:
- **Non-public schemas:** `supabase.schema('jobs').from('applications')…`. `schema()` infers types per call (confirmed in the installed `@supabase/supabase-js` typings).
- **Types:** `bunx supabase gen types typescript --project-id cyeztcspshjqtahzwccq --schema public,jobs,finance > src/lib/database.types.ts`. The MCP generator may only emit `public`.
- **Uploads from RN:** read the picked file URI into an `ArrayBuffer` (`fetch(uri).then(r => r.arrayBuffer())`) and call `storage.from(bucket).upload(path, buf, { contentType: 'image/jpeg' })`. Check the SDK 57 docs before adding `expo-file-system` for this.
- **Data fetching:** `useTabData` is enough for the tab screens. Consider React Query (`expo-data-fetching` skill) only if caching or invalidation across tabs becomes painful (for example, a payout landing and needing to refresh Home and Profile).
- **Money:** keep `numeric` rupees from the DB as numbers in the mappers, and format at render time with `inr()`. Stop storing `"₹ 700"` strings in the types over time.

---

## 7. Security notes specific to this integration

- **KYC and Aadhaar:** UIDAI rules discourage storing full Aadhaar numbers. Store only the masked number (last 4) plus the image in a **private** bucket, unless there's a legal basis (D3).
- **Bank account numbers** are plaintext in `finance.payment_details.acc_no`. RLS limits them to the owner, but anyone with service-role or DB access sees them. Consider `pgsodium`/Vault column encryption, or tokenization through the payout provider (D4).
- **UPI verification and penny-drop** must run in an edge function with the provider secret, which writes `verification`/`upi_name`. The client must not be able to write those columns (B1 column grants).
- **The publishable key is public.** Every policy must assume an attacker holds it, which is why the B2 (anon-readable definer view) and B3 (self-verification) fixes are P0.
- **The `.env` key in git history** (audit item): rotate the NarventDB publishable key if it was the legacy `anon` JWT.
- Android `usesCleartextTraffic=true` (audit item) isn't needed for Supabase (HTTPS). Restrict it to dev builds.

---

## 8. TODO checklist (ordered)

IDs link to the audit roadmap where they overlap (P0-2 client fix, P0-3 active project, P0-4 auth gate).

### P0-A: Put the schema under version control (prerequisite for everything)
- [ ] `bunx supabase link --project-ref cyeztcspshjqtahzwccq` → `bunx supabase db pull` → commit `supabase/migrations/<ts>_baseline.sql`
- [ ] Commit `src/lib/` and `supabase/` (currently untracked)
- [ ] Add `[api] schemas = ["public", "graphql_public", "jobs", "finance"]` to `supabase/config.toml` so local dev matches
- **Done when:** `supabase db diff` against the remote is empty and the baseline is in git.

### P0-B: DB blockers (§3), one migration each, applied in order
- [ ] B7 advisor clean-up (revoke `rls_auto_enable`, `search_path`, `(select auth.uid())`, FK indexes)
- [ ] B3 column-level grants (no self-verification or self-activation) + `pending`-only insert checks
- [ ] B4 `handle_new_user` trigger
- [ ] B1 expose `jobs` and `finance` + minimal grants (after D1)
- [ ] B2 `jobs.jobs` select policy; revoke `anon` on `worker_job_feed` (or drop it)
- [ ] B5 storage buckets `avatars`, `worker-documents`, `attendance` + policies
- [ ] Seed migration: degrees, field_of_study, institutions (Kerala), 1 test client, 3–5 open jobs with `site_location` around Kochi (matches `SAMPLE_JOBS`)
- **Done when:** `get_advisors(security)` shows no ERROR/WARN, and a signed-in test user can `select` from `jobs.jobs` but can't `update workers set status='active'`.

### P0-C: Auth backend
- [ ] Enable the Phone provider. Deploy `send-whatsapp-otp` to NarventDB, set its secrets, and enable the Send SMS hook
- [ ] Remove the unused `@supabase/functions-js` and `@supabase/server` imports from `deno.json`
- **Done when:** a real phone number receives the WhatsApp OTP, and `auth.users` + `public.workers` rows appear.

### P1-A: Client foundation (audit P0-2, P0-4)
- [ ] Fix `src/lib/supabase.ts` (AppState `startAutoRefresh`, env guard, `<Database>` generic)
- [ ] Generate `src/lib/database.types.ts`
- [ ] `src/lib/auth/AuthProvider.tsx` + `useAuth`, loaded in `initializeApp()`
- [ ] `src/app/_layout.tsx`: `Stack.Protected` guards (§4.2); remove the unconditional redirect in `src/app/index.tsx`
- [ ] `phone.tsx` → `requestOtp`; `otp.tsx` → read `phone` param, `verifyOtp`, resend, error UI; remove the unused imports
- **Done when:** a cold start with no session lands on Phone, a valid OTP lands on Onboarding, and relaunching keeps the session.

### P1-B: Onboarding writes
- [ ] DB: G1 (`avatar_path`), G3 (document columns), `complete_onboarding()` RPC
- [ ] `src/lib/api/storage.ts`, `onboarding.ts`; wire `profile_setup.tsx` `onSubmit`
- **Done when:** after submitting, `profiles`, `documents` and the storage objects exist, `workers.status = 'pending_verification'`, and the guard shows the tabs.

### P1-C: Profile tab
- [ ] DB: G2, G4, G5, G6; seed trades
- [ ] `api/profile.ts`, `api/documents.ts`, `api/bank.ts`, `api/lookups.ts`, `mappers/profile.ts`
- [ ] `profile.tsx`: pass `data`, real `onSave*`, `services.pickDocumentPhoto` via `expo-image-picker`
- [ ] Fix the `SkillsPage` import of the duplicate `TabOverlay` (audit item)
- [ ] Add a `rejected` document state + reason to the profile-v2 types and UI
- **Done when:** every edit survives an app restart and no `sampleProfile` import remains in `src/app`.

### P1-D: Discover
- [ ] DB: G7, `nearby_jobs` RPC (B6), decision D7
- [ ] `api/jobs.ts`, `mappers/discover.ts`; `discover.tsx` passes `jobs`, `loading`, `fallbackLocation`, `onBook`, `initialBookings`
- [ ] Restore `<DiscoverHeader>` (removed in the uncommitted diff) so the trade filter is reachable
- **Done when:** the map shows DB jobs around the device location, and "Book" creates an `applications` row that's still shown as booked after relaunch.

### P2-A: Home, ongoing work, attendance
- [ ] DB: `get_worker_home` RPC, `check_in`/`check_out` RPCs, G10, G13
- [ ] `api/home.ts`, `api/attendance.ts`, `mappers/home.ts`, `mappers/status.ts`
- [ ] `index.tsx`: real `fetchHome`, pass `details`, wire `onCurrentLocation`/`onUploadProof`/`onSubmitWork`
- [ ] Delete or restructure the orphan `(tabs)/(ongoing|completed|earnings|payments)` routes (audit navigation issue 2)
- **Done when:** an admin-created assignment shows as ongoing, check-in inside the geofence produces a `checked_in` record, and outside it produces `flagged_out_of_bounds`.

### P2-B: Payments and earnings
- [ ] DB: G8 (`payout_components`, `expected_at`); a worker-safe projection of `transactions.gateway_utr` and the invoice paid flag in the RPC
- [ ] Map the breakdown + route in `mappers/home.ts`
- **Done when:** the payment breakdown screen shows DB numbers that add up (gross − deductions = net).

### P2-C: Settings
- [ ] `onLogout` → `signOut()`; `onOpenPage` → profile-v2 pages; real `user` and `version`
- **Done when:** logout returns to Phone and settings never writes through a second path.

### P3: Later
- [ ] G9 ratings + performance metrics → Home rating/performance cards, Profile rating
- [ ] `verify-upi` edge function (payout provider) → replace the mock `verifyUpi`
- [ ] Availability UI → `public.availability` (G12)
- [ ] Push notifications (assignment created, payout completed): `expo-notifications` + a `device_tokens` table
- [ ] Realtime on `assignments`/`payouts` for live status (optional)
- [ ] Chatbot backend (no DB design yet)

---

## 9. Decisions needed from the owner

| ID | Question | Recommendation |
|---|---|---|
| D1 | Expose `jobs`/`finance` schemas, or keep them private and use only `public` RPCs/views? | Expose them with minimal grants and use RPCs for writes with rules |
| D2 | Trade taxonomy: which list wins (`Electrical, Plumbing, Carpentry, Painting, Helper` vs `Electrician, Plumber, Painter, Carpenter, Delivery, Mason`)? | One `public.trades` lookup with a slug + label, used by jobs and skills |
| D3 | Aadhaar: store the full number (encrypted), the last 4 only, or none? | Last 4 + the image in a private bucket |
| D4 | Bank account number: plaintext under RLS, Vault-encrypted, or provider token? | Encrypt, or tokenize once a payout provider is chosen |
| D5 | `nuId` / worker code format (`KL11ST03AK`): state + district + sequence? | Define the rules, then generate in a trigger |
| D6 | Education fields with no column (`board`, `currentYear`, `classTimings`, `mode`): add or drop? | Drop `classTimings`/`mode` and add `board` |
| D7 | Discover booking: apply to a fixed shift (DB as-is) or keep the day/time picker (new `shifts` table)? | Apply to a fixed shift for MVP |
| D8 | Who creates assignments and payouts (admin panel, the other Narvent apps)? This app only reads them | Confirm that an admin surface exists, otherwise nothing ever moves past "applied" |

## 10. Not verified in this pass

- Auth provider settings (Phone enabled, Send SMS hook URL, OTP expiry and length) aren't visible through SQL. Check them in the dashboard.
- Exposed-schema setting of the Data API (inferred as `public` only from the missing grants and the empty `config.toml` `[api]` section).
- How Supabase stores `auth.users.phone` (with or without `+`). Confirm with the first real sign-up.
- The SQL in §3 is a reviewed sketch and **hasn't been executed**. Test it on a branch or locally (`supabase start`) before applying it to NarventDB.
