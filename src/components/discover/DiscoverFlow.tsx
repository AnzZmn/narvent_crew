import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Keyboard, StyleSheet, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import JobMap, { JobMapHandle } from "./components/JobMap";
import { TRADE_FILTERS, TradeFilter } from "./components/TradeChips";
import LocateButton from "./components/LocateButton";
import JobCarousel, { JobCarouselHandle } from "./components/JobCarousel";
import JobSheet from "./components/JobSheet";
import JobDetails from "./components/JobDetails";
import BookingOtp from "./components/BookingOtp";
import BookingConfirmed from "./components/BookingConfirmed";
import SoftButton from "./components/SoftButton";
import PrimaryButton from "../ui/PrimaryButton";
import { Icon, PATHS } from "../ui/icons";
import Toast from "../ui/Toast";
import TabBar, { Tab, TAB_BAR_HEIGHT } from "../ui/tabbar/TabBar";
import { C, Variant, VariantContext } from "../ui/theme";
import { SAMPLE_JOBS, SAMPLE_USER } from "./sampleJobs";
import { distanceKm, formatKm, regionAround } from "./utils/geo";
import { openDirections } from "./utils/directions";
import { openHRChat } from "./utils/whatsapp";
import { slotCounts, slotLabel } from "./utils/format";
import { useUserLocation } from "./hooks/useUserLocation";
import type { Booking, Job, LatLng } from "./types";

export type DiscoverFlowProps = {
  /** Open jobs to show. Omit for the mockup data. */
  jobs?: Job[];
  /** True while your first fetch is running (header reads "Finding work near you…"). */
  loading?: boolean;
  /** Fixed worker location. Omit to use the device's location (expo-location). */
  userLocation?: LatLng;
  /** Used when location permission is denied, e.g. the worker's saved address. */
  fallbackLocation?: LatLng;
  /** Header line after the count, e.g. "near Ernakulam". */
  areaLabel?: string;
  /** Force a look. Default: glass on iOS, flat on Android. */
  variant?: Variant;
  /** The tabs layout draws the shared bar — pass true there. */
  hideTabBar?: boolean;
  /** Distance from screen bottom to the tab bar. Default: safe-area + 14 (matches the layout). */
  tabBarBottom?: number;
  /** Only used when this component draws its own bar (hideTabBar false). */
  onTabChange?: (tab: Tab) => void;
  /** Fires true while the job sheet is open, so the layout can hide the tab bar. */
  onOverlayChange?: (open: boolean) => void;
  /** Bookings the worker already has (jobId → booking), e.g. from your API. Shown as a chip on the job card. */
  initialBookings?: Record<string, Booking>;
  /** Override "Chat with HR". Default: opens WhatsApp to job.hr.whatsapp with a prefilled message. */
  onChatHR?: (job: Job) => void;
  /**
   * "Book slot": send a WhatsApp OTP to the worker. Reject with a readable
   * message to show it. Without this (and onVerifyBookingOtp) dev builds run a
   * demo that accepts DEMO_OTP, and release builds hide "Book slot".
   */
  onSendBookingOtp?: (
    job: Job,
  ) => Promise<{ maskedPhone?: string; resendIn?: number }>;
  /** Check the code and book. Resolve with the booking; reject with a readable message. */
  onVerifyBookingOtp?: (job: Job, code: string) => Promise<Booking>;
  /** Fires after a slot is confirmed, e.g. to add it to the Ongoing tab. */
  onBooked?: (booking: Booking, job: Job) => void;
  /** Override the Directions button. Default: Apple Maps / Google Maps deep link. */
  onDirections?: (job: Job) => void;
};

const NO_BOOKINGS: Record<string, Booking> = {};
const RESEND_AFTER_S = 30;
/** Demo builds only (no OTP handlers passed) */
export const DEMO_OTP = "123456";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const demoSend = async () => {
  await wait(600);
  return { maskedPhone: "+91 ••••• 43210", resendIn: RESEND_AFTER_S };
};
const demoVerify = async (job: Job, code: string): Promise<Booking> => {
  await wait(700);
  if (code !== DEMO_OTP) throw new Error("That code isn’t right.");
  // a new booking always starts as "waiting for HR approval"
  return { jobId: job.id, label: slotLabel(job), status: "pending" };
};

