import {useRef, useState} from 'react';
import {Image, Linking, Modal, Pressable, StatusBar, StyleSheet, Text, View} from 'react-native';
import {CameraView, useCameraPermissions, type BarcodeScanningResult} from 'expo-camera';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import PrimaryButton from '../../ui/PrimaryButton';
import {Icon, PATHS} from '../../ui/icons';
import {C, MONO, font} from '../../ui/theme';
import {initials} from '../../discover/utils/format';
import {clockTime} from '../utils/fromJob';
import type {TeamMember} from '../types';

/** What one scan did, shown in the card at the bottom of the scanner. */
export type ScanOutcome =
  | {kind: 'marked'; member: TeamMember; at: string}
  | {kind: 'already'; member: TeamMember; at: string}
  | {kind: 'unknown'; nuId: string}
  | {kind: 'invalid'};

type Props = {
  open: boolean;
  onClose: () => void;
  /** e.g. "Today, Wed 2 Dec" */
  title: string;
  /** e.g. "12 of 32 present" */
  progress: string;
  /** handle the raw QR text; return what happened */
  onScan: (data: string) => ScanOutcome;
  onUndo: (member: TeamMember) => void;
};

/** The same code again within this window is ignored, so one QR held up isn't read 30 times. */
const REPEAT_MS = 3000;

/**
 * Full-screen QR scanner for the field coordinator. Stays open for a queue of people: each scan
 * shows who it was (name, photo, Narvent Id) so the coordinator can match the face, with Undo.
 */
export default function QrScanner({open, onClose, title, progress, onScan, onUndo}: Props) {
  const insets = useSafeAreaInsets();
  const [perm, requestPerm] = useCameraPermissions();
  const [result, setResult] = useState<ScanOutcome | null>(null);
  const last = useRef<{data: string; t: number} | null>(null);
  const [closePressed, setClosePressed] = useState(false);
  const [undoPressed, setUndoPressed] = useState(false);

  const handle = ({data}: BarcodeScanningResult) => {
    const now = Date.now();
    if (last.current && last.current.data === data && now - last.current.t < REPEAT_MS) return;
    last.current = {data, t: now};
    setResult(onScan(data));
  };

  const close = () => {
    setResult(null);
    last.current = null;
    onClose();
  };

  return (
    <Modal visible={open} animationType="slide" onRequestClose={close} statusBarTranslucent presentationStyle="fullScreen">
      <StatusBar barStyle="light-content" />
      <View style={styles.root}>
        {perm?.granted ? (
          <CameraView style={StyleSheet.absoluteFill} facing="back" active={open} barcodeScannerSettings={{barcodeTypes: ['qr']}} onBarcodeScanned={handle} />
        ) : (
          <View style={styles.permBox}>
            <Icon d={PATHS.camera} size={34} color={C.white} strokeWidth={1.6} />
            <Text style={styles.permTitle}>Camera access needed</Text>
            <Text style={styles.permText}>Narvent uses the camera to scan your team&apos;s QR codes and mark their attendance.</Text>
            {perm && !perm.canAskAgain ? (
              <PrimaryButton label="Open settings" height={46} onPress={() => Linking.openSettings()} style={styles.permBtn} />
            ) : (
              <PrimaryButton label="Allow camera" height={46} onPress={requestPerm} style={styles.permBtn} />
            )}
          </View>
        )}

        {/* top bar */}
        <View style={[styles.top, {paddingTop: insets.top + 10}]}>
          <Pressable
            onPress={close}
            onPressIn={() => setClosePressed(true)}
            onPressOut={() => setClosePressed(false)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Close scanner"
            style={[styles.closeBtn, closePressed && styles.pressed]}>
            <Icon d={PATHS.close} size={20} color={C.white} strokeWidth={2.2} />
          </Pressable>
          <View style={styles.flex}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.progress} accessibilityLiveRegion="polite">
              {progress}
            </Text>
          </View>
        </View>

        {perm?.granted && (
          <View pointerEvents="none" style={styles.frameWrap}>
            <View style={styles.frame}>
              <View style={[styles.corner, styles.tl]} />
              <View style={[styles.corner, styles.tr]} />
              <View style={[styles.corner, styles.bl]} />
              <View style={[styles.corner, styles.br]} />
            </View>
            <Text style={styles.aim}>Point at the QR on their Profile</Text>
          </View>
        )}

        {/* result */}
        <View style={[styles.bottom, {paddingBottom: insets.bottom + 16}]}>
          {result && (
            <View style={styles.card} accessibilityLiveRegion="assertive">
              <ResultBody result={result} />
              {result.kind === 'marked' && (
                <Pressable
                  onPress={() => {
                    onUndo(result.member);
                    setResult(null);
                    last.current = null;
                  }}
                  onPressIn={() => setUndoPressed(true)}
                  onPressOut={() => setUndoPressed(false)}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={`Undo, unmark ${result.member.name}`}
                  style={[styles.undo, undoPressed && styles.pressed]}>
                  <Text style={styles.undoText}>Undo</Text>
                </Pressable>
              )}
            </View>
          )}
          <PrimaryButton label="Done" height={48} onPress={close} />
        </View>
      </View>
    </Modal>
  );
}

