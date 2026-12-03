import { useState } from "react";
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useCarouselTabTransition } from "@/components/tab-carousel/CarouselTabTransition";
import {
  TabOverlayContext,
  TabOverlayOpenContext,
} from "@/components/tabs/TabOverlay";
import { Tab, TabBar } from "@/components/ui";
import { Platform } from "react-native";
import TabBarAndroid from "@/components/android-docked-tabbar/TabBarAndroid";
import {
  BookedWorksProvider,
  LiveAssignment,
  LiveAssignmentProvider,
  useBookedWorks,
  useLiveAssignment,
} from "@/components/ongoing";

/** route name ⇄ tab id */
const ROUTE: Record<Tab, string> = {
  home: "index",
  discover: "discover",
  ongoing: "assignment",
  profile: "profile",
};
const TAB: Record<string, Tab> = {
  index: "home",
  discover: "discover",
  assignment: "ongoing",
  profile: "profile",
};

const android = Platform.OS === "android";

// TODO: replace with the real API call (null when nothing is live). Until then nothing is
// live from the server: the Ongoing tab shows works booked in Discover and the one the
// worker started (BookedWorksProvider). `sampleLiveAssignment` is still exported for previews.
// The delay stands in for network latency so the Ongoing skeleton is exercised.
const fetchLiveAssignment = async (): Promise<LiveAssignment | null> => {
  await new Promise((r) => setTimeout(r, 700));
  return null;
};

export default function TabsLayout() {
  return (
    <LiveAssignmentProvider fetcher={fetchLiveAssignment}>
      {/* TODO: once sign-in is live, pass fetchStatuses={fetchMyBookingStatuses}
          (src/lib/bookings.ts) so HR's approval reaches the app. Until then dev builds
          use the "simulate HR approval" link on the Ongoing tab. */}
      <BookedWorksProvider>
        <TabsNavigator />
      </BookedWorksProvider>
    </LiveAssignmentProvider>
  );
}

function TabsNavigator() {
  const insets = useSafeAreaInsets();
  const [overlay, setOverlay] = useState(false);
  const bottom = Math.max(insets.bottom, 10) + 14; // DiscoverFlow uses the same default
  const { assignment } = useLiveAssignment();
  const { started } = useBookedWorks();
  // red "!" on the Ongoing tab while an assignment is live
  const alerts = { ongoing: !!(assignment ?? started) };

  const transition = useCarouselTabTransition();

  return (
    <TabOverlayContext.Provider value={setOverlay}>
      <TabOverlayOpenContext.Provider value={overlay}>
        <Tabs
          backBehavior="history"
          screenOptions={{
            headerShown: false,
            lazy: false,
            ...transition,
          }}
          tabBar={({ state, navigation }) =>
            overlay ? null : !android ? (
              <TabBar
                active={TAB[state.routes[state.index].name] ?? "home"}
                bottom={bottom}
                alerts={alerts}
                onChange={(t) => {
                  const name = ROUTE[t];
                  if (state.routes[state.index].name !== name)
                    navigation.navigate(name);
                }}
              />
            ) : (
              <TabBarAndroid
                active={TAB[state.routes[state.index].name] ?? "home"}
                bottomInset={bottom}
                alerts={alerts}
                onChange={(t) => {
                  const name = ROUTE[t];
                  if (state.routes[state.index].name !== name) {
                    navigation.navigate(name);
                  }
                }}
              />
            )
          }
        >
          {/* order = bar order: Home · Discover · Ongoing · Profile */}
          <Tabs.Screen name="index" />
          <Tabs.Screen name="discover" />
          <Tabs.Screen name="assignment" />
          <Tabs.Screen name="profile" />
        </Tabs>
      </TabOverlayOpenContext.Provider>
    </TabOverlayContext.Provider>
  );
}
