import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import GradientFill from "./GradientFill";

const VIOLET = "#7D3BFF";
const VIOLET_TOP = "#9A7BFF";
const RING = "#9A6BFF";
const TINT = "#F3EDFF";

type Props = {
  size: number;
  uri?: string;
  /** shown on the gradient when there's no photo */
  initials?: string;
  onEdit?: () => void;
};

function PencilIcon({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 12 12" fill="none">
      <Path d="M1.5 10.5L2 8L8.5 1.5L10.5 3.5L4 10L1.5 10.5Z" fill="#FFFFFF" />
    </Svg>
  );
}

/** Ringed photo circle with the violet edit badge at bottom-right. */
export default function Avatar({ size, uri, initials = "AZ", onEdit }: Props) {
  const badge = Math.round(size * 0.28);
  return (
    <View style={{ width: size, height: size }}>
      <View style={[styles.ring, { borderRadius: size / 2 }]}>
        {uri ? (
          <Image
            source={{ uri }}
            style={{ width: "100%", height: "100%", borderRadius: size / 2 }}
          />
        ) : (
          <>
            <GradientFill
              colors={[VIOLET_TOP, VIOLET]}
              stops={[0, 1]}
              radius={size}
            />
            <Text style={[styles.initials, { fontSize: size / 3 }]}>
              {initials}
            </Text>
          </>
        )}
      </View>
      {onEdit && (
        <Pressable
          onPress={onEdit}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Change profile photo"
          style={[
            styles.badge,
            {
              width: badge,
              height: badge,
              borderRadius: badge / 2,
              right: -size * 0.04,
              bottom: size * 0.06,
            },
          ]}
        >
          <PencilIcon size={badge * 0.5} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  ring: {
    ...StyleSheet.absoluteFill,
    borderWidth: 1.5,
    borderColor: RING,
    backgroundColor: "#F8F4FF",
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },
  badge: {
    position: "absolute",
    backgroundColor: VIOLET,
    borderWidth: 2,
    borderColor: TINT,
    alignItems: "center",
    justifyContent: "center",
  },
  initials: { fontWeight: "700", color: "#FFFFFF" },
});
