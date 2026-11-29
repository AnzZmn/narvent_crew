/**
 * Ongoing tab, live assignment: header with Live badge → job + progress → reporting / finish / duration →
 * location → Narvent coordinator → how to do this job (sign-in selfie, any proof steps, sign-off selfie) →
 * what to bring + site rules → report a problem.
 * The platform picks the look (iOS glass, Android flat); pass `variant` to force one.
 */
import {useEffect, useRef, useState} from 'react';
import {Alert, Linking, Platform, Pressable, ScrollView, StatusBar, StyleSheet, Text, View} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Background from '../worker-home/components/Background';
import Surface from '../worker-home/components/Surface';
import QuickStats from '../worker-home/components/QuickStats';
import Toast from '../ui/Toast';
import {Icon, PATHS} from '../ui/icons';
import {C, font, Variant, VariantContext} from '../ui/theme';
import {openDirections} from '../discover/utils/directions';
import AssignmentHero from './components/AssignmentHero';
import LocationCard from './components/LocationCard';
import CoordinatorCard from './components/CoordinatorCard';
import JobChecklist, {BusyKey, CheckpointKind} from './components/JobChecklist';
import BeforeYouGo from './components/BeforeYouGo';
import {captureGeotaggedPhoto, GEO_PHOTO_ERROR_TEXT, GeoPhotoError} from './utils/geoPhoto';
import type {Checkpoint, LiveAssignment, ProofPhoto} from './types';

export type OngoingAssignmentProps = {
  assignment: LiveAssignment;
  variant?: Variant;
  /** "Report a problem" row */
  onReportProblem?: (a: LiveAssignment) => void;
  /**
   * Upload a sign-in / sign-off selfie. Resolve once the backend has it (the row shows "Verifying");
   * reject to show an error. The coordinator's verification arrives with the next refresh.
   */
  onSubmitSelfie?: (kind: CheckpointKind, photo: ProofPhoto, a: LiveAssignment) => Promise<void>;
  /** Upload a proof photo for a job step. Same contract as onSubmitSelfie. */
  onSubmitStepPhoto?: (stepId: string, photo: ProofPhoto, a: LiveAssignment) => Promise<void>;
  /** Quietly refetch the assignment (no skeleton). Polled while a selfie is being verified. */
  onRefresh?: () => void;
  /** default: open the SMS app to the coordinator */
  onMessageCoordinator?: (a: LiveAssignment) => void;
  /** default: open the phone dialer to the coordinator */
  onCallCoordinator?: (a: LiveAssignment) => void;
};

const TAB_H = 58;

type Sent = {signIn?: Checkpoint; signOff?: Checkpoint; steps: Record<string, string[]>};
const EMPTY_SENT: Sent = {steps: {}};

