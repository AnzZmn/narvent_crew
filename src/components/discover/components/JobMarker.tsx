import { memo, useEffect, useState } from "react";
import { Marker } from "react-native-maps";
import PriceMarker from "./PriceMarker";
import { TRADE_ICON } from "../tradeIcons";
import { formatINR } from "../utils/format";
import type { Job } from "../types";

type Props = {
  job: Job;
  selected: boolean;
  /** the worker's booking state, if any (declined bookings show a normal pin) */
  booking?: "pending" | "approved";
  onPress: (job: Job) => void;
};

/**
 * Custom-view marker. JobMap remounts it when `selected` changes, so it is
 * always drawn fresh. `tracksViewChanges` is on only for a moment after mount
 * (long enough for the first snapshot) — leaving it on for every marker is
 * the #1 cause of janky maps on Android.
 */
function JobMarker({ job, selected, booking, onPress }: Props) {
  const [track, setTrack] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setTrack(false), 600);
    return () => clearTimeout(t);
  }, []);

  return (
    <Marker
      identifier={job.id}
      coordinate={job.coordinate}
      anchor={{ x: 0.5, y: 1 }}
      zIndex={selected ? 10 : 1}
      tracksViewChanges={track}
      onPress={(e) => {
        e.stopPropagation?.();
        onPress(job);
      }}
      accessibilityLabel={
        (booking === "approved"
          ? "Booked: "
          : booking === "pending"
            ? "Waiting for HR approval: "
            : "") +
        job.title +
        ", " +
        formatINR(job.pay)
      }
    >
      <PriceMarker
        label={formatINR(job.pay)}
        icon={TRADE_ICON[job.trade]}
        selected={selected}
        urgent={job.urgent}
        booking={booking}
      />
    </Marker>
  );
}

export default memo(JobMarker);
