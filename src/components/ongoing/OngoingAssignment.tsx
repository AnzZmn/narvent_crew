/**
 * Ongoing tab, live assignment: header with Live badge → job + progress → reporting / finish / duration →
 * (field coordinators: team attendance with the QR scanner, per day) →
 * location → Narvent coordinator → how to do this job (sign-in selfie, any proof steps, sign-off selfie) →
 * what to bring + site rules → report a problem.
 * The platform picks the look (iOS glass, Android flat); pass `variant` to force one.
 */
import {useEffect, useMemo, useRef, useState} from 'react';
import {Alert, Linking, Platform, Pressable, ScrollView, StatusBar, StyleSheet, Text, View} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Background from '../worker-home/components/Background';
import Surface from '../worker-home/components/Surface';
import QuickStats from '../worker-home/components/QuickStats';
import Toast from '../ui/Toast';
import {BackArrow, Icon, PATHS} from '../ui/icons';
import {C, font, Variant, VariantContext} from '../ui/theme';
import {openDirections} from '../discover/utils/directions';
import AssignmentHero from './components/AssignmentHero';
import LocationCard from './components/LocationCard';
import CoordinatorCard from './components/CoordinatorCard';
import JobChecklist, {BusyKey, CheckpointKind, SelfieVerdict} from './components/JobChecklist';
import BeforeYouGo from './components/BeforeYouGo';
import TeamAttendance from './components/TeamAttendance';
import ArrivalsCard, {WaitingArrival} from './components/ArrivalsCard';
import SignInReviewCard from './components/SignInReviewCard';
import AuditWork from './components/AuditWork';
import {auditSummary} from './utils/audit';
import {formatINR} from '../discover/utils/format';
import type {AuditStore} from '../discover/types';
import LiveBadge from './components/LiveBadge';
import MyAttendance from './components/MyAttendance';
import MyQrModal from './components/MyQrModal';
import QrScanner, {ScanOutcome} from './components/QrScanner';
import {captureGeotaggedPhoto, GEO_PHOTO_ERROR_TEXT, GeoPhotoError} from './utils/geoPhoto';
import {shortDate} from './utils/fromJob';
import {toDayKey} from '../discover/utils/slots';
import {parseWorkerQr} from '../../lib/workerQr';
import {isLastDay} from './BookedWorksContext';
import {useIsFocused} from 'expo-router';
import {useWatchedLocation} from './hooks/useWatchedLocation';
import {formatAway, metersBetween, SITE_RADIUS_M, SiteCheck} from './utils/site';
import type {ArrivalLog, AssignmentDay, AttendanceLog, AuditVisit, AttendanceMark, Checkpoint, LiveAssignment, ProofPhoto, TeamMember} from './types';

export type OngoingAssignmentProps = {
  assignment: LiveAssignment;
  variant?: Variant;
  /** Shows a back button in the header (e.g. back to the Ongoing works list) */
  onBack?: () => void;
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
  /**
   * Field coordinators: a team member was scanned present (day = YYYY-MM-DD). Shown at once;
   * reject to roll it back with an error. The next refresh should bring it back in `team.attendance`.
   */
  onMarkAttendance?: (day: string, member: TeamMember, mark: AttendanceMark, a: LiveAssignment) => Promise<void>;
  /**
   * Temporary, dev builds only: pretend the coordinator / HR verified or rejected the sign-in or
   * sign-off selfie. Set that checkpoint to the verdict (the parent owns that state).
   */
  onDevSelfieVerdict?: (kind: CheckpointKind, verdict: SelfieVerdict, a: LiveAssignment) => void;
  /**
   * Temporary, dev builds only: a multi-day work's day is signed off; act as if the next day has
   * come (so the next day's sign-in and the last day's sign-off can be tried today).
   */
  onDevNextDay?: () => void;
  /**
   * Audit works: save one store's visit (sign-in selfie, proof photos, sign-off selfie). Resolve
   * once the backend has it; reject to show an error. Nothing waits for verification: HR reviews
   * visits in batches.
   */
  onAuditVisit?: (storeId: string, visit: AuditVisit, a: LiveAssignment) => Promise<void>;
  /** Temporary, dev builds only: pretend HR reviewed an audit batch */
  onDevAuditReview?: (batch: number, status: 'approved' | 'flagged', a: LiveAssignment) => void;
  /** The signed-in worker, for "Show my QR" on their attendance card. */
  me?: {nuId: string; name: string};
  /** Undo on the scanner. Same contract as onMarkAttendance. */
  onUndoAttendance?: (day: string, member: TeamMember, a: LiveAssignment) => Promise<void>;
};

