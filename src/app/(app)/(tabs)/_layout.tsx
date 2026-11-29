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
  LiveAssignment,
  LiveAssignmentProvider,
  sampleLiveAssignment,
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

// TODO: replace with the real API call (null when nothing is live); the delay stands in
// for network latency so the Ongoing skeleton is exercised while we're on sample data.
const fetchLiveAssignment = async (): Promise<LiveAssignment | null> => {
  await new Promise((r) => setTimeout(r, 700));
  return sampleLiveAssignment;
};

export default function TabsLayout() {
  return (
    <LiveAssignmentProvider fetcher={fetchLiveAssignment}>
      <TabsNavigator />
    </LiveAssignmentProvider>
  );
}

function TabsNavigator() {
  const insets = useSafeAreaInsets();
  const [overlay, setOverlay] = useState(false);
  const bottom = Math.max(insets.bottom, 10) + 14; // DiscoverFlow uses the same default
  const { assignment } = useLiveAssignment();
  // red "!" on the Ongoing tab while an assignment is live
  const alerts = { ongoing: !!assignment };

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
