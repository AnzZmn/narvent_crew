---
title: Follow-ups from the 2026-11-29 redesign
generated: 2026-11-29
sources: [audit/journal/2026-11-29.md, audit/progress.md (Phase 8)]
tags: [audit, todo, worker-home, earnings, ongoing-assignment, backend, design]
---

# Follow-ups from 2026-11-29

What's left after Phase 8 (Worker Home redesign, Earnings & payouts, Ongoing assignment tab). Ordered by priority. Context: [[journal/2026-11-29]], [[progress]]. Yesterday's list ([[todo/2026-11-28-followups]]) still applies.

## P0: Build and try on devices
- [ ] **Make a new development build.** `app.config.ts` gained the `expo-image-picker` plugin and new permission text, so the current build has no camera permission (`bunx eas-cli build --profile development`, or `bunx expo run:ios` / `run:android`).
- [ ] **On iOS and Android, walk through:**
  - Home (Weekly/Monthly switch, availability card, the editor and Save)
  - Earnings & payouts (filters; a row opens the payment breakdown and Back returns)
  - the Ongoing tab: the badge on every tab; sign-in selfie → "Verifying"; location denied and GPS off messages; camera cancel; job-step photo from camera and from gallery; sign-off locked until sign-in is verified
- [ ] **Check the Ongoing tab's static map** on Android (Google provider + `liteMode`) and iOS (`mutedStandard`).
- [ ] **Check the tab carousel and swipe with four tabs.** `SwipeTabs` order is index → discover → assignment → profile. Re-check the iOS tab-switch bleed from 2026-11-28 with the extra tab.

## P0: Backend for the Ongoing workflow
- [ ] **Live assignment fetch:** replace `fetchLiveAssignment` in `src/app/(app)/(tabs)/_layout.tsx` (returns `sampleLiveAssignment`). It must return `null` when nothing is live, which hides the badge and shows the empty state.
- [ ] **Selfie upload:** `onSubmitSelfie(kind, photo)` in `(tabs)/assignment.tsx` is a placeholder that waits 800 ms and logs. It must send `uri`, `takenAt`, `location`, `photoLocation` and `source`.
- [ ] **Coordinator verification:** sets `signIn` / `signOff` to `verified` (with `at`) or `rejected` (with `note`), and moves the job to Checked in + Working, or Signed off. The app polls quietly every 15 s while a selfie is `pending`.
- [ ] **Job-step photos:** `onSubmitStepPhoto(stepId, photo)` is a placeholder. The API should return `steps[].photos` for already-submitted photos.
- [ ] **Decide what counts as a valid geotag:** distance from the site coordinate, GPS accuracy, and whether a gallery photo without EXIF GPS is accepted.
- [ ] **Coordinator phone:** it's a dummy (`+910000000000`) in `ongoing/sample.ts`; real data needs E.164.
- [ ] **Report a problem:** currently an `Alert` placeholder.

## P1: Backend for Home and Earnings
- [ ] Persist availability: `onSaveAvailability` in `(tabs)/index.tsx` is a TODO. Both the Home card switch and the editor call it.
- [ ] Real data for `WorkerHomeData` (`earningsGoal`, `nextJob`, `hoursThisWeek`, `verified`, `headline`, `photoUri`, `availability`) and `WorkerDetailsData.payouts`.
- [ ] Earnings & payouts month picker: `onMonthPress` isn't handled anywhere.
- [ ] Wire "Verify now" (`onVerify`) on the Home header for unverified workers.
- [ ] Show real initials/photo in the Home header (today it's derived from the sample name).

## P1: Product decisions
- [ ] **`EarningsGoalCard` goal text:** the code (as rewritten by the user) shows "of ₹goal goal · ₹pending pending"; the edited Home canvas shows only "₹pending pending". Pick one.
- [ ] **Reaching Ongoing work and Completed works details from Home:** those sections were removed from Home, so nothing opens those detail screens now. Options: make the "Next job" tile open the Ongoing tab, or add a link. The old `OngoingWorkDetail` upload flow overlaps with the new Ongoing tab; decide whether to retire it.
- [ ] **Payment breakdown statuses:** `PaymentBreakdownDetail` only has Paid / Pending / Cancelled badges, so "Processing" and "Failed" payouts show as Pending there. Add the two badges if needed.
- [ ] **Sign-off gating:** sign-off is locked until every job step has at least one photo. Confirm that's the rule.
- [ ] **Checklist position:** "How to do this job" sits below Location and Coordinator. Consider moving it up, since sign-in is the first action on arrival.

## P2: Clean-up
- [ ] **Old Home components no longer used by Home:** `HeaderPill`, `SummaryRow`, `SummaryTile`, `StatisticsCard`, `PaymentsCard`, `CompletedWorksCard`, `OngoingWorkCard`, `EarningsCard`, `RatingCard`, `PerformanceCard` / `Gauge` / `Summary`, `SectionHeader`. Check reachability, then delete. `SummaryRow.tsx` had edits outside this session, so check with the user first.
- [ ] **`WorkerHomeFlow.tsx`:**
  - the unused `PerformanceDetail` import and the unreachable code after the commented-out `performance` case (lint warnings)
  - the `earnings` route (`EarningsDetail`) is no longer opened from Home
- [ ] **The old `(ongoing)` route group:** a dev screen for `OngoingWorkDetail`; remove it if the new tab replaces it.
- [ ] **`TabBarAndroid.tsx`:** the "Cannot access refs during render" lint errors from the existing `useRef(new Animated.Value())` pattern in `TabItem`.
- [ ] **Android EXIF GPS parsing** (`ongoing/utils/geoPhoto.ts`) handles numbers, numeric strings and `deg/1,min/1,sec/100` rationals. Confirm against real Android EXIF.
- [ ] **Checklist ticks for job steps** are kept only in screen state until the next fetch. Make sure the API returns submitted photos.

## P2: Design canvases
- [ ] **Update the [Ongoing Assignment Tab](https://claude.ai/artifact/3DgUAgvUW86HmjUkka4tas) canvas** to the selfie workflow (sign-in / optional proof steps / sign-off, Verifying / Retake states). It still shows the 7-step tick list.
- [ ] **Decide whether to add Ongoing's four-tab bar to the Narvent Design System**; its TabBar has three tabs.
- [ ] **Share the canvases** from their Share menus if the team needs them; they're private.
