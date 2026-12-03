import {
  HomeSkeleton,
  TabLoadGate,
  useTabData,
} from "@/components/tab-loading";
import { SwipeTabs } from "@/components/tabs/SwipeTabs";
import {
  sampleWorkerHome,
  WorkerHomeData,
  WorkerHomeFlow,
} from "@/components/worker-home";
import { SettingsCarousel } from "@/components/settings";
import { useEffect, useMemo, useState } from "react";
import { router } from "expo-router";
import { useTabOverlay } from "@/components/tabs/TabOverlay";
import { useBookedWorks } from "@/components/ongoing";
import { slotStart } from "@/components/discover";

// TODO: replace with the real API call; the delay stands in for network latency
// so the skeleton is exercised while we're on sample data.
const fetchHome = async (): Promise<WorkerHomeData> => {
  await new Promise((r) => setTimeout(r, 700));
  return sampleWorkerHome;
};
const MARK = require("@/assets/images/narvent-mark.png");

const logo: { mark: any; wordmark: any } = { mark: MARK, wordmark: null };

export default function HomeTab() {
  const setOverlay = useTabOverlay();
  const [detailOpen, setDetailOpen] = useState(false); // Home's own detail screens
  const [settingsOpen, setSettingsOpen] = useState(false); // carousel target
  const [settingsShown, setSettingsShown] = useState(false); // true until the close slide finishes

  const { data, loading, ready } = useTabData(fetchHome, {
    refetchOnFocus: true,
  });

  //Test Function Supabase

  {
    /* useEffect(() => {
    async function testSupabase() {
      const { data, error } = await supabase
        .from("workers")
        .select("*")
        .limit(1);
      if (error) {
        console.log("supabase error", error?.message);
      } else {
        console.log("Supabase Connected! :", data);
      }
    }

    testSupabase();
  }, []); */
  }

  // One overlay flag: hides the tab bar and disables SwipeTabs
  useEffect(() => {
    setOverlay(detailOpen || settingsShown);
  }, [detailOpen, settingsShown, setOverlay]);

  // "Next job" alert on Home while a work is booked or in progress (amber tile → Ongoing tab).
  // Approved works come first; a booking still waiting for HR says so.
  const { works, startedWork } = useBookedWorks();
  const nextJob = useMemo(() => {
    const open = () => router.navigate("/assignment");
    if (startedWork)
      return {
        value: "Ongoing now",
        label: startedWork.job.title,
        onPress: open,
      };
    const approved = works.find((w) => w.booking.status === "approved");
    if (approved)
      return {
        value: slotStart(approved.job),
        label: "Next job",
        onPress: open,
      };
    const pending = works.find((w) => w.booking.status === "pending");
    if (pending)
      return {
        value: slotStart(pending.job),
        label: "Awaiting HR",
        onPress: open,
      };
    return null;
  }, [works, startedWork]);

  const openSettings = () => {
    setSettingsShown(true); // hide the tab bar right away
    setSettingsOpen(true);
  };

  return (
    <SwipeTabs tab="index">
      <SettingsCarousel
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onTransitionEnd={(open) => !open && setSettingsShown(false)} // tab bar returns after the slide
        settings={{
          onLogout: () => {
            /* sign out */
          },
          onSave: (id, values) => {
            /* save profile / payout values */
          },
          logo: logo,
        }}
      >
        <TabLoadGate
          loading={loading}
          ready={ready}
          skeleton={<HomeSkeleton />}
        >
          {data && (
            <WorkerHomeFlow
              home={data}
              nextJob={nextJob}
              hideTabBar
              onOpenSettings={openSettings}
              onSaveAvailability={(value) => {
                /* TODO: persist availability */
              }}
              onOverlayChange={setDetailOpen}
            />
          )}
        </TabLoadGate>
      </SettingsCarousel>
    </SwipeTabs>
  );
}
