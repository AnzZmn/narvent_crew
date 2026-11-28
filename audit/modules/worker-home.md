# Module: Worker Home (dashboard, earnings, payments, work details, chatbot)

**Status:** UI complete and navigable. 100% sample data, and every action handler is a no-op.

## Files
- Route: `src/app/(app)/(tabs)/index.tsx` (HomeTab)
- Kit: `components/export/expo-worker-home/` (45 files)
  - `WorkerHome.tsx` (dashboard cards), `WorkerHomeFlow.tsx` (in-component detail router)
  - `details/`: OngoingWork, Payments (+`.sample.tsx`), PaymentBreakdown, CompletedWorks, Performance, Earnings, Chatbot
  - `components/`: cards (Earnings, Payments, Performance, Rating, Statistics, OngoingWork, CompletedWorks), PayoutChart, PayoutRoute, PerformanceGauge, LocationMap (placeholder slot `map`), Chat{Bubble,Composer,Fab}, QuickReplies, `DetailScreen` (handles Android BackHandler), unused `TabBar.tsx`, `theme.ts` (`useGlass`), `money.ts` (`inr()`)
  - `types.ts`: types **and** `sampleWorkerHome` / `sampleWorkerDetails` fixtures
- Orphan routes that duplicate these details: `(tabs)/(ongoing|completed|earnings|payments)/…` (see [[navigation]] issue 2)

## Composition (HomeTab)
```
SwipeTabs(tab="index")
 └ SettingsCarousel(open, onClose, settings={onLogout: noop, onSave: noop, logo})   [[settings]]
    └ TabLoadGate(loading, ready, skeleton=<HomeSkeleton/>)
       └ WorkerHomeFlow(home=data, hideTabBar, onMenu=openSettings, onOverlayChange=setDetailOpen)
```
- Data: `useTabData(fetchHome, {refetchOnFocus:true})`, where `fetchHome` returns `sampleWorkerHome`. The Supabase test query on `workers` is commented out.
- Overlay: `setOverlay(detailOpen || settingsShown)` hides the tab bar (see [[navigation]]).
- `settingsShown` stays true until the close-slide animation ends, so the tab bar reappears after it.

## WorkerHomeFlow
- Local `route: DetailRoute|null` = `ongoing|payments|completed|performance|earnings|chat`, plus a selected `payment` → PaymentBreakdown.
- `details` defaults to `sampleWorkerDetails` (**HomeTab never passes `details`**, so details are always sample data).
- Unwired callbacks: `onUploadProof`, `onCurrentLocation`, `onSubmitWork`, `onPressPayment`, `onMonthPress`, `onChatSend` (Chatbot: if `onSend` returns a string it's appended as a bot reply, so there's no bot backend now), `map` (render slot).

## Data model (`types.ts`)
- `WorkerHomeData {name, performance{score,label}, earnings{monthTotal,bars[]}, rating{value,subtitle}, stats: Stat[], ongoing: OngoingWork, payments: Payment[], completed: CompletedWork}`
- `WorkerDetailsData {payments: PaymentEntry[], completed: CompletedWork[], performance{description,activity[]}, earnings{total,month,max,days: DayPayout[],activity[]}, chat: ChatItem[]}`
- `PaymentEntry = Payment & {status?: paid|pending|cancelled, breakdown?: PaymentBreakdown}`. `PaymentBreakdown` has numeric gross/base/travel/food/other/bonus/overtime/deductions/net/paid/pending + route.
- `PayoutStatus` has 5 values, but `PaymentEntry.status` only has 3 (inconsistent).
- **Money is mostly pre-formatted strings** (`"₹ 700"`) and numbers only in the breakdown. `inr()` exists, but the backend should send numbers (paise) and format on the client.
- `OngoingWork` is a single object, so only one ongoing job is supported.

## Issues
- Everything is sample data (`name: 'Adhil ck'`, etc.). There's no API layer.
- Settings `onLogout`/`onSave` are no-ops.
- The logo is `require`d from `expo-my-profile/assets` (a cross-kit asset dependency).
- `supabase` import is unused (commented-out test block wrapped in a stray `{ }` block statement).
- Ongoing-work actions (upload proof, submit work, current location) aren't implemented. This is the core worker job lifecycle (see [[discover]] for booking).
- The kit's `TabBar.tsx` is unused (the app uses the discover one).
