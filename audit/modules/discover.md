# Module: Discover (job map, carousel, booking)

**Status:** The most functionally complete module: map, distance sort, slot picker, booking state and directions all work. Still on sample data, and bookings aren't saved.

## Files
- Route: `src/app/(app)/(tabs)/discover.tsx`. Not wrapped in SwipeTabs (by design: horizontal drags belong to the map and carousel). Passes `areaLabel`, `hideTabBar`, `onOverlayChange=setOverlay`.
- Kit: `components/export/expo-discover/` (45 files)
  - `DiscoverFlow.tsx` (363 LOC, orchestrator), `index.ts` (barrel, also exports `TabBar`/`Tab` used by [[navigation]])
  - Map: `JobMap` (react-native-maps, `PROVIDER_GOOGLE` + `mapStyle.ts` on Android, default Apple Maps on iOS), `JobMarker`, `PriceMarker`, `UserLocationMarker`, `LocateButton`
  - List/sheet: `JobCarousel`, `JobCard`, `JobSheet`, `JobDetails`, `SlotPicker`, `DayPill`, `TimePill`, `BookingConfirmed`, `Toast`
  - Header/filter: `DiscoverHeader`, `TradeChips`/`TradeChip`, `StatStrip`
  - `hooks/useUserLocation.ts`, `utils/{geo,slots,format,directions}.ts`, `sampleJobs.ts` (`SAMPLE_JOBS`, `SAMPLE_USER`, Kochi area)
  - `app-files/`: the kit's demo routes (not live)

## Behaviour
- **Demo mode:** `jobs` prop undefined → `SAMPLE_JOBS`, and the user location is `SAMPLE_USER`. **The device location isn't requested in demo mode** (`useUserLocation(..., enabled = !userLocation && !demo)`). Because the route passes no `jobs`, real GPS is never used right now.
- `useUserLocation`: foreground permission → last known → `getCurrentPositionAsync(Balanced)`. Status values are `loading|granted|denied|error`, and it falls back to the `fallback` location.
- Jobs are sorted by haversine `distanceKm` from the user, `formatKm` labels, and a trade filter (`'All'|Trade`).
- Selecting a card syncs the map marker and the carousel. `JobMapHandle` ref controls the camera.
- Sheet: `buildDays(SHEET_DAYS)` → day pills. Availability comes from `getAvailability(job, day)` if given, otherwise `demoAvailability` (a deterministic "Full" pattern, past hours today marked full).
- `book()`: builds `Booking{jobId, date: day.key, time, label}` → `await onBook?.()`. If it throws, it shows a toast "Couldn't book that slot", otherwise it stores it in local `bookings` and shows `BookingConfirmed`. Reopening a booked job shows the confirmed state.
- Directions: `onDirections ?? openDirections` (Apple `maps://`, Android `google.navigation:`, web fallback).
- `onOverlayChange(sheetOpen)` hides the global tab bar while the sheet is open.

## Contract (`DiscoverFlowProps`)
`jobs?, loading?, userLocation?, fallbackLocation?, areaLabel?, variant?, hideTabBar?, tabBarBottom?, onTabChange?, onOverlayChange?, initialBookings?, getAvailability?, onBook?, onDirections?`. The integration points for a backend are already clean.

## Data model (`types.ts`)
- `Trade = Electrical|Plumbing|Carpentry|Painting|Helper` (a closed union, the backend needs a matching enum)
- `Job {id, trade, title, area, city?, coordinate: LatLng, pay: number, payUnit: fixed|per day|per hour, when, urgent?, slotsNote?, duration, description, requirements[], client{name, rating, jobsPosted}}`
- `Day {date, key, short, dayNum, long}`, `TimeSlot {time, full}`, `Booking {jobId, date, time, label}`

## Issues
- **Uncommitted change removed `<DiscoverHeader>` from the render** (subtitle, trade chips, header height). `DiscoverHeader` is still imported and `onFilter`/`subtitle`/`trades` are still computed, so **the trade filter can't be reached** and `headerH` stays at its default. Either this is intentional and in progress, or it's a regression.
- No backend: `onBook` is missing, so bookings live only in component state and disappear on reload.
- Booking isn't tied to [[worker-home]] "ongoing work". The lifecycle from booked → ongoing → completed → paid isn't modelled anywhere.
- `Booking.label` is a display string stored in the model.
- Google Maps API key only for Android (`MAPS_ANDROID_API_KEY`). iOS uses Apple Maps, which is fine.
- `discover.tsx` header comment "Copy to: app/(tabs)/discover.tsx" (kit leftover).
- Duplicate: `expo-discover-header-tabbar/` (unused alternative DiscoverHeader + TabBar).
