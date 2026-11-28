import { PATHS } from "../ui/icons";
import type { Trade } from "./types";

/** Icon path for each trade. */
export const TRADE_ICON: Record<Trade, string> = {
  Electrical: PATHS.bolt,
  Plumbing: PATHS.wrench,
  Carpentry: PATHS.hammer,
  Painting: PATHS.roller,
  Helper: PATHS.box,
};