/** Marks made on this device, over the server's log; null = undone here. */
type Overlay = Record<string, Record<string, AttendanceMark | null>>;

function mergeLog(server: AttendanceLog, overlay: Overlay): AttendanceLog {
  const out: AttendanceLog = {...server};
  Object.entries(overlay).forEach(([day, marks]) => {
    const merged = {...(server[day] ?? {})};
    Object.entries(marks).forEach(([id, m]) => {
      if (m) merged[id] = m;
      else delete merged[id];
    });
    out[day] = merged;
  });
  return out;
}

/** Drop one overlay entry so the server's value shows again. */
function withoutOverlay(o: Overlay, day: string, id: string): Overlay {
  const {[id]: _gone, ...rest} = o[day] ?? {};
  return {...o, [day]: rest};
}

const TAB_H = 58;

type Sent = {signIn?: Checkpoint; signOff?: Checkpoint; steps: Record<string, string[]>};
const EMPTY_SENT: Sent = {steps: {}};

export default function OngoingAssignment({
  assignment: a,
  variant,
  onBack,
  onReportProblem,
  onSubmitSelfie,
  onSubmitStepPhoto,
  onRefresh,
  onMessageCoordinator,
  onCallCoordinator,
  onMarkAttendance,
  onUndoAttendance,
  onDevSelfieVerdict,
  onDevNextDay,
  onAuditVisit,
  onDevAuditReview,
  me,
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
  // the work day these selfies are for; a new day (multi-day works) starts clean too
  const sentKey = `${a.id}:${a.currentDay ?? ''}`;
  const [sentFor, setSentFor] = useState(sentKey);
  const [overlay, setOverlay] = useState<Overlay>({});
  // dev builds: crew "arrivals" simulated on this device, over the server's
  const [devArrivals, setDevArrivals] = useState<ArrivalLog>({});
  if (sentFor !== sentKey) {
    const sameWork = sentFor.startsWith(`${a.id}:`);
    setSentFor(sentKey);
    setSent(EMPTY_SENT);
    if (!sameWork) {
      setOverlay({});
      setDevArrivals({});
    }
  }
  const [busy, setBusy] = useState<BusyKey>(null);
  const [backPressed, setBackPressed] = useState(false);

  // The server wins once it has moved past "todo" / "rejected"; until then show what was just sent.
  const effective = (server: Checkpoint, local?: Checkpoint) =>
    local && (server.status === 'todo' || server.status === 'rejected') ? local : server;
  const signIn = effective(a.signIn, sent.signIn);
  const signOff = effective(a.signOff, sent.signOff);
  const steps = a.steps.map(s => ({...s, photos: [...s.photos, ...(sent.steps[s.id] ?? []).map(uri => ({uri}))]}));

  // Poll quietly while the coordinator is verifying a selfie.
  // ...and while the worker waits to be scanned in today.
  // the work day (multi-day works) stands in for "today" everywhere on this screen
  const todayKey = a.currentDay ?? toDayKey(new Date());
  const todayKeyForPoll = todayKey;
  const awaitingScan = !!a.attendance && (a.days?.some(d => d.key === todayKeyForPoll) ?? true) && !a.attendance[todayKeyForPoll];
  const verifying = signIn.status === 'pending' || signOff.status === 'pending';
  // coordinators: keep the crew's arrivals and attendance fresh while today's scanning is open
  const coordinating =
    a.procedure === 'coordinator' &&
    signIn.status === 'verified' &&
    !(signOff.status === 'pending' || signOff.status === 'verified');
  const [qrOpen, setQrOpen] = useState(false);
  useEffect(() => {
    if (!(verifying || awaitingScan || coordinating) || !onRefresh) return;
    const t = setInterval(onRefresh, 15000);
    return () => clearInterval(t);
  }, [verifying, awaitingScan, coordinating, onRefresh]);

  const capture = async (source: 'camera' | 'library', front: boolean, requireLocation = true): Promise<ProofPhoto | null> => {
    try {
      return await captureGeotaggedPhoto({source, front, requireLocation});
    } catch (e) {
      const t = e instanceof GeoPhotoError ? GEO_PHOTO_ERROR_TEXT[e.reason] : {title: 'Something went wrong', body: 'Please try again.'};
      Alert.alert(t.title, t.body);
      return null;
    }
  };

  // Sign-off must happen at the site: watch the position while it's due, and check the selfie's own fix.
  const focused = useIsFocused();
  const signOffDue = signIn.status === 'verified' && (signOff.status === 'todo' || signOff.status === 'rejected');
  const here = useWatchedLocation(focused && signOffDue);
  const siteMeters = here.location ? metersBetween(here.location, a.location.coordinate) : null;
  const signOffSite: SiteCheck =
    here.status === 'denied'
      ? {ok: false, text: "Allow location access so we can check you're at the site."}
      : here.status === 'error'
        ? {ok: false, text: "Couldn't get your location. Step outside or try again in a moment."}
        : siteMeters == null
          ? {ok: false, text: 'Checking your location…'}
          : siteMeters <= SITE_RADIUS_M
            ? {ok: true, text: "You're at the site. You can sign off."}
            : {ok: false, text: `You're ${formatAway(siteMeters)} from the site. Sign off unlocks within ${SITE_RADIUS_M} m.`};

  const takeSelfie = async (kind: CheckpointKind, opts?: {skipSite?: boolean}) => {
    if (busy) return;
    const photo = await capture('camera', true);
    if (!photo) return;
    // the selfie's own GPS fix is what gets verified, so it has to be at the site too
    if (kind === 'signOff' && !opts?.skipSite && photo.location) {
      const m = metersBetween(photo.location, a.location.coordinate);
      if (m > SITE_RADIUS_M) {
        Alert.alert(
          'Not at the site',
          `This selfie was taken ${formatAway(m)} from ${a.location.line1}. Sign off within ${SITE_RADIUS_M} m of the site.`,
        );
        return;
      }
    }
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

  // Field coordinator: team attendance
  const team = a.procedure === 'coordinator' ? a.team : undefined;
  const days: AssignmentDay[] = a.days?.length ? a.days : [{key: todayKey, label: shortDate(new Date())}];
  const dayIdx = days.findIndex(d => d.key === todayKey);
  const multiDay = days.length > 1 && dayIdx >= 0;
  const dayTag = multiDay ? `Day ${dayIdx + 1} of ${days.length} · ` : '';
  // a multi-day work's day is over, but not the work
  const dayDone = multiDay && signOff.status === 'verified' && !isLastDay(a, todayKey);
  const nextDay = dayDone ? days[dayIdx + 1] : undefined;
  const log = useMemo(() => mergeLog(team?.attendance ?? {}, overlay), [team?.attendance, overlay]);
  const arrivals = useMemo<ArrivalLog>(() => {
    const out: ArrivalLog = {...(team?.arrivals ?? {})};
    Object.entries(devArrivals).forEach(([day, m]) => (out[day] = {...out[day], ...m}));
    return out;
  }, [team?.arrivals, devArrivals]);
  // arrived (sign-in selfie on site) but not scanned yet: the coordinator's priority, oldest first
  const waitingArrivals: WaitingArrival[] = team
    ? team.members
        .filter(m => arrivals[todayKey]?.[m.nuId] && !log[todayKey]?.[m.nuId])
        .map(m => ({member: m, ...arrivals[todayKey][m.nuId]}))
        .sort((x, y) => x.at.localeCompare(y.at))
    : [];
  const devArrive = () => {
    const next = team?.members.find(m => !log[todayKey]?.[m.nuId] && !arrivals[todayKey]?.[m.nuId]);
    if (!next) return;
    setDevArrivals(o => ({...o, [todayKey]: {...o[todayKey], [next.nuId]: {at: new Date().toISOString()}}}));
    showToast(`${next.name} took their sign-in selfie`);
  };
  const presentToday = team ? team.members.filter(m => log[todayKey]?.[m.nuId]).length : 0;
  const [scanning, setScanning] = useState(false);
  // Coordinators see the team (attendance, arrivals, scanner) only after Narvent HR verifies their sign-in selfie.
  const scanUnlocked = signIn.status === 'verified';
  const devVerdict = (kind: CheckpointKind, v: SelfieVerdict) => {
    // drop this device's "sent" copy so the verdict shows
    setSent(s => ({...s, [kind]: undefined}));
    onDevSelfieVerdict?.(kind, v, a);
  };
  const scanClosed = signOff.status === 'pending' || signOff.status === 'verified';

  const markPresent = (member: TeamMember): AttendanceMark => {
    const mark: AttendanceMark = {at: new Date().toISOString(), method: 'qr'};
    setOverlay(o => ({...o, [todayKey]: {...o[todayKey], [member.nuId]: mark}}));
    onMarkAttendance?.(todayKey, member, mark, a).catch(() => {
      setOverlay(o => withoutOverlay(o, todayKey, member.nuId));
      Alert.alert(`Couldn't mark ${member.name}`, 'Check your connection and scan their QR again.');
    });
    return mark;
  };

  const handleScan = (data: string): ScanOutcome => {
    const nuId = parseWorkerQr(data);
    if (!nuId || !team) return {kind: 'invalid'};
    const member = team.members.find(m => m.nuId === nuId);
    if (!member) return {kind: 'unknown', nuId};
    const existing = log[todayKey]?.[nuId];
    if (existing) return {kind: 'already', member, at: existing.at};
    return {kind: 'marked', member, at: markPresent(member).at};
  };

  const undoMark = (member: TeamMember) => {
    const prev = overlay[todayKey]?.[member.nuId];
    setOverlay(o => ({...o, [todayKey]: {...o[todayKey], [member.nuId]: null}}));
    onUndoAttendance?.(todayKey, member, a).catch(() => {
      setOverlay(o => (prev === undefined ? withoutOverlay(o, todayKey, member.nuId) : {...o, [todayKey]: {...o[todayKey], [member.nuId]: prev}}));
      Alert.alert(`Couldn't undo ${member.name}`, 'Check your connection and try again.');
    });
  };

  const devScan = () => {
    const next = team?.members.find(m => !log[todayKey]?.[m.nuId]);
    if (next) {
      markPresent(next);
      showToast(`${next.name} marked present`);
    }
  };

  // Audit works: one store at a time; location optional, recorded at once, reviewed by HR in batches.
  const audit = a.procedure === 'audit' ? a.audit : undefined;
  const auditSum = audit ? auditSummary(audit) : null;
  const [auditBusy, setAuditBusy] = useState<string | null>(null);
  const saveVisit = async (store: AuditStore, visit: AuditVisit, done: string) => {
    setAuditBusy(store.id);
    try {
      await onAuditVisit?.(store.id, visit, a);
      showToast(done);
    } catch {
      Alert.alert("Couldn't save", 'Check your connection and try again.');
    } finally {
      setAuditBusy(null);
    }
  };
  const visitOf = (store: AuditStore): AuditVisit => audit?.visits[store.id] ?? {proofs: []};
  const auditSignIn = async (store: AuditStore) => {
    if (auditBusy) return;
    const photo = await capture('camera', true, false);
    if (!photo) return;
    await saveVisit(store, {...visitOf(store), signIn: {at: photo.takenAt, photoUri: photo.uri, location: photo.location}}, `Signed in at ${store.name}`);
  };
  const auditProof = async (store: AuditStore, source: 'camera' | 'library') => {
    if (auditBusy) return;
    const photo = await capture(source, false, false);
    if (!photo) return;
    const v = visitOf(store);
    await saveVisit(store, {...v, proofs: [...v.proofs, {uri: photo.uri, at: photo.takenAt, location: photo.location ?? photo.photoLocation}]}, 'Proof added');
  };
  const auditSignOff = async (store: AuditStore) => {
    if (auditBusy) return;
    const photo = await capture('camera', true, false);
    if (!photo) return;
    await saveVisit(store, {...visitOf(store), signOff: {at: photo.takenAt, photoUri: photo.uri, location: photo.location}}, `${store.name} done`);
  };
  // dev builds: record a whole visit (or finish the current one) without the camera
  const devQuickVisit = () => {
    const store = auditSum?.current ?? auditSum?.next;
    if (!store) return;
    const now = new Date().toISOString();
    const v = visitOf(store);
    saveVisit(
      store,
      {
        signIn: v.signIn ?? {at: now, location: null},
        proofs: v.proofs.length ? v.proofs : [],
        signOff: {at: now, location: null},
      },
      `${store.name} done (simulated)`,
    );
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
            {onBack && (
              <Pressable
                onPress={onBack}
                onPressIn={() => setBackPressed(true)}
                onPressOut={() => setBackPressed(false)}
                hitSlop={8}
                style={[styles.back, backPressed && styles.pressed]}
                accessibilityRole="button"
                accessibilityLabel="Back to ongoing works">
                <BackArrow />
              </Pressable>
            )}
            <View style={styles.flex}>
              <Text style={styles.h1} accessibilityRole="header">
                {team ? 'Coordinator portal' : 'Ongoing assignment'}
              </Text>
              <Text style={styles.date}>
                {dayTag}
                {team ? `Field coordinator · ${a.dateLabel}` : a.dateLabel}
              </Text>
            </View>
            <LiveBadge />
          </View>

          <View style={styles.stack}>
            {team && signIn.status === 'pending' && (
              <SignInReviewCard
                photoUri={signIn.photoUri}
                verifier={a.poc.name.split(/\s+/)[0]}
                teamName={team.name}
                onCall={call}
                onDevVerdict={onDevSelfieVerdict && (v => devVerdict('signIn', v))}
              />
            )}
            {team && scanUnlocked && (
              <ArrivalsCard waiting={waitingArrivals} onScan={!scanClosed ? () => setScanning(true) : null} />
            )}
            {nextDay && (
              <DayDoneCard
                dayNo={dayIdx + 1}
                total={days.length}
                next={nextDay}
                reportingTime={a.reportingTime}
                selfieAtStart={!!a.signInAtStart}
                onDevNextDay={onDevNextDay}
              />
            )}
            <View style={styles.tight}>
              <AssignmentHero
                assignment={a}
                signIn={auditSum ? (auditSum.done.length || auditSum.current ? {status: 'verified'} : {status: 'todo'}) : signIn}
                signOff={auditSum ? (auditSum.done.length === auditSum.total ? {status: 'verified'} : {status: 'todo'}) : signOff}
              />
              <QuickStats
                items={auditSum ? [
                  {icon: PATHS.check, value: `${auditSum.done.length}/${auditSum.total}`, label: 'Stores done', tone: 'green'},
                  {icon: PATHS.shield, value: auditSum.nextReviewIn == null ? 'All sent' : `${auditSum.nextReviewIn} to go`, label: 'Next HR review', tone: 'blue'},
                  {icon: PATHS.wallet, value: formatINR(a.pay * auditSum.done.length), label: 'Earned so far', tone: 'orange'},
                ] : [
                  {icon: PATHS.clock, value: a.reportingTime, label: 'Reporting time', tone: 'blue'},
                  {icon: PATHS.flag, value: a.expectedFinish, label: 'Expected finish', tone: 'orange'},
                  team
                    ? {icon: PATHS.team, value: scanUnlocked ? `${presentToday}/${team.members.length}` : '—', label: 'Present today', tone: 'green'}
                    : {icon: PATHS.timer, value: a.duration, label: 'Duration'},
                ]}
              />
            </View>

            {audit && (
              <AuditWork
                run={audit}
                busyStore={auditBusy}
                onSignIn={auditSignIn}
                onProof={auditProof}
                onSignOff={auditSignOff}
                onDevQuickVisit={__DEV__ ? devQuickVisit : undefined}
                onDevReview={onDevAuditReview && ((batch, status) => onDevAuditReview(batch, status, a))}
              />
            )}

            {!team && a.attendance && (
              <MyAttendance days={days} marks={a.attendance} todayKey={todayKey} onShowQr={me ? () => setQrOpen(true) : undefined} />
            )}

            {team && scanUnlocked && (
              <TeamAttendance
                teamName={team.name}
                members={team.members}
                days={days}
                log={log}
                todayKey={todayKey}
                unlocked={scanUnlocked}
                closed={scanClosed}
                signInBusy={busy === 'signIn'}
                onSignIn={() => takeSelfie('signIn')}
                onScan={() => setScanning(true)}
                onDevScan={__DEV__ ? devScan : undefined}
                arrivals={arrivals}
                onDevArrive={__DEV__ ? devArrive : undefined}
              />
            )}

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

            {!audit && (
            <JobChecklist
              pocFirstName={a.poc.name.split(/\s+/)[0]}
              signIn={signIn}
              signOff={signOff}
              steps={steps}
              instructions={a.instructions}
              signInAtStart={a.signInAtStart}
              signOffSite={signOffSite}
              onDevSignOffAnywhere={__DEV__ ? () => takeSelfie('signOff', {skipSite: true}) : undefined}
              onDevVerdict={onDevSelfieVerdict && devVerdict}
              busy={busy}
              onCall={call}
              onSelfie={takeSelfie}
              onStepPhoto={addStepPhoto}
            />
            )}

            <View style={styles.tight}>
              <BeforeYouGo bring={a.bring} rules={a.rules} />
              {onReportProblem && <ProblemRow onPress={() => onReportProblem(a)} />}
            </View>

          </View>
        </ScrollView>

        <Toast message={toast} offset={14} />
        {me && <MyQrModal open={qrOpen} onClose={() => setQrOpen(false)} nuId={me.nuId} name={me.name} />}
        {team && (
          <QrScanner
            open={scanning}
            onClose={() => setScanning(false)}
            title={`Today, ${shortDate(new Date())}`}
            progress={`${presentToday} of ${team.members.length} present`}
            onScan={handleScan}
            onUndo={undoMark}
          />
        )}
      </View>
    </VariantContext.Provider>
  );
}

/** A multi-day work's day is signed off: when to come back, and how the next day starts. */
function DayDoneCard({
  dayNo,
  total,
  next,
  reportingTime,
  selfieAtStart,
  onDevNextDay,
}: {
  dayNo: number;
  total: number;
  next: AssignmentDay;
  reportingTime: string;
  selfieAtStart: boolean;
  onDevNextDay?: () => void;
}) {
  const [devPressed, setDevPressed] = useState(false);
  return (
    <View style={styles.dayDone} accessible={!onDevNextDay} accessibilityRole="summary">
      <View style={styles.dayDoneRow}>
        <View style={styles.dayDoneIcon}>
          <Icon d={PATHS.check} size={18} color={C.paidText} strokeWidth={2.6} />
        </View>
        <View style={styles.flex}>
          <Text style={styles.dayDoneTitle}>
            Day {dayNo} of {total} done
          </Text>
          <Text style={styles.dayDoneText}>
            Next: {next.label}, report by {reportingTime}.{' '}
            {selfieAtStart ? 'Tap Selfie & continue when you arrive to sign in again.' : 'Sign in with a selfie again when you arrive.'}{' '}
            {dayNo + 1 === total ? "Signing off that day completes the work." : ''}
          </Text>
        </View>
      </View>
      {onDevNextDay && (
        <Pressable
          onPress={onDevNextDay}
          onPressIn={() => setDevPressed(true)}
          onPressOut={() => setDevPressed(false)}
          hitSlop={8}
          accessibilityRole="button"
          style={devPressed && styles.pressed}>
          <Text style={styles.devText}>Dev only: start {next.label} now</Text>
        </Pressable>
      )}
    </View>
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
  back: {width: 44, height: 44, marginLeft: -10, marginTop: -6, alignItems: 'center', justifyContent: 'center'},
  h1: {...font('700', 26, C.ink, 32), letterSpacing: -0.3},
  date: {...font('400', 13, C.sub), marginTop: 4},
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
  dayDone: {marginHorizontal: 20, padding: 14, borderRadius: 18, backgroundColor: C.paidBg, rowGap: 10},
  dayDoneRow: {flexDirection: 'row', alignItems: 'flex-start', columnGap: 12},
  dayDoneIcon: {width: 34, height: 34, borderRadius: 17, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center'},
  dayDoneTitle: font('700', 15, C.paidText, 20),
  dayDoneText: {...font('400', 13, C.paidText, 18), marginTop: 2},
  devText: {...font('500', 11.5, C.paidText), textDecorationLine: 'underline'},
});
