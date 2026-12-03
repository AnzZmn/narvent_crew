import { memo } from "react";
import { StyleSheet, Text, View } from "react-native";
import Panel from "./Panel";
import IconTile from "../../ui/IconTile";
import InfoChip from "./InfoChip";
import SoftButton from "./SoftButton";
import PrimaryButton from "../../ui/PrimaryButton";
import { Icon, PATHS } from "../../ui/icons";
import { TRADE_ICON } from "../tradeIcons";
import { C, font } from "../../ui/theme";
import { formatINR, slotsNoteOf } from "../utils/format";
import type { Booking, Job } from "../types";

type Props = {
  job: Job;
  width: number;
  distance: string;
  booking?: Booking;
  onDirections: (job: Job) => void;
  onView: (job: Job) => void;
};

/** Card colours per booking state: blue while HR reviews it, green once approved. */
const TONES = {
  awaiting: {
    bg: C.awaitingBg,
    line: C.awaitingLine,
    tile: C.awaitingTile,
    accent: C.awaiting,
    sub: C.awaitingSub,
  },
  booked: {
    bg: C.bookedBg,
    line: C.bookedLine,
    tile: C.bookedTile,
    accent: C.booked,
    sub: C.bookedSub,
  },
} as const;

/**
 * Carousel card: trade tile, title, area · distance, pay, schedule chips, Directions / View job.
 * Booking pending → blue card with "Waiting for HR approval"; approved → green card with
 * "Booked · slot"; declined → normal card with a red "Not approved" chip. The status chip
 * replaces the schedule chip, so the height never changes. Toned cards are a plain View,
 * since Panel's glass wash would fade the colour.
 */
function JobCard({
  job,
  width,
  distance,
  booking,
  onDirections,
  onView,
}: Props) {
  const slotsNote = slotsNoteOf(job);
  const status = booking?.status;
  const toneKey =
    status === "approved" ? "booked" : status === "pending" ? "awaiting" : null;
  const t = toneKey ? TONES[toneKey] : null;

  const statusChip =
    status === "approved" ? (
      <InfoChip
        label={"Booked · " + booking!.label}
        tone="booked"
        icon={PATHS.checkSm}
        iconViewBox="0 0 12 12"
      />
    ) : status === "pending" ? (
      <InfoChip
        label="Waiting for HR approval"
        tone="awaiting"
        icon={PATHS.clock}
      />
    ) : status === "rejected" ? (
      <InfoChip label="Not approved by HR" tone="danger" icon={PATHS.close} />
    ) : (
      <InfoChip label={job.when} icon={PATHS.clock} />
    );

  const body = (
    <>
      <View style={styles.top}>
        {t ? (
          <View style={[styles.tile, { backgroundColor: t.tile }]}>
            <Icon
              d={TRADE_ICON[job.trade]}
              size={20}
              color={t.accent}
              strokeWidth={1.8}
            />
          </View>
        ) : (
          <IconTile
            d={TRADE_ICON[job.trade]}
            size={40}
            iconSize={20}
            radius={12}
          />
        )}
        <View style={styles.mid}>
          <Text style={styles.title} numberOfLines={2}>
            {job.title}
          </Text>
          <Text style={[styles.area, t && { color: t.sub }]} numberOfLines={1}>
            {job.area} · {distance}
          </Text>
        </View>
        <View style={styles.payBox}>
          <Text style={[styles.pay, t && { color: t.accent }]}>
            {formatINR(job.pay)}
          </Text>
          <Text style={[styles.unit, t && { color: t.sub }]}>
            {job.payUnit}
          </Text>
        </View>
      </View>
      <View style={styles.chips}>
        {statusChip}
        {job.urgent && <InfoChip label="Urgent" tone="danger" />}
        <InfoChip
          label={slotsNote}
          tone={
            toneKey === "booked"
              ? "bookedSoft"
              : toneKey === "awaiting"
                ? "awaitingSoft"
                : "violet"
          }
        />
      </View>
      <View style={styles.actions}>
        <SoftButton
          label="Directions"
          icon={PATHS.map}
          onPress={() => onDirections(job)}
          tone={toneKey ?? "violet"}
          style={styles.dir}
        />
        <PrimaryButton
          tone={toneKey ?? "violet"}
          label={t ? "View booking" : "View job"}
          onPress={() => onView(job)}
          height={42}
          fontSize={13.5}
          style={styles.view}
        />
      </View>
    </>
  );

  return t ? (
    <View
      style={[
        styles.card,
        styles.toned,
        {
          width,
          backgroundColor: t.bg,
          borderColor: t.line,
          shadowColor: t.accent,
        },
      ]}
      accessibilityLabel={
        status === "approved"
          ? `Booked: ${job.title}, ${booking!.label}`
          : `Waiting for HR approval: ${job.title}`
      }
    >
      {body}
    </View>
  ) : (
    <Panel blur radius={20} style={[styles.card, { width }]}>
      {body}
    </Panel>
  );
}

export default memo(JobCard);

const styles = StyleSheet.create({
  card: { padding: 14 },
  toned: {
    borderRadius: 20,
    borderWidth: 1.5,
    elevation: 6,
    shadowOpacity: 0.18,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
  },
  tile: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  top: { flexDirection: "row", alignItems: "flex-start", columnGap: 12 },
  mid: { flex: 1, minWidth: 0 },
  title: font("700", 14, C.ink, 18),
  area: { ...font("400", 11.5, C.sub), marginTop: 3 },
  payBox: { alignItems: "flex-end" },
  pay: font("700", 16, C.violet),
  unit: { ...font("400", 10.5, C.muted), marginTop: 3 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 10 },
  actions: { flexDirection: "row", columnGap: 8, marginTop: 12 },
  dir: { flex: 1 },
  view: { flex: 1.4 },
});
