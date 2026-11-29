import {useState} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import Avatar from '../../ui/Avatar';
import {Icon, PATHS} from '../../ui/icons';
import {C, font, useGlass} from '../../ui/theme';
import InfoChip from '../../discover/components/InfoChip';

type Props = {
  name: string;
  photoUri?: string;
  verified: boolean;
  headline?: string;
  onOpenSettings?: () => void;
  onVerify?: () => void;
};

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join('');

/** Photo, name, verified state and the settings button. */
export default function HomeHeader({name, photoUri, verified, headline, onOpenSettings, onVerify}: Props) {
  const glass = useGlass();
  const [verifyPressed, setVerifyPressed] = useState(false);
  const [settingsPressed, setSettingsPressed] = useState(false);
  return (
    <View style={styles.row}>
      <View>
        <Avatar size={56} uri={photoUri} initials={initialsOf(name)} />
        {verified && (
          <View style={styles.tick} accessibilityElementsHidden importantForAccessibility="no">
            <Icon d={PATHS.check} size={12} color={C.white} strokeWidth={3} />
          </View>
        )}
      </View>

      <View style={styles.mid}>
        <View style={styles.nameRow}>
          <Text style={styles.name} numberOfLines={1}>
            {name}
          </Text>
          {verified && <InfoChip label="Verified" icon={PATHS.checkSm} iconViewBox="0 0 12 12" />}
        </View>
        {verified ? (
          headline ? (
            <Text style={styles.headline} numberOfLines={1}>
              {headline}
            </Text>
          ) : null
        ) : (
          <Pressable
            onPress={onVerify}
            onPressIn={() => setVerifyPressed(true)}
            onPressOut={() => setVerifyPressed(false)}
            disabled={!onVerify}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Not verified. Verify now"
            style={[styles.unverified, verifyPressed && styles.pressed]}>
            <Icon d={PATHS.info} size={13} color={C.pendingText} strokeWidth={2.2} />
            <Text style={styles.unverifiedText}>Not verified · Verify now</Text>
          </Pressable>
        )}
      </View>

      <Pressable
        onPress={onOpenSettings}
        onPressIn={() => setSettingsPressed(true)}
        onPressOut={() => setSettingsPressed(false)}
        hitSlop={6}
        accessibilityRole="button"
        accessibilityLabel="Settings"
        style={[styles.gear, glass ? styles.gearGlass : styles.gearFlat, settingsPressed && styles.pressed]}>
        <Icon d={PATHS.gear} size={22} color={C.ink} strokeWidth={1.7} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {flexDirection: 'row', alignItems: 'center', columnGap: 12, paddingHorizontal: 20},
  tick: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: C.violet,
    borderWidth: 2,
    borderColor: C.flatBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mid: {flex: 1, minWidth: 0, rowGap: 5},
  nameRow: {flexDirection: 'row', alignItems: 'center', columnGap: 8},
  name: {...font('700', 20, C.ink, 24), flexShrink: 1},
  headline: font('400', 13, C.sub),
  unverified: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 6,
    height: 26,
    paddingHorizontal: 10,
    borderRadius: 13,
    backgroundColor: C.pendingBg,
  },
  unverifiedText: font('600', 12, C.pendingText),
  gear: {width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', borderWidth: 1},
  gearGlass: {backgroundColor: 'rgba(255,255,255,0.6)', borderColor: C.glassEdge},
  gearFlat: {backgroundColor: C.white, borderColor: C.flatLine},
  pressed: {opacity: 0.7},
});