type SheetStage = "details" | "otp" | "booked";

export default function DiscoverFlow({ variant, ...props }: DiscoverFlowProps) {
  const inner = <DiscoverInner {...props} />;
  return variant ? (
    <VariantContext.Provider value={variant}>{inner}</VariantContext.Provider>
  ) : (
    inner
  );
}

function DiscoverInner({
  jobs: jobsProp,
  loading,
  userLocation,
  fallbackLocation,
  areaLabel = "near you",
  hideTabBar,
  tabBarBottom,
  onTabChange,
  onOverlayChange,
  initialBookings,
  onChatHR,
  onSendBookingOtp,
  onVerifyBookingOtp,
  onBooked,
  onDirections,
}: Omit<DiscoverFlowProps, "variant">) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const demo = jobsProp === undefined;
  const allJobs = jobsProp ?? SAMPLE_JOBS;

  // location: explicit prop → device → fallback → mockup point
  const device = useUserLocation(
    fallbackLocation ?? null,
    !userLocation && !demo,
  );
  const user = userLocation ?? (demo ? SAMPLE_USER : device.location);
  const center =
    user ?? fallbackLocation ?? allJobs[0]?.coordinate ?? SAMPLE_USER;
  const initialRegion = useMemo(
    () => regionAround(center),
    [center.latitude, center.longitude],
  ); // eslint-disable-line react-hooks/exhaustive-deps

  // jobs sorted by distance from the worker
  const sorted = useMemo(() => {
    if (!user) return allJobs;
    return [...allJobs].sort(
      (a, b) => distanceKm(user, a.coordinate) - distanceKm(user, b.coordinate),
    );
  }, [allJobs, user]);
  const distances = useMemo(() => {
    const m: Record<string, string> = {};
    sorted.forEach(
      (j) => (m[j.id] = user ? formatKm(distanceKm(user, j.coordinate)) : "—"),
    );
    return m;
  }, [sorted, user]);

  const [filter, setFilter] = useState<TradeFilter>("All");
  const visible = useMemo(
    () => sorted.filter((j) => filter === "All" || j.trade === filter),
    [sorted, filter],
  );
  const [selectedId, setSelectedId] = useState<string | undefined>();
  const selected = visible.find((j) => j.id === selectedId) ?? visible[0];

  // layout: tab bar → carousel → locate button, stacked from the bottom
  const barBottom = tabBarBottom ?? Math.max(insets.bottom, 10) + 14;
  const carouselBottom = barBottom + TAB_BAR_HEIGHT + 6;
  const [carouselH, setCarouselH] = useState(200);
  const [headerH, setHeaderH] = useState(insets.top + 120);
  const locateBottom = carouselBottom + carouselH + 4;
  const focusOffset = Math.max(0, (carouselBottom + carouselH - headerH) / 2);

  const map = useRef<JobMapHandle>(null);
  const carousel = useRef<JobCarouselHandle>(null);

  // toast
  const [toast, setToast] = useState<string | null>(null);
  const toastT = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flash = useCallback((m: string) => {
    setToast(m);
    clearTimeout(toastT.current);
    toastT.current = setTimeout(() => setToast(null), 1800);
  }, []);
  useEffect(() => () => clearTimeout(toastT.current), []);

  const select = useCallback(
    (job: Job, scrollCards: boolean) => {
      setSelectedId(job.id);
      map.current?.focus(job.coordinate, focusOffset);
      if (scrollCards) carousel.current?.scrollToIndex(visible.indexOf(job));
    },
    [visible, focusOffset],
  );

  const onFilter = (t: TradeFilter) => {
    setFilter(t);
    const first = sorted.find((j) => t === "All" || j.trade === t);
    setSelectedId(first?.id);
    carousel.current?.scrollToIndex(0, false);
    if (first) map.current?.focus(first.coordinate, focusOffset);
  };

  // job sheet
  // When the parent tracks bookings (onBooked → its store → initialBookings), its copy is
  // the source of truth: HR's approval / decline and dismissals arrive through it. A local
  // copy is kept only when nobody else does, so a stale "pending" can't mask an update.
  const [booked, setBooked] = useState<Record<string, Booking>>({});
  const bookings = useMemo(
    () =>
      onBooked
        ? (initialBookings ?? NO_BOOKINGS)
        : { ...(initialBookings ?? NO_BOOKINGS), ...booked },
    [onBooked, initialBookings, booked],
  );
  const [sheetJob, setSheetJob] = useState<Job | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [stage, setStage] = useState<SheetStage>("details");

  useEffect(() => onOverlayChange?.(sheetOpen), [sheetOpen, onOverlayChange]);

  const openJob = useCallback((job: Job) => {
    setSheetJob(job);
    setStage("details");
    setSheetOpen(true);
  }, []);

  const closeSheet = () => {
    Keyboard.dismiss();
    setSheetOpen(false);
  };

  // booking: Book slot → WhatsApp OTP → verify → booked
  const demoBooking = !onSendBookingOtp && __DEV__;
  const sendOtp = onSendBookingOtp ?? (demoBooking ? demoSend : undefined);
  const verifyOtp =
    onVerifyBookingOtp ?? (demoBooking ? demoVerify : undefined);
  const [otp, setOtp] = useState<{ maskedPhone?: string; resendAt: number }>({
    resendAt: 0,
  });
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [otpError, setOtpError] = useState<string | null>(null);

  const requestOtp = async (job: Job) => {
    if (!sendOtp || sending) return;
    setSending(true);
    try {
      const r = await sendOtp(job);
      setOtp({
        maskedPhone: r.maskedPhone,
        resendAt: Date.now() + (r.resendIn ?? RESEND_AFTER_S) * 1000,
      });
      setOtpError(null);
      setStage("otp");
    } catch (e) {
      const msg =
        e instanceof Error && e.message
          ? e.message
          : "Couldn’t send the code. Try again.";
      if (stage === "otp") setOtpError(msg);
      else flash(msg);
    } finally {
      setSending(false);
    }
  };

  const confirmOtp = async (job: Job, code: string) => {
    if (!verifyOtp || verifying) return;
    setVerifying(true);
    setOtpError(null);
    try {
      const b = await verifyOtp(job, code);
      Keyboard.dismiss();
      setBooked((prev) => ({ ...prev, [job.id]: b }));
      setStage("booked");
      onBooked?.(b, job);
    } catch (e) {
      setOtpError(
        e instanceof Error && e.message
          ? e.message
          : "That code didn’t work. Try again.",
      );
    } finally {
      setVerifying(false);
    }
  };

  const chatWithHR = (job: Job) => {
    if (onChatHR) return onChatHR(job);
    openHRChat(job).catch(() =>
      flash("Couldn’t open WhatsApp. Is it installed?"),
    );
  };

  const directions = useCallback(
    (job: Job) =>
      onDirections
        ? onDirections(job)
        : openDirections(job.coordinate, job.title),
    [onDirections],
  );

  const count = visible.length;
  const subtitle = loading
    ? "Finding work near you…"
    : count + (count === 1 ? " job " : " jobs ") + areaLabel;

  const trades = useMemo(
    () =>
      TRADE_FILTERS.map((t) => ({
        label: t,
        count:
          t === "All"
            ? sorted.length
            : sorted.filter((j) => j.trade === t).length,
      })),
    [sorted],
  );

  return (
    <View style={styles.root}>
      <JobMap
        ref={map}
        jobs={visible}
        selectedId={selected?.id}
        bookings={bookings}
        user={user}
        initialRegion={initialRegion}
        focusOffset={focusOffset}
        onSelect={(j) => select(j, true)}
      />

      {user && !sheetOpen && (
        <LocateButton
          bottom={locateBottom}
          onPress={() => map.current?.focus(user, focusOffset)}
        />
      )}

      <JobCarousel
        ref={carousel}
        jobs={visible}
        width={width}
        bottom={carouselBottom}
        distances={distances}
        bookings={bookings}
        onIndexChange={(i) =>
          visible[i] &&
          visible[i].id !== selected?.id &&
          select(visible[i], false)
        }
        onDirections={directions}
        onView={openJob}
        onLayoutHeight={setCarouselH}
        hidden={sheetOpen}
      />

      {!hideTabBar && !sheetOpen && (
        <TabBar
          active="discover"
          bottom={barBottom}
          onChange={(t) => t !== "discover" && onTabChange?.(t)}
        />
      )}

      <JobSheet
        open={sheetOpen}
        onClose={closeSheet}
        footer={
          sheetJob && stage === "details" && (sheetJob.hr || sendOtp) ? (
            <View style={styles.actions}>
              {sheetJob.hr && (
                <SoftButton
                  label="Chat with HR"
                  icon={PATHS.chat}
                  height={50}
                  onPress={() => chatWithHR(sheetJob)}
                  style={styles.action}
                />
              )}
              {sendOtp &&
                (bookings[sheetJob.id]?.status === "approved" ? (
                  <PrimaryButton
                    height={50}
                    fontSize={13.5}
                    disabled
                    tone="booked"
                    icon={
                      <Icon
                        d={PATHS.check}
                        size={16}
                        color={C.white}
                        strokeWidth={2.2}
                      />
                    }
                    label="Slot confirmed"
                    style={styles.action}
                  />
                ) : bookings[sheetJob.id]?.status === "pending" ? (
                  <PrimaryButton
                    height={50}
                    fontSize={13.5}
                    disabled
                    tone="awaiting"
                    icon={
                      <Icon
                        d={PATHS.clock}
                        size={16}
                        color={C.white}
                        strokeWidth={2.2}
                      />
                    }
                    label="Waiting for HR"
                    style={styles.action}
                  />
                ) : slotCounts(sheetJob).vacant === 0 ? (
                  <PrimaryButton
                    height={50}
                    fontSize={13.5}
                    disabled
                    label="All slots filled"
                    style={styles.action}
                  />
                ) : (
                  <PrimaryButton
                    height={50}
                    fontSize={13.5}
                    loading={sending}
                    onPress={() => requestOtp(sheetJob)}
                    label="Book slot"
                    style={styles.action}
                  />
                ))}
            </View>
          ) : undefined
        }
      >
        {sheetJob && stage === "details" && (
          <JobDetails
            job={sheetJob}
            distance={distances[sheetJob.id]}
            onLocationPress={() => directions(sheetJob)}
          />
        )}
        {sheetJob && stage === "otp" && (
          <BookingOtp
            key={otp.resendAt}
            job={sheetJob}
            maskedPhone={otp.maskedPhone}
            resendAt={otp.resendAt}
            verifying={verifying}
            resending={sending}
            error={otpError}
            onVerify={(code) => confirmOtp(sheetJob, code)}
            onResend={() => requestOtp(sheetJob)}
            onBack={() => {
              Keyboard.dismiss();
              setStage("details");
            }}
            demoCode={demoBooking ? DEMO_OTP : undefined}
          />
        )}
        {sheetJob && stage === "booked" && bookings[sheetJob.id] && (
          <BookingConfirmed
            job={sheetJob}
            booking={bookings[sheetJob.id]}
            onChatHR={sheetJob.hr ? () => chatWithHR(sheetJob) : undefined}
            onDone={closeSheet}
          />
        )}
      </JobSheet>

      <Toast message={toast} offset={118} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.flatBg },
  actions: { flexDirection: "row", columnGap: 8 },
  action: { flex: 1 },
});