export default function OngoingAssignment({
  assignment: a,
  variant,
  onReportProblem,
  onSubmitSelfie,
  onSubmitStepPhoto,
  onRefresh,
  onMessageCoordinator,
  onCallCoordinator,
}: OngoingAssignmentProps) {
  const insets = useSafeAreaInsets();
  const look: Variant = variant ?? (Platform.OS === 'ios' ? 'glass' : 'flat');
  const tabBottom = Math.max(insets.bottom, 10) + 14;

  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
  }, []);
  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 1800);
  };

  const copyAddress = async () => {
    await Clipboard.setStringAsync(`${a.location.line1}, ${a.location.line2}`);
    showToast('Address copied');
  };
  // Selfies / photos sent from this device, shown until the next fetch reflects them.
  // A different assignment starts clean (state adjusted during render, not in an effect).
  const [sent, setSent] = useState<Sent>(EMPTY_SENT);
  const [sentFor, setSentFor] = useState(a.id);
  if (sentFor !== a.id) {
    setSentFor(a.id);
    setSent(EMPTY_SENT);
  }
  const [busy, setBusy] = useState<BusyKey>(null);

  // The server wins once it has moved past "todo" / "rejected"; until then show what was just sent.
  const effective = (server: Checkpoint, local?: Checkpoint) =>
    local && (server.status === 'todo' || server.status === 'rejected') ? local : server;
  const signIn = effective(a.signIn, sent.signIn);
  const signOff = effective(a.signOff, sent.signOff);
  const steps = a.steps.map(s => ({...s, photos: [...s.photos, ...(sent.steps[s.id] ?? []).map(uri => ({uri}))]}));

  // Poll quietly while the coordinator is verifying a selfie.
  const verifying = signIn.status === 'pending' || signOff.status === 'pending';
  useEffect(() => {
    if (!verifying || !onRefresh) return;
    const t = setInterval(onRefresh, 15000);
    return () => clearInterval(t);
  }, [verifying, onRefresh]);

  const capture = async (source: 'camera' | 'library', front: boolean): Promise<ProofPhoto | null> => {
    try {
      return await captureGeotaggedPhoto({source, front});
    } catch (e) {
      const t = e instanceof GeoPhotoError ? GEO_PHOTO_ERROR_TEXT[e.reason] : {title: 'Something went wrong', body: 'Please try again.'};
      Alert.alert(t.title, t.body);
      return null;
    }
  };

  const takeSelfie = async (kind: CheckpointKind) => {
    if (busy) return;
    const photo = await capture('camera', true);
    if (!photo) return;
    setBusy(kind);
    try {
      await onSubmitSelfie?.(kind, photo, a);
      setSent(s => ({...s, [kind]: {status: 'pending', photoUri: photo.uri}}));
      showToast(`Selfie sent to ${a.poc.name.split(/\s+/)[0]}`);
    } catch {
      Alert.alert("Couldn't send your selfie", 'Check your connection and try again.');
    } finally {
      setBusy(null);
    }
  };

  const addStepPhoto = async (stepId: string, source: 'camera' | 'library') => {
    if (busy) return;
    const photo = await capture(source, false);
    if (!photo) return;
    setBusy(`step:${stepId}`);
    try {
      await onSubmitStepPhoto?.(stepId, photo, a);
      setSent(s => ({...s, steps: {...s.steps, [stepId]: [...(s.steps[stepId] ?? []), photo.uri]}}));
      showToast('Photo added');
    } catch {
      Alert.alert("Couldn't upload the photo", 'Check your connection and try again.');
    } finally {
      setBusy(null);
    }
  };

  const call = () => (onCallCoordinator ? onCallCoordinator(a) : Linking.openURL(`tel:${a.poc.phone}`));
  const message = () => (onMessageCoordinator ? onMessageCoordinator(a) : Linking.openURL(`sms:${a.poc.phone}`));

  return (
    <VariantContext.Provider value={look}>
      <View style={styles.root}>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
        <Background />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{paddingTop: insets.top + 14, paddingBottom: tabBottom + TAB_H + 26}}>
          <View style={styles.header}>
            <View style={styles.flex}>
              <Text style={styles.h1} accessibilityRole="header">
                Ongoing assignment
              </Text>
              <Text style={styles.date}>{a.dateLabel}</Text>
            </View>
            <View style={styles.live} accessible accessibilityLabel="Live assignment">
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>Live</Text>
            </View>
          </View>

          <View style={styles.stack}>
            <View style={styles.tight}>
              <AssignmentHero assignment={a} signIn={signIn} signOff={signOff} />
              <QuickStats
                items={[
                  {icon: PATHS.clock, value: a.reportingTime, label: 'Reporting time'},
                  {icon: PATHS.flag, value: a.expectedFinish, label: 'Expected finish'},
                  {icon: PATHS.timer, value: a.duration, label: 'Duration'},
                ]}
              />
            </View>

            <View style={styles.section}>
              <Heading>Location</Heading>
              <LocationCard
                location={a.location}
                onDirections={() => openDirections(a.location.coordinate, a.location.line1)}
                onCopyAddress={copyAddress}
              />
            </View>

            <View style={styles.section}>
              <Heading>Your Narvent coordinator</Heading>
              <CoordinatorCard poc={a.poc} onMessage={message} onCall={call} />
            </View>

            <JobChecklist
              pocFirstName={a.poc.name.split(/\s+/)[0]}
              signIn={signIn}
              signOff={signOff}
              steps={steps}
              busy={busy}
              onCall={call}
              onSelfie={takeSelfie}
              onStepPhoto={addStepPhoto}
            />

            <View style={styles.tight}>
              <BeforeYouGo bring={a.bring} rules={a.rules} />
              {onReportProblem && <ProblemRow onPress={() => onReportProblem(a)} />}
            </View>

          </View>
        </ScrollView>

        <Toast message={toast} offset={14} />
      </View>
    </VariantContext.Provider>
  );
}

function Heading({children}: {children: string}) {
  return (
    <Text style={styles.h2} accessibilityRole="header">
      {children}
    </Text>
  );
}

function ProblemRow({onPress}: {onPress: () => void}) {
  const [pressed, setPressed] = useState(false);
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      accessibilityRole="button"
      accessibilityLabel="Report a problem. Can't get in, running late or the job changed"
      style={[styles.problemWrap, pressed && styles.pressed]}>
      <Surface radius={18} style={styles.problem}>
        <View style={styles.problemIcon}>
          <Icon d={PATHS.alert} size={18} color={C.dangerText} strokeWidth={2} />
        </View>
        <View style={styles.flex}>
          <Text style={styles.problemTitle}>Report a problem</Text>
          <Text style={styles.problemSub}>{"Can't get in, running late or the job changed"}</Text>
        </View>
        <Icon d={PATHS.chevronRight} size={18} color={C.sub} strokeWidth={2} />
      </Surface>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, overflow: 'hidden'},
  flex: {flex: 1, minWidth: 0},
  header: {flexDirection: 'row', alignItems: 'flex-start', columnGap: 12, paddingHorizontal: 20, marginBottom: 18},
  h1: {...font('700', 26, C.ink, 32), letterSpacing: -0.3},
  date: {...font('400', 13, C.sub), marginTop: 4},
  live: {
    marginTop: 4,
    height: 28,
    paddingLeft: 10,
    paddingRight: 12,
    borderRadius: 14,
    backgroundColor: C.dangerBg,
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 6,
  },
  liveDot: {width: 8, height: 8, borderRadius: 4, backgroundColor: C.danger, borderWidth: 2, borderColor: 'rgba(229,72,77,0.25)'},
  liveText: font('600', 13, C.dangerText),
  stack: {rowGap: 24},
  tight: {rowGap: 12},
  section: {rowGap: 10},
  h2: {...font('700', 18, C.ink, 22), letterSpacing: -0.2, marginHorizontal: 20},
  problemWrap: {marginHorizontal: 20},
  problem: {flexDirection: 'row', alignItems: 'center', columnGap: 12, paddingVertical: 14, paddingLeft: 16, paddingRight: 12},
  problemIcon: {width: 36, height: 36, borderRadius: 12, backgroundColor: C.dangerBg, alignItems: 'center', justifyContent: 'center'},
  problemTitle: font('600', 14, C.ink),
  problemSub: {...font('400', 12, C.sub), marginTop: 2},
  pressed: {opacity: 0.75},
});
