import {
  HomeSkeleton,
  TabLoadGate,
  useTabData,
} from "@/components/export/expo-tab-loading";
import { SwipeTabs } from "@/components/export/expo-tabs/SwipeTabs";
import {
  sampleWorkerHome,
  WorkerHomeData,
  WorkerHomeFlow,
} from "@/components/export/expo-worker-home";
import { SettingsCarousel } from "@/components/export/expo-settings";
import { useEffect, useState } from "react";
import { useTabOverlay } from "@/components/export/expo-tabs/TabOverlay";
import { supabase } from "@/lib/supabase";

// TODO: replace with the real API call; the delay stands in for network latency
// so the skeleton is exercised while we're on sample data.
const fetchHome = async (): Promise<WorkerHomeData> => {
  await new Promise((r) => setTimeout(r, 700));
  return sampleWorkerHome;
};
const MARK = require("../../../components/export/expo-my-profile/assets/narvent-mark.png");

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
              hideTabBar
              onMenu={openSettings}
              onOverlayChange={setDetailOpen}
            />
          )}
        </TabLoadGate>
      </SettingsCarousel>
    </SwipeTabs>
  );
}
