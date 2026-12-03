import Svg, { Circle, Path, Rect } from "react-native-svg";
import { C } from "./theme";

/**
 * 24×24 stroke paths, lifted from the mockups. Merged from the discover,
 * profile-v2 and settings icon sets. Settings drew its own phone and pin;
 * those are kept as phoneAlt / pinAlt so its rows look the same.
 */
export const PATHS = {
  // trades
  bolt: "M13 3 5 13.5h6L10 21l8-10.5h-6L13 3Z",
  wrench:
    "M14.5 5.5a4 4 0 0 0-5.3 5.3L4 16l4 4 5.2-5.2a4 4 0 0 0 5.3-5.3l-2.6 2.6-2.6-.7-.7-2.6 2.6-2.6Z",
  hammer: "M4 20l8.5-8.5M10 7l3-3 7 7-3 3-2-2-2 2-3-3 2-2-2-2Z",
  roller: "M5 4h12v5H5V4Zm12 2.5h2v5h-7V14m-1 0h2v6h-2v-6Z",
  box: "M4 8l8-4 8 4v8l-8 4-8-4V8Zm0 0 8 4 8-4M12 12v8",

  // map + job
  clock: "M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  map: "M9 5 3 7.5v12L9 17l6 2.5 6-2.5V5l-6 2.5L9 5Zm0 0v12m6-9.5v12",
  locate: "M20 4 4 11l7 2 2 7 7-16Z",
  pin: "M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21Zm2.5-11.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z",
  star: "m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z",

  // actions
  check: "M5 12.5 10 17l9-10",
  checkSm: "M2.5 6.2 5 8.5l4.5-5",
  close: "M7 7l10 10M17 7 7 17",
  pencil: "M4 20h4L19 9l-4-4L4 16v4ZM13.5 6.5l4 4",
  pencilSm: "M4 20h4L19 9l-4-4L4 16v4Z",
  copy: "M10.5 8h7A2.5 2.5 0 0 1 20 10.5v7a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 8 17.5v-7A2.5 2.5 0 0 1 10.5 8ZM16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8",
  camera:
    "M4 8.5h3l1.6-2.5h6.8L17 8.5h3V19H4V8.5ZM15 13.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  qr: "M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h2.5v2.5H14V14Zm3.5 3.5H20V20h-2.5v-2.5ZM14 19v1m6-6v1",
  /** magnifier */
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm9 2-4.2-4.2",
  /** picture (gallery) */
  image: "M4.5 5h15A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5v-11A1.5 1.5 0 0 1 4.5 5ZM3 15.5l5-5 4 4 2.5-2.5L21 18M15.5 9.5h.01",
  /** graduation cap (education) */
  cap: "M2.5 9.5 12 5l9.5 4.5L12 14 2.5 9.5ZM6.5 11.5V16c0 1.4 2.5 3 5.5 3s5.5-1.6 5.5-3v-4.5M21.5 9.5V15",
  /** scan frame: four corners and a scan line */
  scan: "M4 8V6a2 2 0 0 1 2-2h2m8 0h2a2 2 0 0 1 2 2v2M4 16v2a2 2 0 0 0 2 2h2m8 0h2a2 2 0 0 0 2-2v-2M4 12h16",
  /** two people */
  team: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm-6 9c0-3 2.7-5 6-5s6 2 6 5m1-9a3 3 0 1 0-1.5-5.6M17 15c2.4.4 4 2.2 4 4.5",
  lock: "M7 11h10a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2Zm1.5 0V8.5a3.5 3.5 0 0 1 7 0V11",
  chevronDown: "M6 9l6 6 6-6",
  chevronRight: "M9 6l6 6-6 6",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  trash: "M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12",

  // profile + settings
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8c0-3.3 3.1-5.5 7-5.5s7 2.2 7 5.5",
  briefcase: "M4 7h16v12H4V7Zm5 0V5h6v2M4 12h16",
  bank: "M3 7.5h18v10a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5v-10Zm0 0 .9-2.1A1.5 1.5 0 0 1 5.3 4.5h13.4a1.5 1.5 0 0 1 1.4.9l.9 2.1M3 11h18M7 15.5h3",
  doc: "M7 3.5h7l4 4v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1Zm7 0v4h4M9 12.5h6M9 16h4",
  card: "M3.5 6.5h17v11h-17v-11ZM7 10.5h4M7 13.5h6M15 10h2.5v4H15v-4Z",
  car: "M5 15.5V12l1.8-4.2A1.5 1.5 0 0 1 8.2 7h7.6a1.5 1.5 0 0 1 1.4.8L19 12v3.5M5 15.5h14M5 15.5V18m14-2.5V18M8 12.5h.01M16 12.5h.01",
  phone:
    "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1Z",
  phoneAlt:
    "M5 4.5h3.2l1.6 4-2 1.3a10 10 0 0 0 5.4 5.4l1.3-2 4 1.6v3.2A1.5 1.5 0 0 1 17 19.5 13.5 13.5 0 0 1 3.5 6 1.5 1.5 0 0 1 5 4.5Z",
  pinAlt:
    "M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  bell: "M6 16.5V11a6 6 0 1 1 12 0v5.5l1.5 2h-15l1.5-2ZM10 20.5h4",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-10v5.5M12 7.6v.1",
  list: "M8 6.5h11M8 12h11M8 17.5h11M4.5 6.5h.1M4.5 12h.1M4.5 17.5h.1",
  shield:
    "M12 3 5 5.8v5.4c0 4.3 3 8 7 9.3 4-1.3 7-5 7-9.3V5.8L12 3Zm-3 9 2.2 2.2L15.5 10",
  mail: "M3.5 6h17v12h-17V6Zm0 0 8.5 7 8.5-7",
  headset:
    "M4.5 14v-2a7.5 7.5 0 0 1 15 0v2M4.5 14H7a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H5.5a1 1 0 0 1-1-1v-4Zm15 0H17a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1h1.5a1 1 0 0 0 1-1v-4Z",
  logout: "M15 4h3a1.5 1.5 0 0 1 1.5 1.5v13A1.5 1.5 0 0 1 18 20h-3M10 16l-4-4 4-4M6 12h10",
  chat: "M4 20l1.3-3.9A8 8 0 1 1 8 19l-4 1Z",
  gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z",
  calendar: "M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19V7A1.5 1.5 0 0 1 5 5.5ZM8 3v4M16 3v4M3.5 10h17",
  flag: "M5 21V4m0 0h11l-2 4 2 4H5",
  timer: "M12 8v5l2.5 1.5M9.5 2.5h5M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z",
  alert: "M12 4 2.5 20h19L12 4ZM12 10v4.5M12 17.2v.1",
  wallet: "M4 7.5A2.5 2.5 0 0 1 6.5 5H18v2.5M4 7.5V17a2 2 0 0 0 2 2h13a1 1 0 0 0 1-1v-9.5a1 1 0 0 0-1-1H6.5A2.5 2.5 0 0 1 4 7.5ZM16 13.5h.01",
};

