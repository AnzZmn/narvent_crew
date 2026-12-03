import { createContext, useContext } from "react";
import { Easing, Platform, TextStyle } from "react-native";

/**
 * Shared Narvent theme. Merged from the per-kit copies (worker-home, discover,
 * profile-v2, settings). Where two kits used the same token name for different
 * colours, the odd one out got its own name so no screen changed colour:
 * bodyNeutral, starYellow (worker-home), glassTint, glassEdgeStrong (discover).
 */

export type Variant = "glass" | "flat";

/** iOS → glass, Android → flat. Override with a kit's `variant` prop. */
export const VariantContext = createContext<Variant>(
  Platform.OS === "ios" ? "glass" : "flat",
);
export const useGlass = () => useContext(VariantContext) === "glass";

export const C = {
  // brand
  violet: "#7D3BFF",
  violetTop: "#9A7BFF",
  violetSoft: "#9A7BFF",
  purple: "#7D69FF",
  purplePressed: "#5A44E0",
  bar: "#855CF8",

  // text
  ink: "#0E0E14",
  ink2: "#181818",
  body: "#4A4766",
  /** worker-home body text */
  bodyNeutral: "#444444",
  sub: "#6B6788",
  grey: "#7A7A7A",
  muted: "#8B87A8",
  faint: "#A6A3BF",
  meta: "#7C71C7",
  idle: "#6E6A88",
  navIdle: "#7B7795",
  markerInk: "#2B2540",
  white: "#FFFFFF",

  // chips, tiles, tags
  chipBg: "#E8E4FB",
  chipText: "#6C5ECF",
  me: "#6C5ECF",
  tagText: "#5B49C9",
  tint: "#F3EDFF",
  tile: "rgba(125,105,255,0.14)",
  track: "rgba(125,59,255,0.14)",
  dashed: "#B9AEFF",
  outline: "#C9C0FF",
  toggleOff: "#D9D5EA",
  lime: "#C8F000",

  // lines
  line: "#EDEBF7",
  divider: "#E7E4F2",
  inputBorder: "#E7E4F2",
  hair: "rgba(14,14,20,0.06)",

  // status
  danger: "#E5484D",
  dangerBg: "#FDECEC",
  dangerText: "#C4363A",
  dangerBorder: "#FF8A94",
  cancelled: "#FF8A94",
  red: "#FF5A5F",
  redPressed: "#F04B50",
  ok: "#2F8F5B",
  bad: "#D93A44",
  amber: "#F2B544",
  pendingBg: "#FFF4C2",
  pendingText: "#8A6A00",
  /** "Paid" status chip */
  paidBg: "#E3F3EA",
  paidText: "#1F6E44",
  /** Booked job (Discover card + map pin). booked: solid green, white text passes 4.5:1 */
  booked: "#1F7A4C",
  /** gradient top for booked buttons (glass) */
  bookedTop: "#2E9A63",
  /** card background: a clean mint, light enough that the green accents carry the colour */
  bookedBg: "#F4FBF7",
  bookedLine: "#A6D9BC",
  /** icon tile, soft chips and soft buttons */
  bookedTile: "#DDF2E6",
  /** secondary text on bookedBg (≈6:1) */
  bookedSub: "#3E6A53",
  /**
   * Booking waiting for HR approval: a calm "in review" blue, apart from the violet theme,
   * green (approved), red (declined) and amber (Home alert).
   * awaiting: solid, white text ≈6:1; also the accent text on awaitingBg (≈5.7:1)
   */
  awaiting: "#1D5FB8",
  /** gradient top for awaiting buttons (glass) */
  awaitingTop: "#2D6CC6",
  awaitingBg: "#F4F8FE",
  awaitingLine: "#A9C8EE",
  /** icon tile, soft chips, soft buttons and the Ongoing notice */
  awaitingTile: "#DDEBFB",
  /** secondary text on awaitingBg / awaitingTile (≈7:1) */
  awaitingSub: "#24497A",
  /**
   * Home "Your availability": the one teal card on Home, a hue no other surface uses
   * (violet theme, green approved, blue awaiting, red declined, amber Home alert).
   */
  availBg: "#ECF8F6",
  availLine: "#9ED8D0",
  /** day pills, the slots box and the edit button on availBg */
  availRaised: "#FFFFFF",
  /** slot chips and the icon tile */
  availTile: "#D6F1EC",
  /** secondary text on availBg (6.7:1) and on white (7.2:1) */
  availSub: "#2F5F5A",
  /** switch on, selected day, slot text, icons. White on it 6.5:1; on availTile 5.4:1 */
  availAccent: "#0B6A63",
  /** weekday on the selected (availAccent) day pill (5.5:1) */
  availOnAccent: "#DDF0EE",
  /** switch track when off */
  availOff: "#B9DCD6",
  /**
   * Amber "needs your attention": the Home next-job alert.
   * attnInk on attnBg 10.2:1, attnText on attnBg 6.7:1, attnInk on attnTile 8.2:1.
   */
  /**
   * Profile cover band: deep indigo → violet → magenta, diagonal (indigo top-right, where the white
   * edit button sits: 9.2:1). Magenta appears nowhere else, so the profile header stands apart.
   */
  coverFrom: "#1E1660",
  coverMid: "#5B21B6",
  coverTo: "#C026D3",
  /**
   * Coordinator portal "people have arrived": a solid deep-violet card, the one filled card on
   * the portal. White on arrived 9.0:1, arrivedSub 7.0:1, lime ping 6.8:1.
   */
  arrived: "#4B2BB8",
  arrivedSub: "rgba(255,255,255,0.86)",
  arrivedRaised: "rgba(255,255,255,0.16)",
  attnBg: "#FFF1C7",
  attnBorder: "#F2B544",
  attnTile: "#FBD675",
  attnInk: "#4A3700",
  attnText: "#6B5000",
  star: "#F5A524",
  /** worker-home rating star */
  starYellow: "#FFEE00",
  starOff: "#C9C9C9",
  scrim: "rgba(20,14,50,0.34)",

  // Android (flat)
  flatBg: "#F6F5FC",
  flatLine: "#EDEBF7",
  flatInput: "#E7E4F2",
  flatSoft: "#EDE8FB",

  // iOS (glass)
  glassSoft: "rgba(255,255,255,0.55)",
  glassEdge: "rgba(255,255,255,0.72)",
  glassInput: "rgba(255,255,255,0.5)",
  glassFill: "rgba(255,255,255,0.62)",
  /** discover: violet-tinted glass (chips, soft buttons) */
  glassTint: "rgba(125,59,255,0.10)",
  /** discover: brighter glass edge */
  glassEdgeStrong: "rgba(255,255,255,0.8)",
};

