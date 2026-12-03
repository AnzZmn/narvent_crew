/**
 * Ongoing tab before any work has started: the worker's booked works with their basic
 * details. A booking waits for HR approval first (blue, no Start work); HR's approval
 * also sends a WhatsApp confirmation. Approved works get a Start work button that
 * unlocks within START_RADIUS_M of the site. Declined ones can be dismissed.
 * Starting one opens the live assignment (OngoingAssignment): how to do it, sign-in and sign-off.
 */
import { useState } from "react";
import {
  Alert,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useIsFocused } from "expo-router";
import Background from "../worker-home/components/Background";
import Surface from "../worker-home/components/Surface";
import InfoChip from "../discover/components/InfoChip";
import SoftButton from "../discover/components/SoftButton";
import PrimaryButton from "../ui/PrimaryButton";
import { Icon, PATHS } from "../ui/icons";
import { C, font, Variant, VariantContext } from "../ui/theme";
import { TRADE_ICON } from "../discover/tradeIcons";
import { formatINR } from "../discover/utils/format";
import { distanceKm, formatKm } from "../discover/utils/geo";
import { openDirections } from "../discover/utils/directions";
import { openHRChat } from "../discover/utils/whatsapp";
import { useWatchedLocation } from "./hooks/useWatchedLocation";
import { shortDate } from "./utils/fromJob";
import { needsSelfieToEnter } from "./utils/signInSelfie";
import { SITE_RADIUS_M } from "./utils/site";
import type { BookedWork, CompletedBookedWork } from "./BookedWorksContext";
import { earnedFor } from "./utils/completed";
import type { GeoPoint, LiveAssignment } from "./types";

/** Start work unlocks within this distance of the job's pin. */
/** Start work unlocks within this distance of the site (the sign-off selfie uses it too). */
export const START_RADIUS_M = SITE_RADIUS_M;

export type BookedWorksProps = {
  works: BookedWork[];
  /** e.g. "Today, Wed 2 Dec" */
  dateLabel?: string;
  /**
   * Tell the backend the work started (with the position). Reject to show an error. QR-attendance
   * works take the sign-in selfie first (the button reads "Selfie & start").
   */
  onStart: (work: BookedWork, at: GeoPoint | null) => void | Promise<void>;
  /** The work already started; shown first with "Continue work". Others can't start meanwhile. */
  inProgress?: LiveAssignment | null;
  /** May take the sign-in selfie first (see needsSelfieToEnter); the button spins meanwhile. */
  onContinue?: () => void | Promise<void>;
  /** Works signed off on this device, newest first; listed under "Completed" */
  completed?: CompletedBookedWork[];
  /** Remove a declined booking from the list */
  onDismiss?: (work: BookedWork) => void;
  /** Dev builds without a backend: pretend HR approved / declined the booking */
  onDevDecision?: (work: BookedWork, status: "approved" | "rejected") => void;
  variant?: Variant;
};

const TAB_H = 58;

