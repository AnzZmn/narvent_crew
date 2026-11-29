import {StyleProp, StyleSheet, Text, View, ViewStyle} from 'react-native';
import Surface from './Surface';
import IconTile from '../../ui/IconTile';
import {C, font} from '../../ui/theme';

export type QuickStat = {icon: string; value: string; label: string};

/** Row of three small stat tiles under the earnings card. */
export default function QuickStats({items, style}: {items: QuickStat[]; style?: StyleProp<ViewStyle>}) {
  return (
    <View style={[styles.row, style]}>
      {items.map(s => (
        <Surface key={s.label} radius={18} style={styles.tile}>
          <IconTile d={s.icon} size={34} iconSize={18} />
          <View style={styles.text} accessible accessibilityLabel={`${s.label}: ${s.value}`}>
            <Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
              {s.value}
            </Text>
            <Text style={styles.label} numberOfLines={1}>
              {s.label}
            </Text>
          </View>
        </Surface>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {flexDirection: 'row', columnGap: 10, marginHorizontal: 20},
  tile: {flex: 1, padding: 12, rowGap: 10},
  text: {rowGap: 2},
  value: font('700', 15, C.ink),
  label: font('400', 12, C.sub),
});
