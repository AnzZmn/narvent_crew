import { StyleSheet, View } from "react-native";
import { Icon } from "./icons";
import { C, useGlass } from "./theme";

type Props = {
  d: string;
  size?: number;
  iconSize?: number;
  radius?: number;
  /** tile colour on Android (flat). Default: the same violet tint as glass. */
  flatColor?: string;
};

/** Violet-tinted rounded square holding a stroke icon. */
export default function IconTile({
  d,
  size = 34,
  iconSize = 18,
  radius = 10,
  flatColor,
}: Props) {
  const glass = useGlass();
  return (
    <View
      style={[
        styles.tile,
        { width: size, height: size, borderRadius: radius },
        !glass && flatColor ? { backgroundColor: flatColor } : null,
      ]}
    >
      <Icon d={d} size={iconSize} />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: C.tile,
  },
});
