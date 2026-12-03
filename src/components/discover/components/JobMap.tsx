import { forwardRef, useImperativeHandle, useRef } from "react";
import { Platform, StyleSheet, View } from "react-native";
import MapView, { PROVIDER_GOOGLE, Region } from "react-native-maps";
import JobMarker from "./JobMarker";
import UserLocationMarker from "./UserLocationMarker";
import { useGlass } from "../../ui/theme";
import { MAP_STYLE } from "../mapStyle";
import { regionWithOffset } from "../utils/geo";
import type { Booking, Job, LatLng } from "../types";

export type JobMapHandle = {
  /** Animate so `c` sits `offsetY` px above the visual centre (default: the prop). */
  focus: (c: LatLng, offsetY?: number) => void;
};

type Props = {
  jobs: Job[];
  selectedId?: string;
  /** jobId → the worker's booking (blue pin while pending, green once approved) */
  bookings?: Record<string, Booking>;
  user: LatLng | null;
  initialRegion: Region;
  /** px the focused pin should sit above centre, so it clears the card carousel */
  focusOffset: number;
  onSelect: (job: Job) => void;
};

const JobMap = forwardRef<JobMapHandle, Props>(function JobMap(
  { jobs, selectedId, bookings, user, initialRegion, focusOffset, onSelect },
  ref,
) {
  const glass = useGlass();
  const map = useRef<MapView>(null);
  const region = useRef<Region>(initialRegion);
  const height = useRef(0);

  useImperativeHandle(
    ref,
    () => ({
      focus: (c, offsetY = focusOffset) => {
        map.current?.animateToRegion(
          regionWithOffset(c, region.current, height.current, offsetY),
          500,
        );
      },
    }),
    [focusOffset],
  );

  const android = Platform.OS === "android";

  return (
    <View
      style={StyleSheet.absoluteFill}
      onLayout={(e) => (height.current = e.nativeEvent.layout.height)}
    >
      <MapView
        ref={map}
        style={StyleSheet.absoluteFill}
        provider={android ? PROVIDER_GOOGLE : undefined}
        customMapStyle={android ? MAP_STYLE : undefined}
        mapType={android ? "standard" : "mutedStandard"}
        userInterfaceStyle="light"
        initialRegion={initialRegion}
        onRegionChangeComplete={(r) => (region.current = r)}
        showsUserLocation={false}
        showsMyLocationButton={true}
        showsPointsOfInterests={false}
        showsBuildings={false}
        showsCompass={false}
        showsTraffic={false}
        toolbarEnabled={false}
        rotateEnabled={false}
        pitchEnabled={false}
        moveOnMarkerPress={true}
      >
        {user && <UserLocationMarker coordinate={user} />}
        {jobs.map((j) => {
          const selected = j.id === selectedId;
          const st = bookings?.[j.id]?.status;
          const booking =
            st === "pending" || st === "approved" ? st : undefined;
          return (
            <JobMarker
              // Remount on (de)selection or booking: native markers don't reliably
              // redraw a changed custom view (stale Android snapshot / iOS new-arch),
              // which left old pins violet or half-updated.
              key={j.id + (selected ? ":on" : ":off") + ":" + (booking ?? "")}
              job={j}
              selected={selected}
              booking={booking}
              onPress={onSelect}
            />
          );
        })}
      </MapView>
      {glass && <View pointerEvents="none" style={styles.wash} />}
    </View>
  );
});

export default JobMap;

const styles = StyleSheet.create({
  wash: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(150,120,255,0.07)",
  },
});
