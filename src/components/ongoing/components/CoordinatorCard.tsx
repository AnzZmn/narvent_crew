import {StyleSheet, Text, View} from 'react-native';
import Surface from '../../worker-home/components/Surface';
import PrimaryButton from '../../ui/PrimaryButton';
import {C, font} from '../../ui/theme';
import SoftButton from '../../discover/components/SoftButton';
import type {LiveAssignment} from '../types';

type Props = {
  poc: LiveAssignment['poc'];
  onMessage: () => void;
  onCall: () => void;
};

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join('');

const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name;

/** The Narvent point of contact for this assignment, with Message / Call. */
export default function CoordinatorCard({poc, onMessage, onCall}: Props) {
  return (
    <Surface radius={22} style={styles.card}>
      <View style={styles.top}>
        <View style={styles.avatar} accessibilityElementsHidden importantForAccessibility="no">
          <Text style={styles.initials}>{initialsOf(poc.name)}</Text>
        </View>
        <View style={styles.mid}>
          <Text style={styles.name}>{poc.name}</Text>
          <Text style={styles.role}>{poc.role}</Text>
        </View>
        {poc.status ? (
          <View style={styles.status}>
            <Text style={styles.statusText}>{poc.status}</Text>
          </View>
        ) : null}
      </View>
      {poc.note ? <Text style={styles.note}>{poc.note}</Text> : null}
      <View style={styles.actions}>
        <SoftButton label="Message" height={44} onPress={onMessage} style={styles.flex} />
        <PrimaryButton label={`Call ${firstName(poc.name)}`} height={44} onPress={onCall} style={styles.flex} />
      </View>
    </Surface>
  );
}

const styles = StyleSheet.create({
  card: {marginHorizontal: 20, padding: 16, rowGap: 14},
  top: {flexDirection: 'row', alignItems: 'center', columnGap: 12},
  avatar: {width: 48, height: 48, borderRadius: 24, backgroundColor: C.chipBg, alignItems: 'center', justifyContent: 'center'},
  initials: font('700', 16, C.tagText),
  mid: {flex: 1, minWidth: 0, rowGap: 2},
  name: font('700', 16, C.ink),
  role: font('400', 13, C.sub),
  status: {height: 24, paddingHorizontal: 9, borderRadius: 12, backgroundColor: C.paidBg, justifyContent: 'center'},
  statusText: font('600', 11, C.paidText),
  note: font('400', 13, C.body, 18),
  actions: {flexDirection: 'row', columnGap: 10},
  flex: {flex: 1},
});
