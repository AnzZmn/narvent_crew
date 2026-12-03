import {useState} from 'react';
import {Modal, Pressable, StyleSheet, Text, View} from 'react-native';
import QrCode from '../../ui/QrCode';
import SoftButton from '../../discover/components/SoftButton';
import {workerQrValue} from '../../../lib/workerQr';
import {C, MONO, font} from '../../ui/theme';

type Props = {
  open: boolean;
  onClose: () => void;
  nuId: string;
  name: string;
};

/** The worker's attendance QR (their Narvent Id), on the assignment screen of QR-attendance jobs. */
export default function MyQrModal({open, onClose, nuId, name}: Props) {
  const [pressed, setPressed] = useState(false);
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.root}>
        <Pressable
          style={[StyleSheet.absoluteFill, styles.backdrop, pressed && styles.backdropPressed]}
          onPress={onClose}
          onPressIn={() => setPressed(true)}
          onPressOut={() => setPressed(false)}
          accessibilityRole="button"
          accessibilityLabel="Close QR"
        />
        <View style={styles.card} accessibilityViewIsModal>
          <Text style={styles.title} accessibilityRole="header">
            Your Narvent QR
          </Text>
          <Text style={styles.sub}>Show this to your field coordinator to mark your attendance.</Text>
          <View style={styles.qrBox}>
            <QrCode value={workerQrValue(nuId)} size={220} accessibilityLabel={`Attendance QR code for ${name}, Narvent Id ${nuId}`} />
          </View>
          <Text style={styles.name}>{name}</Text>
          <Text style={styles.id}>Narvent Id {nuId}</Text>
          <SoftButton label="Close" onPress={onClose} height={46} style={styles.close} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24},
  backdrop: {backgroundColor: 'rgba(14,14,20,0.5)'},
  backdropPressed: {backgroundColor: 'rgba(14,14,20,0.55)'},
  card: {width: '100%', maxWidth: 340, padding: 20, borderRadius: 24, backgroundColor: C.white, alignItems: 'center'},
  title: font('700', 17, C.ink, 22),
  sub: {...font('400', 12.5, C.sub, 17), textAlign: 'center', marginTop: 4},
  qrBox: {marginTop: 16, padding: 6, borderRadius: 18, borderWidth: 1, borderColor: C.line, backgroundColor: C.white},
  name: {...font('600', 14, C.ink), marginTop: 12},
  id: {...font('500', 11.5, C.chipText), fontFamily: MONO, marginTop: 2},
  close: {alignSelf: 'stretch', marginTop: 16},
});