export type IconName = keyof typeof PATHS;

type IconProps = {
  d: string;
  size?: number;
  color?: string;
  strokeWidth?: number;
  fill?: boolean;
  viewBox?: string;
};

/** One stroke (or filled) path. Pass `d={PATHS.x}`. */
export function Icon({
  d,
  size = 18,
  color = C.violet,
  strokeWidth = 1.7,
  fill = false,
  viewBox = "0 0 24 24",
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox={viewBox} fill="none">
      <Path
        d={d}
        fill={fill ? color : "none"}
        stroke={fill ? "none" : color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function BackArrow({ color = C.ink }: { color?: string }) {
  return (
    <Svg width={22} height={16} viewBox="0 0 22 16" fill="none">
      <Path
        d="M21 8H2M2 8L8.4 1.6M2 8L8.4 14.4"
        stroke={color}
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** Row disclosure chevron (settings) */
export function Chevron() {
  return (
    <Svg width={8} height={13} viewBox="0 0 8 13" fill="none">
      <Path
        d="M1.5 1.5 6.5 6.5l-5 5"
        stroke={C.faint}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

// ── Fixed-size glyphs (worker home) ─────────────────────────────────────

export function MenuIcon() {
  return (
    <Svg width={20} height={14} viewBox="0 0 20 14" fill="none">
      <Path
        d="M1 1h18M1 7h18M1 13h12"
        stroke={C.ink}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function ChevronRight({ color = C.purple }: { color?: string }) {
  return (
    <Svg width={7} height={11} viewBox="0 0 7 11" fill="none">
      <Path
        d="M1 1l4.4 4.5L1 10"
        stroke={color}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const STAR =
  "M11 0l3.2 7h7.3l-5.9 4.4 2.2 7.2L11 14.2 4.2 18.6l2.2-7.2L.5 7h7.3L11 0Z";
export function Star({ size, on }: { size: number; on: boolean }) {
  return (
    <Svg width={size} height={(size * 21) / 22} viewBox="0 0 22 21" fill="none">
      <Path d={STAR} fill={on ? C.starYellow : C.starOff} />
    </Svg>
  );
}

export function CameraIcon() {
  return (
    <Svg width={17} height={15} viewBox="0 0 17 15" fill="none">
      <Rect
        x={0.9}
        y={3.3}
        width={15.2}
        height={10.8}
        rx={2.6}
        stroke="#fff"
        strokeWidth={1.5}
      />
      <Circle cx={8.5} cy={8.7} r={2.9} stroke="#fff" strokeWidth={1.5} />
      <Path
        d="M5.6 3.3 6.7 1h3.6l1.1 2.3"
        stroke="#fff"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ClockIcon() {
  return (
    <Svg width={12} height={12} viewBox="0 0 12 12" fill="none">
      <Circle cx={6} cy={6} r={5.2} stroke={C.meta} strokeWidth={1.2} />
      <Path
        d="M6 3.2V6l2 1.4"
        stroke={C.meta}
        strokeWidth={1.2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function CashIcon() {
  return (
    <Svg width={12} height={12} viewBox="0 0 12 12" fill="none">
      <Rect
        x={0.6}
        y={2.4}
        width={10.8}
        height={7.2}
        rx={1.4}
        stroke={C.meta}
        strokeWidth={1.2}
      />
      <Path d="M3 6h6" stroke={C.meta} strokeWidth={1.2} strokeLinecap="round" />
    </Svg>
  );
}

export function CarIcon() {
  return (
    <Svg width={14} height={12} viewBox="0 0 14 12" fill="none">
      <Path
        d="M1.2 8.4V6l1.4-3h8.8L13 6v2.4H1.2Z"
        stroke={C.meta}
        strokeWidth={1.2}
        strokeLinejoin="round"
      />
      <Circle cx={3.6} cy={9} r={1.2} stroke={C.meta} strokeWidth={1.2} />
      <Circle cx={10.4} cy={9} r={1.2} stroke={C.meta} strokeWidth={1.2} />
    </Svg>
  );
}

export function CaretDown() {
  return (
    <Svg width={10} height={6} viewBox="0 0 10 6" fill="none">
      <Path
        d="M1 1L5 5L9 1"
        stroke={C.purple}
        strokeWidth={1.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function SendIcon() {
  return (
    <Svg width={17} height={17} viewBox="0 0 17 17" fill="none">
      <Path
        d="M2 11.6 11.4 2.2l3.4 3.4L5.4 15 2 15.4 2 11.6Z"
        stroke={C.purple}
        strokeWidth={1.4}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function MapPin() {
  return (
    <Svg width={22} height={28} viewBox="0 0 22 28" fill="none">
      <Path
        d="M11 27.5C11 27.5 21 16.6 21 10.6 21 5.02 16.52.5 11 .5S1 5.02 1 10.6C1 16.6 11 27.5 11 27.5Z"
        fill={C.purple}
        stroke="#fff"
        strokeWidth={1.4}
      />
      <Path d="M11 6.5l4.2 3.4v5.1H6.8V9.9L11 6.5Z" fill="#fff" />
    </Svg>
  );
}

export function PinSmall() {
  return (
    <Svg width={11} height={14} viewBox="0 0 11 14" fill="none">
      <Path
        d="M5.5 13.2S10.3 7.9 10.3 5.2A4.8 4.8 0 1 0 .7 5.2c0 2.7 4.8 8 4.8 8Z"
        fill="#fff"
      />
    </Svg>
  );
}

export function SearchIcon() {
  return (
    <Svg width={11} height={11} viewBox="0 0 12 12" fill="none">
      <Circle cx={5.2} cy={5.2} r={3.6} stroke="#fff" strokeWidth={1.3} />
      <Path
        d="M8.2 8.2 10.8 10.8"
        stroke="#fff"
        strokeWidth={1.3}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function LayersIcon() {
  return (
    <Svg width={11} height={11} viewBox="0 0 12 12" fill="none">
      <Path
        d="M1.4 3.2 4.6 1.6l2.8 1.6 3.2-1.6v7.2L7.4 10.4 4.6 8.8 1.4 10.4V3.2Z"
        stroke="#fff"
        strokeWidth={1.2}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function NavigateIcon() {
  return (
    <Svg width={11} height={11} viewBox="0 0 12 12" fill="none">
      <Path
        d="M10.8 1.2 1.2 5.4l3.9 1.5 1.5 3.9 4.2-9.6Z"
        stroke="#fff"
        strokeWidth={1.2}
        strokeLinejoin="round"
      />
    </Svg>
  );
}
