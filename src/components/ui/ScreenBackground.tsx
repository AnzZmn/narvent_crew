import { StyleSheet, View } from "react-native";
import GradientFill from "./GradientFill";
import { BG, C, useGlass } from "./theme";

type Props = {
  /** glass gradient. Default: the profile / worker-home lavender (BG). Settings passes GLASS_BG. */
  gradient?: { colors: string[]; stops: number[] };
};

/** Glass: lavender gradient. Flat: #F6F5FC. Always opaque, so it fully covers what's behind. */
export default function ScreenBackground({ gradient = BG }: Props) {
  const glass = useGlass();
  return (
    <View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        { backgroundColor: glass ? gradient.colors[1] : C.flatBg },
      ]}
    >
      {glass && (
        <GradientFill
          colors={gradient.colors}
          stops={gradient.stops}
          from={[0.59, 0]}
          to={[0.41, 1]}
        />
      )}
    </View>
  );
}
