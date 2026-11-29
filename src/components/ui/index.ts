// Shared Narvent UI: one theme, icon set and set of primitives for every kit.
// Kits import these files by relative path (the design-sync web build has no "@/" alias).
export * from "./theme";
export * from "./icons";
export { default as GradientFill } from "./GradientFill";
export { default as IconTile } from "./IconTile";
export { default as PrimaryButton } from "./PrimaryButton";
export { default as Toast } from "./Toast";
export { default as Toggle } from "./Toggle";
export { default as DetailHeader } from "./DetailHeader";
export { default as ScreenBackground } from "./ScreenBackground";
export { default as Avatar } from "./Avatar";
export {
  default as TabBar,
  TABS,
  TAB_BAR_HEIGHT,
  TAB_BAR_WIDTH,
} from "./tabbar/TabBar";
export type { Tab } from "./tabbar/TabBar";
export { HomeIcon, DiscoverIcon, OngoingIcon, ProfileIcon } from "./tabbar/TabIcons";
