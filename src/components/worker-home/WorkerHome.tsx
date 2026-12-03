/**
 * Narvent — Worker Home. Expo + StyleSheet, no NativeWind.
 * Android S 360×800 / L 412×915 (flat) and iPhone SE 375×667 / 15·16 393×852 (glass).
 *
 * Header (photo, name, verified, settings) → greeting → weekly/monthly earnings →
 * quick stats → availability.
 *
 * Wrap the app root in <SafeAreaProvider>. Each piece lives in ./components.
 * The platform picks the look (iOS glass, Android flat); pass `variant` to force one.
 */
import {useState} from 'react';
import {Platform, ScrollView, StatusBar, StyleSheet, Text, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {C, font, Variant, VariantContext} from '../ui/theme';
import {PATHS} from '../ui/icons';
import Background from './components/Background';
import HomeHeader from './components/HomeHeader';
import EarningsGoalCard from './components/EarningsGoalCard';
import QuickStats from './components/QuickStats';
import AvailabilityCard from './components/AvailabilityCard';
import TabBar, {Tab} from '../ui/tabbar/TabBar';
import {Availability, WorkerHomeData, sampleWorkerHome} from './types';

export type WorkerHomeProps = {
  data?: WorkerHomeData;
  variant?: Variant;
  /** controlled tab; omit to let the bar manage itself */
  activeTab?: Tab;
  onTabChange?: (tab: Tab) => void;
  /** true when a navigator renders the tab bar once for all tabs (see tabs/) */
  hideTabBar?: boolean;
  /** availability shown on the card; defaults to data.availability */
  availability?: Availability;
  onAvailabilityChange?: (value: Availability) => void;
  onOpenSettings?: () => void;
  onVerify?: () => void;
  onOpenEarnings?: () => void;
  onOpenAvailability?: () => void;
  /**
   * Booked / ongoing work for the "Next job" tile. An object shows it as an amber alert
   * (tap → onPress); null shows "None yet"; omit to use data.nextJob as a plain tile.
   */
  nextJob?: {value: string; label?: string; onPress?: () => void} | null;
};

const TAB_H = 58;

const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name;

export default function WorkerHome({
  data = sampleWorkerHome,
  variant,
  activeTab,
  onTabChange,
  hideTabBar = false,
  availability,
  onAvailabilityChange,
  nextJob,
  ...on
}: WorkerHomeProps) {
  const insets = useSafeAreaInsets();
  const [localTab, setLocalTab] = useState<Tab>('home');
  const [localAvail, setLocalAvail] = useState(data.availability);
  const tab = activeTab ?? localTab;
  const avail = availability ?? localAvail;
  const look: Variant = variant ?? (Platform.OS === 'ios' ? 'glass' : 'flat');

  // 24px above the bottom edge in the mockup; sit above the home indicator / nav bar
  const tabBottom = Math.max(insets.bottom, 10) + 14;

  const changeTab = (t: Tab) => {
    setLocalTab(t);
    onTabChange?.(t);
  };

  const toggleAvailable = (v: boolean) => {
    const next = {...avail, available: v};
    setLocalAvail(next);
    onAvailabilityChange?.(next);
  };

  return (
    <VariantContext.Provider value={look}>
      <View style={styles.root}>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
        <Background />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingTop: insets.top + 14,
            paddingBottom: tabBottom + TAB_H + 26,
          }}>
          <HomeHeader
            name={data.name}
            photoUri={data.photoUri}
            verified={data.verified}
            headline={data.headline}
            onOpenSettings={on.onOpenSettings}
            onVerify={on.onVerify}
          />

          <Text style={styles.greeting} accessibilityRole="header">
            Hi {firstName(data.name)}, ready to earn today?
          </Text>

          <View style={styles.stack}>
            <EarningsGoalCard week={data.earningsGoal.week} month={data.earningsGoal.month} onOpen={on.onOpenEarnings} />

            <QuickStats
              items={[
                nextJob
                  ? {
                      icon: PATHS.calendar,
                      value: nextJob.value,
                      label: nextJob.label ?? 'Next job',
                      tone: 'alert',
                      onPress: nextJob.onPress,
                      hint: nextJob.onPress ? 'Opens the Ongoing tab' : undefined,
                    }
                  : {
                      icon: PATHS.calendar,
                      value: (nextJob === undefined && data.nextJob) || 'None yet',
                      label: 'Next job',
                    },
                {icon: PATHS.star, value: data.rating.value.toFixed(1), label: 'Avg. rating'},
                {icon: PATHS.clock, value: `${data.hoursThisWeek} hrs`, label: 'Worked this week'},
              ]}
              style={styles.tight}
            />

            <AvailabilityCard value={avail} onToggle={toggleAvailable} onEdit={on.onOpenAvailability} />
          </View>
        </ScrollView>

        {!hideTabBar && <TabBar active={tab} onChange={changeTab} bottom={tabBottom} />}
      </View>
    </VariantContext.Provider>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, overflow: 'hidden'},
  greeting: {
    ...font('700', 28, C.ink, 34),
    letterSpacing: -0.3,
    marginTop: 22,
    marginBottom: 20,
    marginHorizontal: 20,
  },
  stack: {rowGap: 28},
  tight: {marginTop: -14},
});
