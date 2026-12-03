// Copy to: app/(tabs)/discover.tsx
import {
  DiscoverFlow,
  Job,
  SAMPLE_JOBS,
  SAMPLE_USER,
} from "@/components/discover";
import {
  DiscoverSkeleton,
  TabLoadGate,
  useTabData,
} from "@/components/tab-loading";
import { useTabOverlay } from "@/components/tabs/TabOverlay";
import { useBookedWorks } from "@/components/ongoing";

// TODO: replace with the real API call; the delay stands in for network latency
// so the skeleton is exercised while we're on sample data.
const fetchJobs = async (): Promise<Job[]> => {
  await new Promise((r) => setTimeout(r, 700));
  return SAMPLE_JOBS;
};

/**
 * Not wrapped in <SwipeTabs>: horizontal drags belong to the map and the
 * card carousel here. Use the tab bar to leave this tab.
 *
 * Loads on first visit only (no refetch on focus): covering a live map with
 * the skeleton on every tab switch would reset what the worker was looking at.
 */
export default function DiscoverTab() {
  const setOverlay = useTabOverlay();
  const { bookingsByJob, addBooking } = useBookedWorks();
  const { data, loading, ready } = useTabData(fetchJobs, { load: "focus" });

  return (
    <TabLoadGate
      loading={loading}
      ready={ready}
      skeleton={<DiscoverSkeleton />}
    >
      {data && (
        <DiscoverFlow
          jobs={data}
          // TODO: drop this once jobs are real, so the device location is used
          userLocation={SAMPLE_USER}
          areaLabel="near you"
          hideTabBar // the layout draws the shared bar
          onOverlayChange={setOverlay} // hides it while the job sheet is open
          initialBookings={bookingsByJob}
          onBooked={(booking, job) => addBooking(job, booking)} // → Ongoing tab
          // TODO: once sign-in and real jobs are live, confirm bookings via the
          // booking-otp edge function (WhatsApp OTP). Until then dev builds run
          // the demo flow (code 123456) and release builds hide "Book slot".
          //   onSendBookingOtp={sendBookingOtp}       // from "@/lib/bookingOtp"
          //   onVerifyBookingOtp={verifyBookingOtp}
        />
      )}
    </TabLoadGate>
  );
}