export default function BookedWorks({
  works,
  dateLabel,
  onStart,
  inProgress,
  completed = [],
  onContinue,
  onDismiss,
  onDevDecision,
  variant,
}: BookedWorksProps) {
  const insets = useSafeAreaInsets();
  const look: Variant = variant ?? (Platform.OS === "ios" ? "glass" : "flat");
  const tabBottom = Math.max(insets.bottom, 10) + 14;
  // watch the position only while this tab is on screen and a work can be started
  const focused = useIsFocused();
  const anyApproved = works.some((w) => w.booking.status === "approved");
  const here = useWatchedLocation(focused && (anyApproved || !!inProgress));
  const waiting = works.filter((w) => w.booking.status === "pending").length;
  const [starting, setStarting] = useState<string | null>(null);
  const [continuing, setContinuing] = useState(false);
  const cont = async () => {
    if (!onContinue || continuing) return;
    setContinuing(true);
    try {
      await onContinue();
    } finally {
      setContinuing(false);
    }
  };

  const start = async (w: BookedWork) => {
    if (starting) return;
    setStarting(w.id);
    try {
      await onStart(w, here.location);
    } catch {
      Alert.alert(
        "Couldn't start the work",
        "Check your connection and try again.",
      );
    } finally {
      setStarting(null);
    }
  };

  return (
    <VariantContext.Provider value={look}>
      <View style={styles.root}>
        <StatusBar
          barStyle="dark-content"
          backgroundColor="transparent"
          translucent
        />
        <Background />
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingTop: insets.top + 14,
            paddingBottom: tabBottom + TAB_H + 26,
          }}
        >
          <View style={styles.header}>
            <Text style={styles.h1} accessibilityRole="header">
              Ongoing works
            </Text>
            <Text style={styles.date}>
              {dateLabel ? `${dateLabel} · ` : ""}
              {inProgress ? "1 in progress · " : ""}
              {works.length} booked
              {waiting > 0 ? ` · ${waiting} waiting for HR` : ""}
              {completed.length > 0 ? ` · ${completed.length} completed` : ""}
            </Text>
          </View>

          <View style={styles.list}>
            {inProgress && (
              <InProgressCard
                assignment={inProgress}
                here={here}
                onContinue={onContinue && cont}
                loading={continuing}
              />
            )}
            {works.map((w) =>
              w.booking.status === "approved" ? (
                <WorkCard
                  key={w.id}
                  work={w}
                  here={here}
                  starting={starting === w.id}
                  blocked={!!inProgress}
                  onStart={() => start(w)}
                />
              ) : (
                <DecisionCard
                  key={w.id}
                  work={w}
                  onDismiss={onDismiss && (() => onDismiss(w))}
                  onDevDecision={
                    onDevDecision && ((st) => onDevDecision(w, st))
                  }
                />
              ),
            )}
          </View>

          {completed.length > 0 && (
            <View style={styles.doneSection}>
              <Text style={styles.h2} accessibilityRole="header">
                Completed
              </Text>
              <View style={styles.list}>
                {completed.map((c) => (
                  <CompletedCard key={c.id + c.completedAt.getTime()} work={c} />
                ))}
              </View>
            </View>
          )}
        </ScrollView>
      </View>
    </VariantContext.Provider>
  );
}

/** The started work: basic details and a way back into it. */
function InProgressCard({
  assignment: a,
  here,
  onContinue,
  loading,
}: {
  assignment: LiveAssignment;
  here: ReturnType<typeof useWatchedLocation>;
  onContinue?: () => void;
  loading?: boolean;
}) {
  const selfie = needsSelfieToEnter(a);
  const [devPressed, setDevPressed] = useState(false);
  const site =
    a.procedure === "audit" ? AUDIT_SITE : siteStatus(here, a.location.coordinate, "continue the work");
  return (
    <Surface radius={22} style={styles.card}>
      <View style={styles.top}>
        <View style={styles.tile}>
          <Icon
            d={TRADE_ICON[a.trade]}
            size={20}
            color={C.violet}
            strokeWidth={1.8}
          />
        </View>
        <View style={styles.mid}>
          <Text style={styles.title} numberOfLines={2}>
            {a.title}
          </Text>
          <Text style={styles.place} numberOfLines={1}>
            {a.summary}
          </Text>
        </View>
        <View style={styles.payBox}>
          <Text style={styles.pay}>{formatINR(a.pay)}</Text>
          <Text style={styles.unit}>{a.payUnit}</Text>
        </View>
      </View>
      <View style={styles.chips}>
        <InfoChip label="In progress" tone="danger" />
        {a.days && a.days.length > 1 && a.currentDay && (
          <InfoChip
            label={`Day ${a.days.findIndex((d) => d.key === a.currentDay) + 1} of ${a.days.length}`}
            icon={PATHS.calendar}
          />
        )}
        <InfoChip label={a.dateLabel} icon={PATHS.clock} />
      </View>
      {onContinue && (
        <>
          <SiteStatusLine here={here} status={site.status} near={site.near} />
          <View style={styles.actions}>
            <SoftButton
              label="Directions"
              icon={PATHS.map}
              height={46}
              onPress={() => openDirections(a.location.coordinate, a.title)}
              style={styles.flex}
            />
            <PrimaryButton
              label={selfie ? "Selfie & continue" : "Continue work"}
              icon={
                selfie ? (
                  <Icon d={PATHS.camera} size={16} color={C.white} strokeWidth={1.8} />
                ) : undefined
              }
              height={46}
              fontSize={13.5}
              disabled={!site.near}
              loading={loading}
              onPress={onContinue}
              style={styles.flex}
            />
          </View>
          {__DEV__ && !site.near && (
            <Pressable
              onPress={onContinue}
              onPressIn={() => setDevPressed(true)}
              onPressOut={() => setDevPressed(false)}
              hitSlop={8}
              style={[styles.link, devPressed && styles.pressed]}
              accessibilityRole="button"
            >
              <Text style={styles.devText}>
                Dev only: continue without the location check
              </Text>
            </Pressable>
          )}
        </>
      )}
    </Surface>
  );
}

