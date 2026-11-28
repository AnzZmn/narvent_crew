import { TextField, ProfileVariantContext } from "narvent";

const noop = () => {};
const col = { background: "#FFFFFF", padding: 16, width: 340, display: "flex", flexDirection: "column" as const, gap: 14 };
const glass = { ...col, background: "linear-gradient(190deg, #E6DEFF 0%, #F3F0FF 45%, #E9E3FF 100%)" };

/** Label + input + hint, and validation messages replacing the hint. */
export const States = () => (
  <div style={col}>
    <TextField label="Account holder name" value="Abdul Bathwin Nasar" onChangeText={noop} hint="As printed on your passbook" />
    <TextField label="IFSC code" value="SBIN0070123" onChangeText={noop} mono autoCapitalize="characters" message={{ text: "State Bank of India · Thrissur", tone: "ok" }} />
    <TextField label="Confirm account number" value="3021456789" onChangeText={noop} mono keyboardType="number-pad" message={{ text: "Account numbers don’t match", tone: "bad" }} />
    <TextField label="UPI ID" placeholder="name@bank" value="" onChangeText={noop} />
  </div>
);

/** Glass inputs (iOS). */
export const Glass = () => (
  <ProfileVariantContext.Provider value="glass">
    <div style={glass}>
      <TextField label="Emergency contact" placeholder="+91 98765 43210" value="" onChangeText={noop} keyboardType="phone-pad" hint="Someone we can call if you’re unreachable" />
      <TextField label="City" value="Thrissur" onChangeText={noop} />
    </div>
  </ProfileVariantContext.Provider>
);
