import {StyleSheet, Text, View} from 'react-native';
import Surface from '../../worker-home/components/Surface';
import {C, font} from '../../ui/theme';
import InfoChip from '../../discover/components/InfoChip';

/** Lavender card: what to bring (chips) and the site rules (bullets). */
export default function BeforeYouGo({bring, rules}: {bring: string[]; rules: string[]}) {
  if (!bring.length && !rules.length) return null;
  return (
    <Surface tone="tint" radius={22} style={styles.card}>
      {bring.length > 0 && (
        <>
          <Text style={styles.heading} accessibilityRole="header">
            Bring with you
          </Text>
          <View style={styles.chips}>
            {bring.map(b => (
              <InfoChip key={b} label={b} />
            ))}
          </View>
        </>
      )}
      {bring.length > 0 && rules.length > 0 && <View style={styles.rule} />}
      {rules.length > 0 && (
        <>
          <Text style={styles.heading} accessibilityRole="header">
            Site rules
          </Text>
          <View style={styles.list}>
            {rules.map(r => (
              <View key={r} style={styles.item}>
                <Text style={styles.bullet}>•</Text>
                <Text style={styles.itemText}>{r}</Text>
              </View>
            ))}
          </View>
        </>
      )}
    </Surface>
  );
}

const styles = StyleSheet.create({
  card: {marginHorizontal: 20, padding: 16, rowGap: 12},
  heading: font('600', 14, C.body),
  chips: {flexDirection: 'row', flexWrap: 'wrap', gap: 6},
  rule: {height: 1, backgroundColor: C.outline},
  list: {rowGap: 6},
  item: {flexDirection: 'row', columnGap: 8},
  bullet: font('700', 13, C.body, 18),
  itemText: {...font('400', 13, C.body, 18), flex: 1},
});