/** A signed-off work: what was earned, when it finished and when the money is due. */
function CompletedCard({ work: c }: { work: CompletedBookedWork }) {
  const job = c.job;
  const place = job.area + (job.city ? ", " + job.city : "");
  const earned = earnedFor(job);
  return (
    <Surface radius={22} style={styles.card}>
      <View style={styles.top}>
        <View style={[styles.tile, styles.doneTile]}>
          <Icon d={PATHS.check} size={20} color={C.paidText} strokeWidth={2.4} />
        </View>
        <View style={styles.mid}>
          <Text style={styles.title} numberOfLines={2}>
            {job.title}
          </Text>
          <Text style={styles.place} numberOfLines={1}>
            {place}
          </Text>
        </View>
        <View style={styles.payBox}>
          <Text style={[styles.pay, styles.donePay]}>{earned.amount}</Text>
          <Text style={styles.unit}>{earned.note}</Text>
        </View>
      </View>
      <View style={styles.chips}>
        <InfoChip
          label={`Completed · ${shortDate(c.completedAt)}`}
          tone="booked"
          icon={PATHS.check}
        />
        {c.signOff.at && (
          <InfoChip label={`Signed off ${c.signOff.at}`} icon={PATHS.clock} />
        )}
      </View>
      {job.payoutDate && (
        <View style={styles.payout}>
          <Icon d={PATHS.wallet} size={15} color={C.paidText} strokeWidth={1.8} />
          <Text style={styles.payoutText}>
            Payment {job.payoutDate.charAt(0).toLowerCase() + job.payoutDate.slice(1)}
            {job.payoutMethod ? ` · ${job.payoutMethod}` : ""}
          </Text>
        </View>
      )}
    </Surface>
  );
}

/** Title, place, pay and the slot / duration / booking chips, shared by every booked-work card. */
function JobHead({ work: w }: { work: BookedWork }) {
  const job = w.job;
  const place = job.area + (job.city ? ", " + job.city : "");
  const st = w.booking.status;
  return (
    <>
      <View style={styles.top}>
        <View style={styles.tile}>
          <Icon
            d={TRADE_ICON[job.trade]}
            size={20}
            color={C.violet}
            strokeWidth={1.8}
          />
        </View>
        <View style={styles.mid}>
          <Text style={styles.title} numberOfLines={2}>
            {job.title}
          </Text>
          <Text style={styles.place} numberOfLines={1}>
            {place}
          </Text>
        </View>
        <View style={styles.payBox}>
          <Text style={styles.pay}>{formatINR(job.pay)}</Text>
          <Text style={styles.unit}>{job.payUnit}</Text>
        </View>
      </View>

      <View style={styles.chips}>
        <InfoChip label={w.booking.label || job.when} icon={PATHS.clock} />
        <InfoChip label={job.duration} icon={PATHS.timer} />
        {job.procedure === "coordinator" && (
          <InfoChip label="Field coordinator" icon={PATHS.team} tone="violet" />
        )}
        {job.procedure === "audit" && job.audit && (
          <InfoChip
            label={`Store audit · ${job.audit.stores.length} stores`}
            icon={PATHS.box}
            tone="violet"
          />
        )}
        {st === "approved" ? (
          <InfoChip label="Confirmed by HR" tone="booked" icon={PATHS.check} />
        ) : st === "pending" ? (
          <InfoChip
            label="Waiting for HR approval"
            tone="awaiting"
            icon={PATHS.clock}
          />
        ) : (
          <InfoChip label="Not approved" tone="danger" icon={PATHS.close} />
        )}
        <InfoChip label={`Booked ${shortDate(w.bookedAt)}`} />
      </View>
    </>
  );
}

