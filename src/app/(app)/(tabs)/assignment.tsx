import { useCallback, useMemo, useRef } from "react";
import { Alert } from "react-native";
import { router, useFocusEffect } from "expo-router";
import {
  OngoingAssignment,
  OngoingEmpty,
  useLiveAssignment,
} from "@/components/ongoing";
import { OngoingSkeleton, TabLoadGate } from "@/components/tab-loading";
import { SwipeTabs } from "@/components/tabs/SwipeTabs";
import { buildDays } from "@/components/discover";

export default function AssignmentTab() {
  const { assignment, loading, ready, refresh, refreshQuietly } =
    useLiveAssignment();

  // The layout loads the assignment on launch; refetch when the tab is reopened so a job
  // booked in Discover (or finished) shows up. The first focus skips it, like useTabData.
  const focusedOnce = useRef(false);
  useFocusEffect(
    useCallback(() => {
      if (focusedOnce.current) refresh();
      focusedOnce.current = true;
    }, [refresh]),
  );

  const today = useMemo(() => {
    const d = buildDays(1)[0];
    return `Today, ${d.long.replace(",", "")}`;
  }, []);

  return (
    <SwipeTabs tab="assignment">
      <TabLoadGate
        loading={loading}
        ready={ready}
        skeleton={<OngoingSkeleton />}
      >
        {assignment ? (
          <OngoingAssignment
            assignment={assignment}
            // TODO: upload to the backend. The photo carries uri, takenAt, the device GPS fix
            // (location) and any EXIF GPS (photoLocation). The coordinator verifies selfies there;
            // the next refresh brings back signIn / signOff as "verified".
            onSubmitSelfie={async (kind, photo) => {
              await new Promise((r) => setTimeout(r, 800));
              console.log("submit selfie", kind, photo);
            }}
            onSubmitStepPhoto={async (stepId, photo) => {
              await new Promise((r) => setTimeout(r, 800));
              console.log("submit step photo", stepId, photo);
            }}
            onRefresh={refreshQuietly}
            onReportProblem={() =>
              Alert.alert("Report a problem", "Open the issue form")
            }
          />
        ) : (
          <OngoingEmpty
            dateLabel={today}
            onFindWork={() => router.navigate("/discover")}
          />
        )}
      </TabLoadGate>
    </SwipeTabs>
  );
}
