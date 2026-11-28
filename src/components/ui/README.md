# Shared UI

One theme, icon set and set of primitives for every kit in `src/components/`. These used to be copied into each kit; they were merged here so a token or icon is changed in one place.

```
theme.ts            C palette, VariantContext / useGlass, font(), FAMILY, MONO, EASE, backgrounds
icons.tsx           PATHS + Icon, BackArrow, Chevron, worker-home glyphs
GradientFill.tsx    absolute-fill SVG linear gradient
PrimaryButton.tsx   violet pill (height, fontSize, loading, icon)
IconTile.tsx        tinted square with an icon (size, iconSize, radius, flatColor)
Toast.tsx           dark pill under the header (offset)
Toggle.tsx          44×26 switch; visual-only when onChange is omitted
DetailHeader.tsx    back arrow + centred title
ScreenBackground.tsx lavender gradient (glass) / #F6F5FC (flat)
Avatar.tsx          ringed photo circle with edit badge
tabbar/             Home · Discover · Profile pill (iOS), tab icons
index.ts            barrel for app code (`@/components/ui`)
```

- **One variant context.** `VariantContext` decides glass (iOS) vs flat (Android) for every kit, so a `variant` override reaches borrowed components too.
- **Kit-specific colours kept their values** under their own names: `bodyNeutral`, `starYellow` (worker home), `glassTint`, `glassEdgeStrong` (discover). Profile keeps `glassSoft` / `glassEdge`, Settings uses `hair` for its row dividers.
- **Sizes come from props.** Each kit passes the sizes it was drawn with, e.g. Discover's job card uses `IconTile size={40} iconSize={20} radius={12}` and `PrimaryButton height={42} fontSize={13.5}`.
- **Imports:** kits import these files by relative path, because the design-sync web build has no `@/` alias. App routes can use `@/components/ui`.