/** Booking waiting for HR (blue, no Start work) or declined by HR (red, dismissable). */
function DecisionCard({
  work: w,
  onDismiss,
  onDevDecision,
}: {
  work: BookedWork;
  onDismiss?: () => void;
  onDevDecision?: (status: "approved" | "rejected") => void;
}) {
  const [approvePressed, setApprovePressed] = useState(false);
  const [declinePressed, setDeclinePressed] = useState(false);
  const job = w.job;
  const pending = w.booking.status === "pending";
  const chat = job.hr
    ? () =>
        openHRChat(job).catch(() =>
          Alert.alert("Couldn't open WhatsApp", "Is WhatsApp installed?"),
        )
    : undefined;

  return (
    <Surface radius={22} style={styles.card}>
      <JobHead work={w} />

      <View
        style={[
          styles.status,
          pending ? styles.statusAwaiting : styles.statusWarn,
        ]}
        accessibilityLiveRegion="polite"
      >
        <Icon
          d={pending ? PATHS.clock : PATHS.alert}
          size={15}
          color={pending ? C.awaitingSub : C.dangerText}
          strokeWidth={2}
        />
        <Text
          style={[
            styles.statusText,
            pending ? styles.statusTextAwaiting : styles.statusTextWarn,
          ]}
        >
          {pending
            ? "Waiting for HR to approve your booking. You'll get a WhatsApp message when it's confirmed, then Start work appears here."
            : "HR couldn't confirm this booking. Chat with HR to find out why, or book another job in Discover."}
        </Text>
      </View>

      <View style={styles.actions}>
        {pending ? (
          <SoftButton
            label="Directions"
            icon={PATHS.map}
            height={46}
            onPress={() => openDirections(job.coordinate, job.title)}
            tone="awaiting"
            style={styles.flex}
          />
        ) : (
          onDismiss && (
            <SoftButton
              label="Dismiss"
              icon={PATHS.close}
              height={46}
              onPress={onDismiss}
              style={styles.flex}
            />
          )
        )}
        {chat && (
          <PrimaryButton
            tone={pending ? "awaiting" : "violet"}
            label="Chat with HR"
            icon={
              <Icon
                d={PATHS.chat}
                size={16}
                color={C.white}
                strokeWidth={1.9}
              />
            }
            height={46}
            fontSize={13.5}
            onPress={chat}
            style={styles.flex}
          />
        )}
      </View>

      {__DEV__ && pending && onDevDecision && (
        <View style={styles.devRow}>
          <Pressable
            onPress={() => onDevDecision("approved")}
            onPressIn={() => setApprovePressed(true)}
            onPressOut={() => setApprovePressed(false)}
            hitSlop={8}
            style={[styles.link, approvePressed && styles.pressed]}
            accessibilityRole="button"
          >
            <Text style={styles.devText}>Dev only: simulate HR approval</Text>
          </Pressable>
          <Pressable
            onPress={() => onDevDecision("rejected")}
            onPressIn={() => setDeclinePressed(true)}
            onPressOut={() => setDeclinePressed(false)}
            hitSlop={8}
            style={[styles.link, declinePressed && styles.pressed]}
            accessibilityRole="button"
          >
            <Text style={styles.devText}>decline</Text>
          </Pressable>
        </View>
      )}
    </Surface>
  );
}

