## How to build with Narvent

These are the Narvent Crew app's **React Native** components, compiled for the web with react-native-web. Everything is on `window.Narvent`. Two areas:
- **Discover** (find work): `JobCard`, `JobSheet`, `JobDetails`, `SlotPicker`, `TradeChips`, `DiscoverHeader`, `PriceMarker`, `LocateButton`, `TabBar`, `Panel`, `PrimaryButton`, `SoftButton`, `InfoChip`, …
- **Profile** (My Profile + its pages): `ProfileScreen`, `IdentityCard`, `CompletionCard`, `Segmented`, `FieldGrid`, `TextField`, `Toggle`, `SelectChip`, `SkillTag`, `DashedChip`, `SkillsSummary`, `WorkCard`, `DocumentRow`, `DocProgress`, `ManageRow`, `PageHeader`, `Card`, `SoftPill`, `SkillsPage`, `BankPage`, `DocumentsPage`, …

Both areas share one set of primitives (`PrimaryButton`, `Toast`, `IconTile`, `Toggle`, `ScreenBackground`, `Icon`) and one `VariantContext`. The `Profile*` names (`ProfilePrimaryButton`, `ProfileToast`, `ProfileIconTile`, `ProfileVariantContext`) are the same components under older names. Sizes come from props: Discover cards use `IconTile size={40} iconSize={20} radius={12}` and `PrimaryButton height={42} fontSize={13.5}`; profile uses the defaults (34px tile, 48px button).

### Wrap the screen

`JobSheet`, `TabBar`, `DiscoverHeader`, `PageHeader` and the toasts read safe-area insets and throw without a provider. Wrap every design once in `SafeAreaProvider` with `initialMetrics`:

```jsx
const { SafeAreaProvider } = window.Narvent;
const metrics = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } };
<SafeAreaProvider initialMetrics={metrics}>{/* screen */}</SafeAreaProvider>
```

Look: one context for everything. `VariantContext` (also exported as `ProfileVariantContext`) takes `"flat"` (Android, the web default: white surfaces) or `"glass"` (iOS: frosted blur + gradients). Glass needs a coloured backdrop: the map for Discover, and for Profile the lavender `linear-gradient(190deg, #E6DEFF, #F3F0FF 45%, #E9E3FF)` (or `ScreenBackground`).

### Styling idiom

- **Components are styled by their props**, not CSS classes. Examples: `tone="danger"` (`InfoChip`), `selected` / `multi` (`SelectChip`), `editing` (`FieldGrid`), `message={{ text, tone: "ok" | "bad" | "muted" }}` (`TextField`), `loading` / `disabled` (`ProfilePrimaryButton`), `busy` (`PrimaryButton`). Many accept `style` (a React Native style object).
- **Your own layout glue** is plain HTML/CSS with the tokens in `tokens.css`:
  - Shared: `--nv-violet` (primary), `--nv-violet-top`, `--nv-ink`, `--nv-body`, `--nv-muted`, `--nv-faint`, `--nv-chip-bg`, `--nv-tag-text`, `--nv-tile`, `--nv-hair`, `--nv-danger`, `--nv-white`, `--nv-flat-bg` (page background), `--nv-flat-line`, `--nv-flat-soft`.
  - Discover glass: `--nv-glass-tint` (violet-tinted chips and soft buttons), `--nv-glass-edge-strong`, `--nv-glass-fill`. Also `--nv-sub`, `--nv-star`, `--nv-scrim`.
  - Profile-only: `--nv-ok`, `--nv-bad`, `--nv-amber`, `--nv-track`, `--nv-outline`, `--nv-dashed`, `--nv-flat-input`, `--nv-glass-input`, `--nv-glass-soft`, `--nv-glass-edge`.
  - Radii: `--nv-radius-chip`, `--nv-radius-pill`, `--nv-radius-card`, `--nv-radius-sheet`.
- **Icons:** `Icon` takes an SVG path `d`. All paths are in one `PATHS` (`PROFILE_PATHS` is the same object): trades, map, `pencil`, `bank`, `doc`, `card`, `briefcase`, `camera`, …. `TRADE_ICON[trade]` maps a trade to its path. Tab icons: `HomeIcon`, `DiscoverIcon`, `ProfileIcon`.

### Gotchas

- `TabBar`, `LocateButton`, the toasts, `JobCarousel`, `JobSheet` and `PageHeader` position themselves **absolutely**. Put them in a `position: relative` container with an explicit height, usually the phone-sized screen.
- Plain DOM children inside `Panel` / `Card` need `position: relative`, or the glass layers paint over them. Rows (`DocumentRow`, `ManageRow`, `FieldCell`) go straight into `Card style={{ paddingHorizontal: 14 }}`.
- `DashedChip` adds its own "+", so pass `label="Earthing"`, not `"+ Earthing"`.
- `JobSheet`, `BottomSheet`, `SlidePage` and the toasts animate in. Render them already open.
- Data is real: `SAMPLE_JOBS` for jobs, `sampleProfile` for a full `ProfileData` (documents, completion, bank), `buildDays(count, fromDate)`, `formatINR`.

### Where the truth lives

Read `tokens.css` / `tokens.json` and `components/bundle.css` first. For each component, read `components/<Name>/README.md` and its props in `components/index.d.ts`.

### Example

```jsx
const { SafeAreaProvider, ProfileVariantContext, IdentityCard, CompletionCard, sampleProfile: p } = window.Narvent;
<SafeAreaProvider initialMetrics={metrics}>
  <ProfileVariantContext.Provider value="glass">
    <div style={{ position: "relative", height: 844, padding: 14, background: "linear-gradient(190deg, #E6DEFF, #F3F0FF 45%, #E9E3FF)" }}>
      <IdentityCard name={p.name} initials={p.initials} nuId={p.nuId} verified workDone={p.workDone}
        stats={[{ value: "65%", label: "Work done" }, { value: "4.8", label: "Rating" }, { value: "24", label: "Jobs" }]}
        onCopyId={() => {}} onShowQr={() => {}} />
      <div style={{ height: 12 }} />
      <CompletionCard total={p.completion.total} missing={p.completion.missing} onAdd={() => {}} />
    </div>
  </ProfileVariantContext.Provider>
</SafeAreaProvider>
```
