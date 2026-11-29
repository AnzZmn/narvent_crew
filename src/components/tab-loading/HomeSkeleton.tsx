import {Platform, ScrollView, StyleSheet, Text, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Background from '../worker-home/components/Background';
import Surface from '../worker-home/components/Surface';
import {C, font, Variant, VariantContext} from '../ui/theme';
import {Icon, PATHS} from '../ui/icons';
import {Bone, ShimmerProvider} from './Shimmer';

const TAB_H = 58;
const BARS = [46, 30, 60, 8, 80, 8, 8];

/**
 * Worker Home while data loads. Real chrome (settings button, section titles) renders
 * as-is; only data is bones, sized like the real content so nothing shifts on arrival.
 * No tab bar: the layout owns it.
 */
export default function HomeSkeleton({variant}: {variant?: Variant}) {
  const look: Variant = variant ?? (Platform.OS === 'ios' ? 'glass' : 'flat');
  const insets = useSafeAreaInsets();
  const tabBottom = Math.max(insets.bottom, 10) + 14;
  const glass = look === 'glass';

  return (
    <VariantContext.Provider value={look}>
      <ShimmerProvider glass={glass}>
        <View style={styles.root} accessible accessibilityLabel="Loading home" accessibilityState={{busy: true}}>
          <Background />
          <ScrollView
            scrollEnabled={false}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{paddingTop: insets.top + 14, paddingBottom: tabBottom + TAB_H + 26}}>
            {/* header */}
            <View style={styles.header}>
              <Bone width={56} height={56} radius={28} />
              <View style={styles.mid}>
                <Bone width="52%" height={18} radius={7} />
                <Bone width="40%" height={11} radius={5} />
              </View>
              <View style={[styles.gear, glass ? styles.gearGlass : styles.gearFlat]}>
                <Icon d={PATHS.gear} size={22} color={C.ink} strokeWidth={1.7} />
              </View>
            </View>

            {/* greeting */}
            <View style={styles.greeting}>
              <Bone width="86%" height={24} radius={8} />
              <Bone width="58%" height={24} radius={8} />
            </View>

            {/* earnings */}
            <Surface tone="tint" radius={22} style={styles.earnings}>
              <View style={styles.between}>
                <Text style={styles.heading}>Earnings</Text>
                <Bone width={136} height={36} radius={14} />
              </View>
              <View style={styles.summary}>
                <View style={styles.mid}>
                  <Bone width="34%" height={11} radius={5} />
                  <Bone width="58%" height={30} radius={8} />
                  <Bone width="72%" height={11} radius={5} />
                </View>
                <Bone width={72} height={72} radius={36} />
              </View>
              <View style={styles.bars}>
                {BARS.map((h, i) => (
                  <Bone key={i} width={undefined} height={h * 0.6 + 4} radius={6} style={styles.bar} />
                ))}
              </View>
            </Surface>

            {/* quick stats */}
            <View style={styles.row}>
              {[0, 1, 2].map(i => (
                <Surface key={i} radius={18} style={styles.tile}>
                  <Bone width={34} height={34} radius={10} />
                  <Bone width="70%" height={14} radius={6} />
                  <Bone width="52%" height={10} radius={5} />
                </Surface>
              ))}
            </View>

            {/* availability */}
            <Surface radius={22} style={styles.card}>
              <View style={styles.summary}>
                <View style={styles.mid}>
                  <Text style={styles.title}>Your availability</Text>
                  <Bone width="70%" height={11} radius={5} />
                </View>
                <Bone width={44} height={26} radius={13} />
              </View>
              <View style={styles.days}>
                {[0, 1, 2, 3, 4, 5].map(i => (
                  <Bone key={i} width={56} height={62} radius={16} />
                ))}
              </View>
              <Bone height={64} radius={14} />
              <Bone height={46} radius={14} />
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
  header: {flexDirection: 'row', alignItems: 'center', columnGap: 12, paddingHorizontal: 20},
  mid: {flex: 1, rowGap: 8},
  gear: {width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', borderWidth: 1},
  gearGlass: {backgroundColor: 'rgba(255,255,255,0.6)', borderColor: C.glassEdge},
  gearFlat: {backgroundColor: C.white, borderColor: C.flatLine},
  greeting: {marginHorizontal: 20, marginTop: 22, marginBottom: 20, rowGap: 10},
  earnings: {marginHorizontal: 20, padding: 18, rowGap: 16},
  between: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'},
  heading: font('600', 15, C.body),
  summary: {flexDirection: 'row', alignItems: 'center', columnGap: 14},
  bars: {flexDirection: 'row', alignItems: 'flex-end', columnGap: 8, height: 76, paddingBottom: 18},
  bar: {flex: 1},
  row: {flexDirection: 'row', columnGap: 10, marginHorizontal: 20, marginTop: 12},
  tile: {flex: 1, padding: 12, rowGap: 9},
  title: {...font('700', 18, C.ink, 22), letterSpacing: -0.2},
  card: {marginHorizontal: 20, marginTop: 28, padding: 16, rowGap: 14},
  days: {flexDirection: 'row', columnGap: 8, overflow: 'hidden'},
});