type SiteStatus = { text: string; tone: "ok" | "warn" | "muted" };

/** Audit works move from store to store, so starting and continuing have no site check. */
const AUDIT_SITE: { near: boolean; status: SiteStatus } = {
  near: true,
  status: {
    text: "Store audit: no location check. Sign in at each store as you visit it.",
    tone: "ok",
  },
};

/** Is the worker within START_RADIUS_M of `coordinate`, and the line saying so. */
function siteStatus(
  here: ReturnType<typeof useWatchedLocation>,
  coordinate: LiveAssignment["location"]["coordinate"],
  /** "start the work" / "continue the work" */
  action: string,
): { near: boolean; status: SiteStatus } {
  const meters = here.location
    ? distanceKm(here.location, coordinate) * 1000
    : null;
  const near = meters != null && meters <= START_RADIUS_M;
  const away =
    meters == null
      ? ""
      : meters < 1000
        ? `${Math.round(meters)} m`
        : formatKm(meters / 1000);
  const verb = action.charAt(0).toUpperCase() + action.slice(1).replace(" the work", " work");
  const status: SiteStatus =
    here.status === "denied"
      ? {
          text: "Allow location access so we can check you're at the site.",
          tone: "warn",
        }
      : here.status === "error"
        ? {
            text: "Couldn't get your location. Step outside or try again in a moment.",
            tone: "warn",
          }
        : meters == null
          ? { text: "Checking your location…", tone: "muted" }
          : near
            ? { text: `You're at the site. You can ${action}.`, tone: "ok" }
            : {
                text: `You're ${away} from the site. ${verb} unlocks within ${START_RADIUS_M} m.`,
                tone: "muted",
              };
  return { near, status };
}

/** Coloured "where you are vs the site" line, with Open settings when location is off. */
function SiteStatusLine({
  here,
  status,
  near,
}: {
  here: ReturnType<typeof useWatchedLocation>;
  status: SiteStatus;
  near: boolean;
}) {
  const [settingsPressed, setSettingsPressed] = useState(false);
  return (
    <>
      <View
        style={[
          styles.status,
          status.tone === "ok"
            ? styles.statusOk
            : status.tone === "warn"
              ? styles.statusWarn
              : styles.statusMuted,
        ]}
        accessibilityLiveRegion="polite"
      >
        <Icon
          d={near ? PATHS.check : PATHS.pin}
          size={15}
          color={
            status.tone === "ok"
              ? C.paidText
              : status.tone === "warn"
                ? C.dangerText
                : C.tagText
          }
          strokeWidth={2}
        />
        <Text
          style={[
            styles.statusText,
            status.tone === "ok"
              ? styles.statusTextOk
              : status.tone === "warn"
                ? styles.statusTextWarn
                : styles.statusTextMuted,
          ]}
        >
          {status.text}
        </Text>
      </View>
      {here.status === "denied" && (
        <Pressable
          onPress={() => Linking.openSettings()}
          onPressIn={() => setSettingsPressed(true)}
          onPressOut={() => setSettingsPressed(false)}
          hitSlop={8}
          style={[styles.link, settingsPressed && styles.pressed]}
          accessibilityRole="button"
        >
          <Text style={styles.linkText}>Open settings</Text>
        </Pressable>
      )}
    </>
  );
}

