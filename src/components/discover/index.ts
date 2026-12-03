export { default as DiscoverFlow } from "./DiscoverFlow";
export type { DiscoverFlowProps } from "./DiscoverFlow";

export { default as JobMap } from "./components/JobMap";
export type { JobMapHandle } from "./components/JobMap";
export { default as JobCard } from "./components/JobCard";
export { default as JobSheet } from "./components/JobSheet";
export { default as JobDetails } from "./components/JobDetails";
export { default as BookingConfirmed } from "./components/BookingConfirmed";
export { default as BookingOtp } from "./components/BookingOtp";

export { MAP_STYLE } from "./mapStyle";
export { SAMPLE_JOBS, SAMPLE_USER } from "./sampleJobs";
export {
  buildDays,
  demoAvailability,
  DEFAULT_TIMES,
  toDayKey,
  fromDayKey,
  dayKeyFromToday,
} from "./utils/slots";
export { distanceKm, formatKm, regionAround } from "./utils/geo";
export { formatINR } from "./utils/format";
export { openDirections } from "./utils/directions";
export { openHRChat, hrChatUrl } from "./utils/whatsapp";
export { slotLabel, slotStart, slotCounts, slotsNoteOf } from "./utils/format";
export { useUserLocation } from "./hooks/useUserLocation";
export type {
  Job,
  Trade,
  LatLng,
  PayUnit,
  Day,
  TimeSlot,
  Booking,
  BookingStatus,
  JobTiming,
  JobSlots,
  JobHR,
  JobProcedure,
  AuditStore,
  AuditPlan,
} from "./types";