/** Glass screen background (profile, worker home): 190° #E6DEFF → #F3F0FF (45%) → #E9E3FF */
export const BG = {
  colors: ["#E6DEFF", "#F3F0FF", "#E9E3FF"],
  stops: [0, 0.45, 1],
};

/** Settings glass background (190deg lavender wash) */
export const GLASS_BG = {
  colors: ["#EDE4FF", "#F6F2FF", "#EFE7FF"],
  stops: [0, 0.46, 1],
};

/** Discover: top fade over the map, behind the title + chips */
export const HEADER_FADE = {
  glass: {
    colors: ["#E6DEFF", "rgba(236,230,255,0.88)", "rgba(236,230,255,0)"],
    stops: [0, 0.52, 1],
  },
  flat: {
    colors: ["#F6F5FC", "rgba(246,245,252,0.9)", "rgba(246,245,252,0)"],
    stops: [0, 0.52, 1],
  },
};

/** Discover: job sheet background (glass) */
export const SHEET_BG = { colors: ["#EEE8FF", "#F8F6FF"], stops: [0, 0.4] };

/** Fill these after loading DM Sans with expo-font. undefined = system font. */
export const FAMILY: Record<"400" | "500" | "600" | "700", string | undefined> =
  {
    "400": undefined,
    "500": undefined,
    "600": undefined,
    "700": undefined,
  };

/** stand-in for DM Mono on small labels */
export const MONO = Platform.select({ ios: "Menlo", default: "monospace" });

export const font = (
  weight: keyof typeof FAMILY,
  size: number,
  color: string = C.ink,
  lineHeight?: number,
): TextStyle => ({
  fontSize: size,
  color,
  fontWeight: weight,
  ...(FAMILY[weight] ? { fontFamily: FAMILY[weight] } : null),
  ...(lineHeight ? { lineHeight } : null),
});

export const GAP = 14;

/** iOS sheet curve: page slides, sheets, tab highlight */
export const EASE = Easing.bezier(0.32, 0.72, 0, 1);
export const SLIDE_MS = 420;

/** Settings carousel + detail timing (.5s cubic-bezier(.22,.8,.26,1) in the mockup) */
export const CAROUSEL_SLIDE_MS = 500;
export const DETAIL_MS = 280;