function WorkCard({
  work: w,
  here,
  starting,
  blocked,
  onStart,
}: {
  work: BookedWork;
  here: ReturnType<typeof useWatchedLocation>;
  starting: boolean;
  /** another work is in progress */
  blocked: boolean;
  onStart: () => void;
}) {
  const [devPressed, setDevPressed] = useState(false);
  const job = w.job;
  // QR-attendance works: the sign-in selfie is taken on Start work
  const selfie = job.procedure === "coordinator" || !!job.qrAttendance;
  const site =
    job.procedure === "audit" ? AUDIT_SITE : siteStatus(here, job.coordinate, "start the work");
  const near = site.near;
  const status = blocked
    ? {
        text: "Finish the work in progress before starting this one.",
        tone: "muted" as const,
      }
    : site.status;

  return (
    <Surface radius={22} style={styles.card}>
      <JobHead work={w} />

      <SiteStatusLine here={here} status={status} near={near} />

      <View style={styles.actions}>
        <SoftButton
          label="Directions"
          icon={PATHS.map}
          height={46}
          onPress={() => openDirections(job.coordinate, job.title)}
          tone="booked"
          style={styles.flex}
        />
        <PrimaryButton
          tone="booked"
          label={selfie ? "Selfie & start" : "Start work"}
          icon={
            selfie ? (
              <Icon d={PATHS.camera} size={16} color={C.white} strokeWidth={1.8} />
            ) : undefined
          }
          height={46}
          fontSize={13.5}
          disabled={!near || blocked}
          loading={starting}
          onPress={onStart}
          style={styles.flex}
        />
      </View>

      {__DEV__ && !near && !blocked && (
        <Pressable
          onPress={onStart}
          onPressIn={() => setDevPressed(true)}
          onPressOut={() => setDevPressed(false)}
          hitSlop={8}
          style={[styles.link, devPressed && styles.pressed]}
          accessibilityRole="button"
        >
          <Text style={styles.devText}>
            Dev only: start without the location check
          </Text>
        </Pressable>
      )}
    </Surface>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: "hidden" },
  flex: { flex: 1 },
  pressed: { opacity: 0.6 },
  header: { paddingHorizontal: 20, marginBottom: 18 },
  h1: { ...font("700", 26, C.ink, 32), letterSpacing: -0.3 },
  date: { ...font("400", 13, C.sub), marginTop: 4 },
  list: { rowGap: 14, marginHorizontal: 20 },
  doneSection: { marginTop: 28, rowGap: 12 },
  h2: {
    ...font("700", 18, C.ink, 22),
    letterSpacing: -0.2,
    marginHorizontal: 20,
  },
  doneTile: { backgroundColor: C.paidBg },
  donePay: { color: C.paidText },
  payout: {
    flexDirection: "row",
    alignItems: "center",
    columnGap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: C.paidBg,
  },
  payoutText: { ...font("500", 12.5, C.paidText, 17), flex: 1 },
  card: { padding: 16, rowGap: 12 },
  top: { flexDirection: "row", alignItems: "flex-start", columnGap: 12 },
  tile: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: C.chipBg,
    alignItems: "center",
    justifyContent: "center",
  },
  mid: { flex: 1, minWidth: 0 },
  title: font("700", 15.5, C.ink, 20),
  place: { ...font("400", 12.5, C.sub), marginTop: 3 },
  payBox: { alignItems: "flex-end" },
  pay: font("700", 16, C.violet),
  unit: { ...font("400", 11, C.sub), marginTop: 2 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  status: {
    flexDirection: "row",
    alignItems: "flex-start",
    columnGap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  statusOk: { backgroundColor: C.paidBg },
  statusWarn: { backgroundColor: C.dangerBg },
  statusAwaiting: { backgroundColor: C.awaitingTile },
  statusTextAwaiting: { color: C.awaitingSub },
  devRow: { flexDirection: "row", columnGap: 16 },
  statusMuted: { backgroundColor: C.flatSoft },
  statusText: { ...font("500", 12.5, C.body, 17), flex: 1 },
  statusTextOk: { color: C.paidText },
  statusTextWarn: { color: C.dangerText },
  statusTextMuted: { color: C.body },
  link: { alignSelf: "flex-start", minHeight: 24, justifyContent: "center" },
  linkText: font("600", 12.5, C.violet),
  actions: { flexDirection: "row", columnGap: 8 },
  devText: { ...font("500", 11.5, C.sub), textDecorationLine: "underline" },
});
