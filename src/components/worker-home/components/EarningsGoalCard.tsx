import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import Surface from "./Surface";
import { inr } from "./money";
import { ChevronRight } from "../../ui/icons";
import { C, font, MONO } from "../../ui/theme";
import type { EarningsPeriod } from "../types";

type Period = "week" | "month";
type Props = {
  week: EarningsPeriod;
  month: EarningsPeriod;
  initial?: Period;
  onOpen?: () => void;
};

const R = 28;
const STROKE = 8;
const SIZE = (R + STROKE / 2) * 2;
const CIRC = 2 * Math.PI * R;
const BAR_MAX = 52;

/** Weekly / monthly earnings against a goal: amount, progress ring, bars, link to payouts. */
export default function EarningsGoalCard({
  week,
  month,
  initial = "week",
  onOpen,
}: Props) {
  const [pressed, setPressed] = useState(false);
  const [period, setPeriod] = useState<Period>(initial);
  const p = period === "week" ? week : month;
  const pct =
    p.goal > 0 ? Math.min(100, Math.round((p.earned / p.goal) * 100)) : 0;
  const max = Math.max(1, ...p.bars.map((b) => b.value));

  return (
    <Surface tone="card" radius={22} style={styles.card}>
      <View style={styles.top}>
        <Text style={styles.heading}>Earnings</Text>
        <View style={styles.segment} accessibilityRole="tablist">
          {(["week", "month"] as const).map((k) => {
            const on = period === k;
            return (
              <Pressable
                key={k}
                onPress={() => setPeriod(k)}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                hitSlop={{ top: 7, bottom: 7 }}
                style={[styles.segBtn, on && styles.segOn]}
              >
                <Text style={[styles.segText, on && styles.segTextOn]}>
                  {k === "week" ? "Weekly" : "Monthly"}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.summary}>
        <View style={styles.amounts}>
          <Text style={styles.label}>{p.label}</Text>
          <View style={styles.amountRow}>
            <Text style={styles.amount}>{inr(p.earned)}</Text>
            <Text style={styles.earned}>earned</Text>
          </View>
          <Text style={styles.goal}>
            of <Text style={styles.bold}>{inr(p.goal)}</Text> goal ·{" "}
            <Text style={styles.bold}>{inr(p.pending)}</Text> pending
          </Text>
        </View>
        <View
          style={styles.ring}
          accessible
          accessibilityLabel={`${pct}% of earning goal reached`}
        >
          <Svg width={SIZE} height={SIZE} style={styles.rotate}>
            <Circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={R}
              fill={C.white}
              stroke="#D9D0FF"
              strokeWidth={STROKE}
            />
            <Circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={R}
              fill="none"
              stroke={C.violet}
              strokeWidth={STROKE}
              strokeLinecap="round"
              strokeDasharray={`${(CIRC * pct) / 100} ${CIRC}`}
            />
          </Svg>
          <Text style={styles.pct}>{pct}%</Text>
        </View>
      </View>

      <View
        style={styles.bars}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {p.bars.map((b, i) => (
          <View key={b.label + i} style={styles.barCol}>
            <View
              style={[
                styles.bar,
                {
                  height: Math.max(4, Math.round((b.value / max) * BAR_MAX)),
                  backgroundColor:
                    i === p.highlight
                      ? C.violet
                      : b.value
                        ? C.dashed
                        : "#D9D0FF",
                },
              ]}
            />
            <Text style={styles.barLabel}>{b.label}</Text>
          </View>
        ))}
      </View>

      {onOpen && (
        <Pressable
          onPress={onOpen}
          onPressIn={() => setPressed(true)}
          onPressOut={() => {
            setPressed(false);
          }}
          accessibilityRole="button"
          hitSlop={8}
          style={[styles.link, pressed && styles.pressed]}
        >
          <Text style={styles.linkText}>View earnings & payouts</Text>
          <ChevronRight color={C.tagText} />
        </Pressable>
      )}
    </Surface>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: 20, padding: 18, rowGap: 16 },
  top: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  heading: font("600", 15, C.body),
  segment: {
    flexDirection: "row",
    padding: 3,
    borderRadius: 14,
    backgroundColor: C.white,
    columnGap: 2,
  },
  segBtn: {
    height: 30,
    paddingHorizontal: 14,
    borderRadius: 11,
    justifyContent: "center",
  },
  segOn: { backgroundColor: C.violet },
  segText: font("600", 13, C.sub),
  segTextOn: { color: C.white },
  summary: { flexDirection: "row", alignItems: "center", columnGap: 16 },
  amounts: { flex: 1, rowGap: 4 },
  label: font("400", 13, C.sub),
  amountRow: { flexDirection: "row", alignItems: "baseline", columnGap: 6 },
  amount: { ...font("700", 32, C.ink, 38), letterSpacing: -0.4 },
  earned: font("400", 14, C.body),
  goal: font("400", 13, C.body, 18),
  bold: font("600", 13, C.ink),
  ring: {
    width: SIZE,
    height: SIZE,
    alignItems: "center",
    justifyContent: "center",
  },
  rotate: { position: "absolute", transform: [{ rotate: "-90deg" }] },
  pct: font("700", 16, C.tagText),
  bars: {
    flexDirection: "row",
    alignItems: "flex-end",
    columnGap: 8,
    height: 84,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#D9D0FF",
  },
  barCol: { flex: 1, alignItems: "center", rowGap: 6 },
  bar: { width: "100%", maxWidth: 30, borderRadius: 6 },
  barLabel: { fontFamily: MONO, fontSize: 11, color: C.sub },
  link: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 2,
  },
  linkText: font("600", 14, C.tagText),
  pressed: { opacity: 0.7 },
});
