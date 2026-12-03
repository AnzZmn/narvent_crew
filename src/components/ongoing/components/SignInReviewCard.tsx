import {useState} from 'react';
import {Image, Pressable, StyleSheet, Text, View} from 'react-native';
import SoftButton from '../../discover/components/SoftButton';
import {Icon, PATHS} from '../../ui/icons';
import {C, font} from '../../ui/theme';

type Props = {
  /** the coordinator's sign-in selfie */
  photoUri?: string;
  /** who verifies it, e.g. "Meera" */
  verifier: string;
  teamName: string;
  onCall: () => void;
  /** dev builds: stand in for HR */
  onDevVerdict?: (v: 'verified' | 'rejected') => void;
};

/**
 * Coordinator portal while Narvent HR checks the coordinator's sign-in selfie. Team attendance
 * and arrivals stay hidden until it's verified. Blue = "in review", as for bookings waiting on HR.
 */
export default function SignInReviewCard({photoUri, verifier, teamName, onCall, onDevVerdict}: Props) {
  const [okPressed, setOkPressed] = useState(false);
  const [noPressed, setNoPressed] = useState(false);
  return (
    <View style={styles.card} accessibilityRole="summary">
      <View style={styles.row}>
        {photoUri ? (
          <Image source={{uri: photoUri}} style={styles.photo} accessibilityLabel="Your sign-in selfie" />
        ) : (
          <View style={[styles.photo, styles.icon]}>
            <Icon d={PATHS.camera} size={20} color={C.awaiting} strokeWidth={1.8} />
          </View>
        )}
        <View style={styles.flex}>
          <View style={styles.chip}>
            <Icon d={PATHS.clock} size={12} color={C.awaiting} strokeWidth={2.2} />
            <Text style={styles.chipText}>Verifying</Text>
          </View>
          <Text style={styles.title}>{verifier} is checking your sign-in selfie</Text>
          <Text style={styles.text}>
            Team attendance and who has arrived from {teamName} show here as soon as it&apos;s verified.
          </Text>
        </View>
      </View>

      <SoftButton label={`Call ${verifier}`} icon={PATHS.phone} height={44} tone="awaiting" onPress={onCall} />

      {onDevVerdict && (
        <View style={styles.devRow}>
          <Pressable
            onPress={() => onDevVerdict('verified')}
            onPressIn={() => setOkPressed(true)}
            onPressOut={() => setOkPressed(false)}
            hitSlop={8}
            accessibilityRole="button"
            style={okPressed && styles.pressed}>
            <Text style={styles.devText}>Dev only: simulate {verifier} verifying</Text>
          </Pressable>
          <Pressable
            onPress={() => onDevVerdict('rejected')}
            onPressIn={() => setNoPressed(true)}
            onPressOut={() => setNoPressed(false)}
            hitSlop={8}
            accessibilityRole="button"
            style={noPressed && styles.pressed}>
            <Text style={styles.devText}>rejecting</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 20,
    padding: 14,
    rowGap: 12,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: C.awaitingLine,
    backgroundColor: C.awaitingBg,
  },
  row: {flexDirection: 'row', alignItems: 'flex-start', columnGap: 12},
  flex: {flex: 1, minWidth: 0},
  photo: {width: 56, height: 56, borderRadius: 16},
  icon: {backgroundColor: C.awaitingTile, alignItems: 'center', justifyContent: 'center'},
  chip: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 4,
    height: 22,
    paddingHorizontal: 8,
    borderRadius: 11,
    backgroundColor: C.awaitingTile,
  },
  chipText: font('600', 11, C.awaiting),
  title: {...font('700', 15, C.ink, 20), marginTop: 6},
  text: {...font('400', 12.5, C.awaitingSub, 17), marginTop: 2},
  devRow: {flexDirection: 'row', flexWrap: 'wrap', columnGap: 12, rowGap: 6},
  devText: {...font('500', 11.5, C.awaitingSub), textDecorationLine: 'underline'},
  pressed: {opacity: 0.75},
});
