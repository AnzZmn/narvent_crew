import {useEffect, useState} from 'react';
import {Image, Linking, Pressable, StyleSheet, Text, View} from 'react-native';
import {Icon, PATHS} from '../../ui/icons';
import {C, MONO, font} from '../../ui/theme';
import {initials} from '../../discover/utils/format';
import {clockTime} from '../utils/fromJob';
import type {TeamMember} from '../types';

export type WaitingArrival = {member: TeamMember; at: string; photoUri?: string};

type Props = {
  /** crew who took today's sign-in selfie and aren't marked present yet; oldest first */
  waiting: WaitingArrival[];
  /** null while scanning isn't possible (e.g. signed off) */
  onScan: (() => void) | null;
};

/** Rows shown before "+ N more". */
const MAX = 5;

/**
 * Coordinator portal, top of the screen: crew who have reached the site and taken their sign-in
 * selfie, waiting for the coordinator to scan their QR. The portal's one solid (deep violet) card,
 * so it reads as "needs you now".
 */
export default function ArrivalsCard({waiting, onScan}: Props) {
  // "12 min ago" stays current
  const [now, setNow] = useState(() => Date.now());
  const [scanPressed, setScanPressed] = useState(false);
  useEffect(() => {
    if (!waiting.length) return;
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, [waiting.length]);
  if (!waiting.length) return null;
  const shown = waiting.slice(0, MAX);
  const more = waiting.length - shown.length;
  return (
    <View style={styles.card} accessibilityRole="summary">
      <View style={styles.head}>
        <View style={styles.headIcon}>
          <Icon d={PATHS.pin} size={18} color={C.white} strokeWidth={2} />
          <View style={styles.ping} />
        </View>
        <View style={styles.flex}>
          <Text style={styles.title} accessibilityRole="header">
            {waiting.length === 1 ? '1 person has arrived' : `${waiting.length} people have arrived`}
          </Text>
          <Text style={styles.sub}>Took their sign-in selfie on site. Scan their QR to mark them present.</Text>
        </View>
      </View>

      <View style={styles.list}>
        {shown.map((w, i) => (
          <ArrivalRow key={w.member.nuId} item={w} now={now} first={i === 0} />
        ))}
        {more > 0 && <Text style={styles.more}>+ {more} more waiting · see the list below</Text>}
      </View>

      {onScan && (
        <Pressable
          onPress={onScan}
          onPressIn={() => setScanPressed(true)}
          onPressOut={() => setScanPressed(false)}
          accessibilityRole="button"
          accessibilityLabel="Scan QR"
          style={[styles.scan, scanPressed && styles.pressed]}>
          <Icon d={PATHS.scan} size={18} color={C.arrived} strokeWidth={2} />
          <Text style={styles.scanText}>Scan QR</Text>
        </Pressable>
      )}
    </View>
  );
}

function ArrivalRow({item: {member: m, at, photoUri}, now, first}: {item: WaitingArrival; now: number; first: boolean}) {
  const [pressed, setPressed] = useState(false);
  const time = clockTime(new Date(at));
  const mins = Math.max(0, Math.round((now - new Date(at).getTime()) / 60000));
  const ago = mins < 1 ? 'just now' : mins < 60 ? `${mins} min ago` : `${Math.floor(mins / 60)} hr ago`;
  return (
    <View style={[styles.row, !first && styles.divider]}>
      <View style={styles.rowInfo} accessible accessibilityLabel={`${m.name}, Narvent Id ${m.nuId.split('').join(' ')}, sign-in selfie at ${time}, ${ago}`}>
        <View>
          {photoUri ? (
            <Image source={{uri: photoUri}} style={styles.avatar} accessibilityIgnoresInvertColors />
          ) : (
            <View style={[styles.avatar, styles.initials]}>
              <Text style={styles.initialsText}>{initials(m.name)}</Text>
            </View>
          )}
          <View style={styles.camBadge}>
            <Icon d={PATHS.camera} size={10} color={C.white} strokeWidth={2.2} />
          </View>
        </View>
        <View style={styles.flex}>
          <Text style={styles.name} numberOfLines={1}>
            {m.name}
          </Text>
          <Text style={styles.meta} numberOfLines={1}>
            <Text style={styles.nuId}>{m.nuId}</Text> · Selfie {time} · {ago}
          </Text>
        </View>
      </View>
      {m.phone ? (
        <Pressable
          onPress={() => Linking.openURL(`tel:${m.phone}`)}
          onPressIn={() => setPressed(true)}
          onPressOut={() => setPressed(false)}
          hitSlop={4}
          accessibilityRole="button"
          accessibilityLabel={`Call ${m.name}`}
          accessibilityHint={`Dials ${m.phone}`}
          style={[styles.call, pressed && styles.pressed]}>
          <Icon d={PATHS.phone} size={16} color={C.tagText} strokeWidth={1.8} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 20,
    padding: 14,
    rowGap: 12,
    borderRadius: 22,
    backgroundColor: C.arrived,
    elevation: 8,
    shadowColor: C.arrived,
    shadowOpacity: 0.3,
    shadowRadius: 16,
    shadowOffset: {width: 0, height: 10},
  },
  flex: {flex: 1, minWidth: 0},
  head: {flexDirection: 'row', alignItems: 'flex-start', columnGap: 12},
  headIcon: {width: 38, height: 38, borderRadius: 12, backgroundColor: C.arrivedRaised, alignItems: 'center', justifyContent: 'center'},
  ping: {
    position: 'absolute',
    top: -3,
    right: -3,
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: C.lime,
    borderWidth: 2,
    borderColor: C.arrived,
  },
  title: font('700', 16, C.white, 20),
  sub: {...font('400', 12.5, C.arrivedSub, 17), marginTop: 2},
  list: {borderRadius: 16, backgroundColor: C.white, overflow: 'hidden'},
  row: {flexDirection: 'row', alignItems: 'center', columnGap: 8, paddingVertical: 10, paddingLeft: 12, paddingRight: 10},
  divider: {borderTopWidth: 1, borderTopColor: C.hair},
  rowInfo: {flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', columnGap: 10},
  avatar: {width: 38, height: 38, borderRadius: 19},
  initials: {backgroundColor: C.chipBg, alignItems: 'center', justifyContent: 'center'},
  initialsText: font('700', 12.5, C.tagText),
  camBadge: {
    position: 'absolute',
    right: -3,
    bottom: -3,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: C.arrived,
    borderWidth: 2,
    borderColor: C.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: font('600', 13.5, C.ink, 18),
  meta: {...font('400', 11.5, C.sub, 16), marginTop: 1},
  nuId: {fontFamily: MONO},
  call: {width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: C.tint},
  more: {...font('500', 12, C.tagText), paddingVertical: 10, paddingHorizontal: 12, borderTopWidth: 1, borderTopColor: C.hair},
  scan: {
    height: 46,
    borderRadius: 23,
    backgroundColor: C.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: 8,
  },
  scanText: font('700', 15, C.arrived),
  pressed: {opacity: 0.75},
});
