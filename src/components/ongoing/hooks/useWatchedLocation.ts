import { useEffect, useState } from "react";
import * as Location from "expo-location";
import type { GeoPoint } from "../types";

export type WatchedLocation = {
  location: GeoPoint | null;
  status: "idle" | "loading" | "granted" | "denied" | "error";
};

/**
 * Live device position while `enabled` (e.g. the Ongoing tab is focused and has
 * booked works). Updates every ~10 m of movement. Stops when disabled or unmounted.
 */
export function useWatchedLocation(enabled: boolean): WatchedLocation {
  const [state, setState] = useState<WatchedLocation>({
    location: null,
    status: "idle",
  });

  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    let sub: Location.LocationSubscription | null = null;

    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (!alive) return;
        if (status !== "granted") {
          setState({ location: null, status: "denied" });
          return;
        }
        setState((s) =>
          s.location ? s : { location: null, status: "loading" },
        );
        const next = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.High,
            distanceInterval: 10,
            timeInterval: 5000,
          },
          (pos) =>
            alive &&
            setState({
              location: {
                latitude: pos.coords.latitude,
                longitude: pos.coords.longitude,
                accuracy: pos.coords.accuracy,
              },
              status: "granted",
            }),
          () => alive && setState((s) => ({ ...s, status: "error" })),
        );
        if (alive) sub = next;
        else next.remove();
      } catch {
        if (alive) setState((s) => ({ ...s, status: "error" }));
      }
    })();

    return () => {
      alive = false;
      sub?.remove();
    };
  }, [enabled]);

  return state;
}
