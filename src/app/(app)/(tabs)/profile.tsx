import { useMemo } from "react";
import ProfileFlow, {
  ProfileData,
  ProfileWork,
  sampleProfile,
} from "@/components/profile-v2";
import { sampleWorkerDetails } from "@/components/worker-home";
import { toCompletedWork, useBookedWorks } from "@/components/ongoing";
import {
  ProfileSkeleton,
  TabLoadGate,
  useTabData,
} from "@/components/tab-loading";
import { SwipeTabs } from "@/components/tabs/SwipeTabs";
import { useTabOverlay } from "@/components/tabs/TabOverlay";

// TODO: replace with the real API call; the delay stands in for network latency
// so the skeleton is exercised while we're on sample data.
const fetchProfile = async (): Promise<ProfileData> => {
  await new Promise((r) => setTimeout(r, 700));
  return sampleProfile;
};

export default function ProfileTab() {
  const { data, loading, ready } = useTabData(fetchProfile, {
    refetchOnFocus: true,
  });
  const setOverlay = useTabOverlay();
  // Work done in the app first, then the history. TODO: both from the API.
  const { completed } = useBookedWorks();
  const work = useMemo<ProfileWork>(
    () => ({
      earned: {
        value: sampleWorkerDetails.earnings.total,
        label: `earned in ${sampleWorkerDetails.earnings.month.slice(0, 3)}`,
      },
      recent: [
        ...completed.map(toCompletedWork),
        ...sampleWorkerDetails.completed,
      ],
    }),
    [completed],
  );
  return (
    <SwipeTabs tab="profile">
      <TabLoadGate
        loading={loading}
        ready={ready}
        skeleton={<ProfileSkeleton />}
      >
        {data && (
          <ProfileFlow
            data={data}
            work={work}
            hideTabBar // the layout draws the bar
            onOverlayChange={setOverlay} // hides it while a page / sheet is open
            onSaveProfile={(d) => console.log(d)}
            // TODO: upload the photo (local file uri) and save its URL; null = removed
            onSavePhoto={(uri) => console.log("profile photo", uri)}
            onSaveSkills={(s) => console.log(s)}
            onSaveBank={(b) => console.log(b)}
            onUploadDocument={(u) => console.log(u)}
            onAddMissing={(id) => id === "emergency" && console.log(id)}
          />
        )}
      </TabLoadGate>
    </SwipeTabs>
  );
}
