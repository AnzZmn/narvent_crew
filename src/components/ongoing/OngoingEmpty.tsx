import {Platform, StatusBar, StyleSheet, Text, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Background from '../worker-home/components/Background';
import PrimaryButton from '../ui/PrimaryButton';
import {Icon, PATHS} from '../ui/icons';
import {DiscoverIcon} from '../ui/tabbar/TabIcons';
import {C, font, Variant, VariantContext} from '../ui/theme';

export type OngoingEmptyProps = {
  /** e.g. "Today, Sun 29 Nov" */
  dateLabel?: string;
  /** "Find work in Discover" */
  onFindWork: () => void;
  variant?: Variant;
};

const TAB_H = 58;

/** Ongoing tab with nothing live: what will appear here, and a way to Discover. */
export default function OngoingEmpty({dateLabel, onFindWork, variant}: OngoingEmptyProps) {
  const insets = useSafeAreaInsets();
  const look: Variant = variant ?? (Platform.OS === 'ios' ? 'glass' : 'flat');
  const tabBottom = Math.max(insets.bottom, 10) + 14;

  return (
    <VariantContext.Provider value={look}>
      <View style={styles.root}>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
        <Background />
        <View style={[styles.header, {paddingTop: insets.top + 14}]}>
          <Text style={styles.h1} accessibilityRole="header">
            Ongoing assignment
          </Text>
          {dateLabel ? <Text style={styles.date}>{dateLabel}</Text> : null}
        </View>

        <View style={[styles.body, {paddingBottom: tabBottom + TAB_H + 20}]}>
          <View style={styles.art} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <View style={styles.dashed} />
            <View style={styles.board}>
              <Icon d={PATHS.doc} size={32} color={C.violet} strokeWidth={1.7} />
            </View>
          </View>
          <View style={styles.copy}>
            <Text style={styles.title}>No live assignment right now</Text>
            <Text style={styles.text}>
              {"Book a job in Discover. Once it's confirmed, the site address, reporting time, step-by-step instructions and your Narvent coordinator show up here."}
            </Text>
          </View>
          <PrimaryButton
            label="Find work in Discover"
            height={52}
            fontSize={15}
            icon={<DiscoverIcon filled color={C.white} cut={C.violet} size={20} />}
            onPress={onFindWork}
            style={styles.cta}
          />
          <Text style={styles.hint}>This tab shows a red alert while a job is live.</Text>
        </View>
      </View>
    </VariantContext.Provider>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, overflow: 'hidden'},
  header: {paddingHorizontal: 20},
  h1: {...font('700', 26, C.ink, 32), letterSpacing: -0.3},
  date: {...font('400', 13, C.sub), marginTop: 4},
  body: {flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, rowGap: 22},
  art: {width: 132, height: 132, borderRadius: 66, backgroundColor: C.flatSoft, alignItems: 'center', justifyContent: 'center'},
  dashed: {position: 'absolute', top: 14, left: 14, right: 14, bottom: 14, borderRadius: 52, borderWidth: 1.5, borderStyle: 'dashed', borderColor: C.dashed},
  board: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.flatLine,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#3C288C',
    shadowOpacity: 0.14,
    shadowRadius: 18,
    shadowOffset: {width: 0, height: 10},
  },
  copy: {rowGap: 8, alignItems: 'center'},
  title: {...font('700', 20, C.ink, 26), textAlign: 'center'},
  text: {...font('400', 14, C.body, 21), textAlign: 'center'},
  cta: {paddingHorizontal: 26},
  hint: {...font('400', 12, C.sub), textAlign: 'center'},
});
