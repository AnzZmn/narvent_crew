import { useMemo } from "react";
import Svg, { Path, Rect } from "react-native-svg";
import { create } from "qrcode";
import { C } from "./theme";

type Props = {
  value: string;
  /** max width and height; snapped down so every module is a whole number of pixels */
  size: number;
  color?: string;
  background?: string;
  /** quiet zone in modules (scanners need at least 2; the spec says 4) */
  margin?: number;
  accessibilityLabel?: string;
};

/**
 * A scannable QR code drawn with react-native-svg. One path of row runs, and a whole-pixel
 * module size, so there are no hairline seams between modules.
 */
export default function QrCode({
  value,
  size,
  color = C.ink,
  background = C.white,
  margin = 3,
  accessibilityLabel,
}: Props) {
  const { d, n } = useMemo(() => {
    const m = create(value, { errorCorrectionLevel: "M" }).modules;
    let path = "";
    for (let r = 0; r < m.size; r++) {
      let c = 0;
      while (c < m.size) {
        if (!m.get(r, c)) {
          c++;
          continue;
        }
        const start = c;
        while (c < m.size && m.get(r, c)) c++;
        path += `M${start + margin} ${r + margin}h${c - start}v1h${start - c}z`;
      }
    }
    return { d: path, n: m.size + margin * 2 };
  }, [value, margin]);

  const px = Math.max(1, Math.floor(size / n)) * n;

  return (
    <Svg
      width={px}
      height={px}
      viewBox={`0 0 ${n} ${n}`}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="image"
    >
      <Rect width={n} height={n} fill={background} />
      <Path d={d} fill={color} />
    </Svg>
  );
}
