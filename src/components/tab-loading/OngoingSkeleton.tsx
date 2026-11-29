import {Platform, ScrollView, StyleSheet, Text, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Background from '../worker-home/components/Background';
import Surface from '../worker-home/components/Surface';
import {C, font, Variant, VariantContext} from '../ui/theme';
import {Bone, ShimmerProvider} from './Shimmer';

const TAB_H = 58;

/**
 * Ongoing tab while the live assignment loads. Title and section headings render as-is;
 * data is bones sized like the real cards. No tab bar: the layout owns it.
 */
export default function OngoingSkeleton({variant}: {variant?: Variant}) {
  const look: Variant = variant ?? (Platform.OS === 'ios' ? 'glass' : 'flat');
  const insets = useSafeAreaInsets();
  const tabBottom = Math.max(insets.bottom, 10) + 14;

  return (
    <VariantContext.Provider value={look}>
      <ShimmerProvider glass={look === 'glass'}>
        <View style={styles.root} accessible accessibilityLabel="Loading assignment" accessibilityState={{busy: true}}>
          <Background />
          <ScrollView
            scrollEnabled={false}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{paddingTop: insets.top + 14, paddingBottom: tabBottom + TAB_H + 26}}>
            <View style={styles.header}>
              <Text style={styles.h1}>Ongoing assignment</Text>
              <Bone width={120} height={11} radius={5} />
            </View>

            <Bone width={undefined} height={150} radius={22} style={styles.mx} />

            <View style={styles.row}>
              {[0, 1, 2].map(i => (
                <Surface key={i} radius={18} style={styles.tile}>
                  <Bone width={34} height={34} radius={10} />
                  <Bone width="70%" height={14} radius={6} />
                  <Bone width="52%" height={10} radius={5} />
                </Surface>
              ))}
            </View>

            <Text style={styles.h2}>Location</Text>
            <Surface radius={22} style={styles.card}>
              <Bone height={128} radius={0} />
              <View style={styles.cardBody}>
                <Bone width="72%" height={14} radius={6} />
                <Bone width="58%" height={11} radius={5} />
                <View style={styles.actions}>
                  <Bone width={undefined} height={44} radius={22} style={styles.flex} />
                  <Bone width={undefined} height={44} radius={22} style={styles.flex} />
                </View>
              </View>
            </Surface>
          </ScrollView>
        </View>
      </ShimmerProvider>
    </VariantContext.Provider>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, overflow: 'hidden'},
  flex: {flex: 1},
  mx: {marginHorizontal: 20},
  header: {paddingHorizontal: 20, rowGap: 8, marginBottom: 18},
  h1: {...font('700', 26, C.ink, 32), letterSpacing: -0.3},
  row: {flexDirection: 'row', columnGap: 10, marginHorizontal: 20, marginTop: 12},
  tile: {flex: 1, padding: 12, rowGap: 9},
  h2: {...font('700', 18, C.ink, 22), letterSpacing: -0.2, marginHorizontal: 20, marginTop: 24, marginBottom: 10},
  card: {marginHorizontal: 20, overflow: 'hidden'},
  cardBody: {padding: 16, rowGap: 10},
  actions: {flexDirection: 'row', columnGap: 10, marginTop: 2},
});
