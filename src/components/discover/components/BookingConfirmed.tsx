import { StyleSheet, Text, View } from "react-native";
import Panel from "./Panel";
import SoftButton from "./SoftButton";
import PrimaryButton from "../../ui/PrimaryButton";
import GradientFill from "../../ui/GradientFill";
import { Icon, PATHS } from "../../ui/icons";
import { C, font } from "../../ui/theme";
import { formatINR } from "../utils/format";
import type { Booking, Job } from "../types";

type Props = {
  job: Job;
  booking: Booking;
  /** Shows a "Chat with HR" button next to Done */
  onChatHR?: () => void;
  onDone: () => void;
};

/** Sheet body after booking: check, message, summary rows, Chat with HR / Done. */
export default function BookingConfirmed({
  job,
  booking,
  onChatHR,
  onDone,
}: Props) {
  const approved = booking.status === "approved";
  const rows: [string, string, boolean?][] = [
    ["Job", job.title],
    ["When", booking.label],
    ["Pay", formatINR(job.pay) + " " + job.payUnit, true],
    ["Status", approved ? "Confirmed by HR" : "Waiting for HR approval"],
  ];
  return (
    <View>
      <View style={styles.hero}>
        <View style={styles.check}>
          <GradientFill
            colors={
              approved ? [C.bookedTop, C.booked] : [C.awaitingTop, C.awaiting]
            }
            stops={[0, 1]}
            radius={34}
          />
          <Icon
            d={approved ? PATHS.check : PATHS.clock}
            size={30}
            color={C.white}
            strokeWidth={2.6}
          />
        </View>
        <Text style={styles.title} accessibilityRole="header">
          {approved ? "Slot confirmed" : "Sent for HR approval"}
        </Text>
        <Text style={styles.msg}>
          {approved
            ? "It’s in your Ongoing tab. Start work unlocks when you’re within 300 m of the site."
            : "HR will review your booking. You’ll get a WhatsApp message when it’s confirmed, and then Start work appears in your Ongoing tab."}
        </Text>
      </View>
      <Panel style={styles.panel}>
        {rows.map(([k, v, accent], i) => (
          <View key={k} style={[styles.row, i < rows.length - 1 && styles.div]}>
            <Text style={styles.k}>{k}</Text>
            <Text style={accent ? styles.vAccent : styles.v} numberOfLines={2}>
              {v}
            </Text>
          </View>
        ))}
      </Panel>
      <View style={styles.actions}>
        {onChatHR && (
          <SoftButton
            label="Chat with HR"
            icon={PATHS.chat}
            onPress={onChatHR}
            tone={approved ? "booked" : "awaiting"}
            height={46}
            style={styles.a1}
          />
        )}
        <PrimaryButton
          label="Done"
          onPress={onDone}
          tone={approved ? "booked" : "awaiting"}
          height={46}
          fontSize={13.5}
          style={styles.a2}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: "center", paddingTop: 14, paddingHorizontal: 4 },
  check: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    shadowColor: C.awaiting,
    shadowOpacity: 0.35,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 14 },
  },
  title: { ...font("700", 20, C.ink), letterSpacing: -0.4, marginTop: 16 },
  msg: {
    ...font("400", 12.5, C.sub, 19),
    textAlign: "center",
    marginTop: 6,
    maxWidth: 280,
  },
  panel: { marginTop: 18, paddingHorizontal: 14, paddingVertical: 2 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    columnGap: 12,
    paddingVertical: 12,
  },
  div: { borderBottomWidth: 1, borderBottomColor: C.hair },
  k: font("400", 12, C.muted),
  v: { ...font("500", 12.5, C.ink), flexShrink: 1, textAlign: "right" },
  vAccent: { ...font("700", 12.5, C.violet), textAlign: "right" },
  actions: { flexDirection: "row", columnGap: 8, marginTop: 16 },
  a1: { flex: 1 },
  a2: { flex: 1.4 },
});
