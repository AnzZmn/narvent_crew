import { PrimaryButton, VariantContext } from "narvent";

const col = { display: "flex", flexDirection: "column" as const, gap: 10, width: 300, padding: 12, background: "#FFFFFF" };

/** Flat (Android) look: solid violet pill. */
export const States = () => (
  <div style={col}>
    <PrimaryButton label="View job" height={42} fontSize={13.5} onPress={() => {}} />
    <PrimaryButton label="Book slot · Tmrw, 10:00 AM" height={50} fontSize={13.5} onPress={() => {}} />
    <PrimaryButton label="Pick a start time" height={50} fontSize={13.5} disabled />
    <PrimaryButton label="Booking" height={50} fontSize={13.5} loading />
  </div>
);

/** Glass (iOS) look: gradient with a top sheen. */
export const Glass = () => (
  <VariantContext.Provider value="glass">
    <div style={{ ...col, background: "#EEE8FF" }}>
      <PrimaryButton label="View job" height={42} fontSize={13.5} onPress={() => {}} />
      <PrimaryButton label="Book slot · Mon, 2:00 PM" height={50} fontSize={13.5} onPress={() => {}} />
    </div>
  </VariantContext.Provider>
);
