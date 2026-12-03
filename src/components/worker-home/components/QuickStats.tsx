import {useState} from 'react';
import {Pressable, StyleProp, StyleSheet, Text, View, ViewStyle} from 'react-native';
import Surface from './Surface';
import IconTile from '../../ui/IconTile';
import {Icon} from '../../ui/icons';
import {C, font} from '../../ui/theme';

export type QuickStat = {
  icon: string;
  value: string;
  label: string;
  /**
   * 'alert': amber tile with a red dot that stands out from the violet/white cards (e.g. a booked next job).
   * 'blue' / 'orange' / 'green': tinted tiles, so stats side by side are easy to tell apart.
   */
  tone?: StatTone;
  onPress?: () => void;
  /** read by screen readers after the label, e.g. "Opens the Ongoing tab" */
  hint?: string;
};

export type StatTone = 'alert' | 'blue' | 'orange' | 'green';

/** Row of three small stat tiles under the earnings card. */
export default function QuickStats({items, style}: {items: QuickStat[]; style?: StyleProp<ViewStyle>}) {
  return (
    <View style={[styles.row, style]}>
      {items.map(s => (
        <StatTile key={s.label} stat={s} />
      ))}
    </View>
  );
}

function StatTile({stat: s}: {stat: QuickStat}) {
  const [pressed, setPressed] = useState(false);
  const t = s.tone ? TONES[s.tone] : null;

  const body = (
    <>
      {t ? (
        <View style={[styles.toneIcon, {backgroundColor: t.tile}]}>
          <Icon d={s.icon} size={18} color={t.ink} strokeWidth={2} />
          {s.tone === 'alert' && <View style={[styles.dot, {borderColor: t.bg}]} />}
        </View>
      ) : (
        <IconTile d={s.icon} size={34} iconSize={18} />
      )}
      <View style={styles.text}>
        <Text style={[styles.value, t && {color: t.ink}]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
          {s.value}
        </Text>
        <Text style={[styles.label, t && styles.toneLabel, t && {color: t.label}]} numberOfLines={1}>
          {s.label}
        </Text>
      </View>
    </>
  );

  const a11y = {
    accessible: true,
    accessibilityLabel: `${s.label}: ${s.value}`,
    accessibilityHint: s.hint,
  };

  if (t) {
    const toned = [styles.tile, styles.toneTile, {backgroundColor: t.bg, borderColor: t.border}];
    return s.onPress ? (
      <Pressable
        {...a11y}
        accessibilityRole="button"
        onPress={s.onPress}
        onPressIn={() => setPressed(true)}
        onPressOut={() => setPressed(false)}
        style={[toned, pressed && styles.pressed]}>
        {body}
      </Pressable>
    ) : (
      <View {...a11y} style={toned}>
        {body}
      </View>
    );
  }

  return (
    <Surface radius={18} style={styles.tile}>
      {s.onPress ? (
        <Pressable
          {...a11y}
          accessibilityRole="button"
          onPress={s.onPress}
          onPressIn={() => setPressed(true)}
          onPressOut={() => setPressed(false)}
          style={[styles.inner, pressed && styles.pressed]}>
          {body}
        </Pressable>
      ) : (
        <View {...a11y} style={styles.inner}>
          {body}
        </View>
      )}
    </Surface>
  );
}

/**
 * Tinted tile palettes. ink = value text and icon, label = label text; every text pair passes
 * 4.5:1 on its bg (blue 7.8 / 5.9, orange 6.5 / 6.2, green 6.7 / 5.9) and the icon on its tile.
 * Amber 'alert' is only used for the Home alert, so it stays unique there.
 */
const TONES: Record<StatTone, {bg: string; border: string; tile: string; ink: string; label: string}> = {
  alert: {bg: C.attnBg, border: C.attnBorder, tile: C.attnTile, ink: C.attnInk, label: C.attnText},
  blue: {bg: '#EEF4FD', border: '#B5CFF2', tile: '#D6E6FA', ink: '#174A93', label: '#2F5E9E'},
  orange: {bg: '#FFF2E8', border: '#F6C39B', tile: '#FCDCC3', ink: '#8F420A', label: '#8A4A16'},
  green: {bg: '#EAF7EF', border: '#A9DBBC', tile: '#D2EFDD', ink: '#18623B', label: '#2B6A47'},
};

const styles = StyleSheet.create({
  row: {flexDirection: 'row', columnGap: 10, marginHorizontal: 20},
  tile: {flex: 1, padding: 12},
  inner: {rowGap: 10},
  text: {rowGap: 2},
  value: font('700', 15, C.ink),
  label: font('400', 12, C.sub),
  pressed: {opacity: 0.7},
  toneTile: {rowGap: 10, borderRadius: 18, borderWidth: 1.5},
  toneIcon: {width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center'},
  dot: {
    position: 'absolute',
    top: -3,
    right: -3,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: C.danger,
    borderWidth: 2,
  },
  toneLabel: font('600', 12),
});