function ResultBody({result: r}: {result: ScanOutcome}) {
  const tone =
    r.kind === 'marked'
      ? {bg: C.paidBg, fg: C.paidText, icon: PATHS.check}
      : r.kind === 'already'
        ? {bg: C.chipBg, fg: C.tagText, icon: PATHS.clock}
        : {bg: C.dangerBg, fg: C.dangerText, icon: PATHS.alert};
  const member = r.kind === 'marked' || r.kind === 'already' ? r.member : null;
  const title = member ? member.name : r.kind === 'unknown' ? 'Not on this team' : 'Not a Narvent QR';
  const line =
    r.kind === 'marked'
      ? `Marked present · ${clockTime(new Date(r.at))}`
      : r.kind === 'already'
        ? `Already marked at ${clockTime(new Date(r.at))}`
        : r.kind === 'unknown'
          ? `${r.nuId} isn't booked for this job. Send them to HR.`
          : 'Ask them to tap Show my QR on their Ongoing screen in the Narvent app.';

  return (
    <View style={styles.resultRow}>
      {member?.photoUri ? (
        <Image source={{uri: member.photoUri}} style={styles.photo} accessibilityLabel={`${member.name}'s photo`} />
      ) : member ? (
        <View style={[styles.photo, styles.initials]}>
          <Text style={styles.initialsText}>{initials(member.name)}</Text>
        </View>
      ) : (
        <View style={[styles.photo, styles.initials, {backgroundColor: tone.bg}]}>
          <Icon d={tone.icon} size={22} color={tone.fg} strokeWidth={2} />
        </View>
      )}
      <View style={styles.flex}>
        <Text style={styles.resultTitle} numberOfLines={1}>
          {title}
        </Text>
        {member && <Text style={styles.resultId}>{member.nuId}</Text>}
        <View style={styles.statusRow}>
          {member && (
            <View style={[styles.statusDot, {backgroundColor: tone.bg}]}>
              <Icon d={tone.icon} size={11} color={tone.fg} strokeWidth={2.6} />
            </View>
          )}
          <Text style={[styles.resultLine, {color: tone.fg}]}>{line}</Text>
        </View>
      </View>
    </View>
  );
}

const FRAME = 240;
const CORNER = 34;

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: '#000'},
  flex: {flex: 1, minWidth: 0},
  top: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 12,
    paddingHorizontal: 16,
    paddingBottom: 14,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  closeBtn: {width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.16)'},
  title: font('700', 16, C.white, 20),
  progress: {...font('500', 13, 'rgba(255,255,255,0.85)', 17), marginTop: 1},
  frameWrap: {position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', rowGap: 16},
  frame: {width: FRAME, height: FRAME},
  corner: {position: 'absolute', width: CORNER, height: CORNER, borderColor: C.white},
  tl: {top: 0, left: 0, borderTopWidth: 4, borderLeftWidth: 4, borderTopLeftRadius: 18},
  tr: {top: 0, right: 0, borderTopWidth: 4, borderRightWidth: 4, borderTopRightRadius: 18},
  bl: {bottom: 0, left: 0, borderBottomWidth: 4, borderLeftWidth: 4, borderBottomLeftRadius: 18},
  br: {bottom: 0, right: 0, borderBottomWidth: 4, borderRightWidth: 4, borderBottomRightRadius: 18},
  aim: {
    ...font('600', 13, C.white),
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  bottom: {position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 16, rowGap: 10},
  card: {flexDirection: 'row', alignItems: 'center', columnGap: 8, padding: 14, borderRadius: 20, backgroundColor: C.white},
  resultRow: {flex: 1, flexDirection: 'row', alignItems: 'center', columnGap: 12},
  photo: {width: 52, height: 52, borderRadius: 26},
  initials: {backgroundColor: C.chipBg, alignItems: 'center', justifyContent: 'center'},
  initialsText: font('700', 17, C.tagText),
  resultTitle: font('700', 15, C.ink, 19),
  resultId: {...font('500', 11, C.sub), fontFamily: MONO, marginTop: 1},
  statusRow: {flexDirection: 'row', alignItems: 'center', columnGap: 5, marginTop: 4},
  statusDot: {width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center'},
  resultLine: {...font('600', 12.5, C.ink, 17), flexShrink: 1},
  undo: {height: 36, paddingHorizontal: 14, borderRadius: 18, justifyContent: 'center', backgroundColor: C.tint},
  undoText: font('600', 13, C.tagText),
  permBox: {flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, rowGap: 10},
  permTitle: {...font('700', 18, C.white), marginTop: 6},
  permText: {...font('400', 14, 'rgba(255,255,255,0.8)', 20), textAlign: 'center'},
  permBtn: {alignSelf: 'stretch', marginTop: 10},
  pressed: {opacity: 0.75},
});
