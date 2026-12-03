import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import Panel from "./Panel";
import PrimaryButton from "../../ui/PrimaryButton";
import { BackArrow, Icon, PATHS } from "../../ui/icons";
import { C, font, useGlass } from "../../ui/theme";
import { slotLabel } from "../utils/format";
import type { Job } from "../types";

const LENGTH = 6;

type Props = {
  job: Job;
  /** "+91 ••••• 43210", shown in the instructions when known */
  maskedPhone?: string;
  /** epoch ms when "Resend code" becomes available */
  resendAt: number;
  verifying: boolean;
  resending: boolean;
  error?: string | null;
  onVerify: (code: string) => void;
  onResend: () => void;
  onBack: () => void;
  /** Demo builds only: the code that works, shown as a hint */
  demoCode?: string;
};

/**
 * Sheet body for confirming a slot: 6-digit WhatsApp code, verify, resend.
 * Give it `key={resendAt}` so a new code starts with empty boxes.
 */
export default function BookingOtp({
  job,
  maskedPhone,
  resendAt,
  verifying,
  resending,
  error,
  onVerify,
  onResend,
  onBack,
  demoCode,
}: Props) {
  const glass = useGlass();
  const input = useRef<TextInput>(null);
  const [code, setCode] = useState("");
  const [focused, setFocused] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [backPressed, setBackPressed] = useState(false);
  const [boxesPressed, setBoxesPressed] = useState(false);
  const [resendPressed, setResendPressed] = useState(false);

  const wait = Math.max(0, Math.ceil((resendAt - now) / 1000));
  useEffect(() => {
    if (wait <= 0) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [wait]);

  const change = (t: string) => {
    const digits = t.replace(/\D/g, "").slice(0, LENGTH);
    setCode(digits);
    if (digits.length === LENGTH && !verifying) onVerify(digits);
  };

  const boxBg = glass ? C.glassFill : C.flatBg;
  const sentTo = maskedPhone ? ` on ${maskedPhone}` : "";

  return (
    <View>
      <Pressable
        onPress={onBack}
        onPressIn={() => setBackPressed(true)}
        onPressOut={() => setBackPressed(false)}
        hitSlop={8}
        style={[styles.back, backPressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel="Back to job details"
      >
        <BackArrow color={C.body} />
        <Text style={styles.backText}>Job details</Text>
      </Pressable>

      <View style={styles.hero}>
        <View style={[styles.badge, { backgroundColor: C.chipBg }]}>
          <Icon d={PATHS.lock} size={24} color={C.violet} strokeWidth={1.8} />
        </View>
        <Text style={styles.title} accessibilityRole="header">
          Confirm your slot
        </Text>
        <Text style={styles.msg}>
          Enter the 6-digit code we sent to your WhatsApp{sentTo}.
        </Text>
      </View>

      <Panel style={styles.slot}>
        <Text style={styles.slotJob} numberOfLines={1}>
          {job.title}
        </Text>
        <Text style={styles.slotWhen}>{slotLabel(job)}</Text>
      </Panel>

      <Pressable
        onPress={() => input.current?.focus()}
        onPressIn={() => setBoxesPressed(true)}
        onPressOut={() => setBoxesPressed(false)}
        style={[styles.boxes, boxesPressed && styles.boxesPressed]}
        accessible={false}
      >
        {Array.from({ length: LENGTH }, (_, i) => {
          const active = focused && i === Math.min(code.length, LENGTH - 1);
          return (
            <View
              key={i}
              style={[
                styles.box,
                { backgroundColor: boxBg },
                active && styles.boxActive,
                !!error && styles.boxError,
              ]}
            >
              <Text style={styles.digit}>{code[i] ?? ""}</Text>
            </View>
          );
        })}
      </Pressable>
      <TextInput
        ref={input}
        value={code}
        onChangeText={change}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        autoFocus
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        maxLength={LENGTH}
        caretHidden
        style={styles.hidden}
        accessibilityLabel="6-digit code from WhatsApp"
      />

      {!!error && (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      )}

      <PrimaryButton
        label="Verify and book"
        height={50}
        fontSize={13.5}
        disabled={code.length < LENGTH}
        loading={verifying}
        onPress={() => onVerify(code)}
        style={styles.verify}
      />

      <View style={styles.resendRow}>
        {wait > 0 ? (
          <Text style={styles.resendWait}>
            Resend code in 0:{String(wait).padStart(2, "0")}
          </Text>
        ) : (
          <Pressable
            onPress={onResend}
            onPressIn={() => setResendPressed(true)}
            onPressOut={() => setResendPressed(false)}
            disabled={resending}
            hitSlop={10}
            style={(resendPressed || resending) && styles.pressed}
            accessibilityRole="button"
          >
            <Text style={styles.resend}>
              {resending ? "Sending…" : "Resend code"}
            </Text>
          </Pressable>
        )}
      </View>

      {!!demoCode && (
        <Text style={styles.demo}>Demo mode: use code {demoCode}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.6 },
  back: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    columnGap: 8,
    minHeight: 36,
  },
  backText: font("500", 12.5, C.body),
  hero: { alignItems: "center", marginTop: 6, paddingHorizontal: 4 },
  badge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { ...font("700", 20, C.ink), letterSpacing: -0.4, marginTop: 14 },
  msg: {
    ...font("400", 12.5, C.sub, 19),
    textAlign: "center",
    marginTop: 6,
    maxWidth: 290,
  },
  slot: { marginTop: 16, paddingHorizontal: 14, paddingVertical: 12 },
  slotJob: font("600", 13, C.ink),
  slotWhen: { ...font("400", 12, C.violet), marginTop: 3 },
  boxes: {
    flexDirection: "row",
    justifyContent: "center",
    columnGap: 8,
    marginTop: 18,
  },
  boxesPressed: { opacity: 0.85 },
  box: {
    width: 46,
    height: 54,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: C.inputBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  boxActive: { borderColor: C.violet },
  boxError: { borderColor: C.dangerBorder },
  digit: { ...font("700", 22, C.ink), fontVariant: ["tabular-nums"] },
  hidden: { position: "absolute", width: 1, height: 1, opacity: 0 },
  error: {
    ...font("500", 12, C.dangerText, 17),
    textAlign: "center",
    marginTop: 10,
  },
  verify: { marginTop: 18 },
  resendRow: { alignItems: "center", marginTop: 14, minHeight: 20 },
  resendWait: font("400", 12, C.sub),
  resend: font("600", 12.5, C.violet),
  demo: { ...font("400", 11, C.sub), textAlign: "center", marginTop: 10 },
});
