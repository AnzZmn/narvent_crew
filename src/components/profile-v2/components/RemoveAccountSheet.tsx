import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import BottomSheet from "./BottomSheet";
import SoftButton from "../../discover/components/SoftButton";
import PrimaryButton from "../../ui/PrimaryButton";
import { Icon, PATHS } from "../../ui/icons";
import { C, font } from "../../ui/theme";
import { accountLine } from "../profileRows";
import type { BankAccount } from "../types";

const LENGTH = 6;

type Props = {
  /** the account to remove; null closes the sheet */
  account: BankAccount | null;
  /** payouts go to this account: it can't be removed until another is chosen */
  isPayout: boolean;
  /** "+91 ••••• 56789", when known */
  maskedPhone?: string;
  onClose: () => void;
  /** send the WhatsApp code; reject with a readable message */
  onSendOtp: () => Promise<{ maskedPhone?: string; resendIn?: number }>;
  /** check the code and remove; reject with a readable message (e.g. a wrong code) */
  onConfirm: (code: string) => Promise<void>;
  /** dev builds with the mock OTP: the code that works */
  demoCode?: string;
};

/**
 * Remove a bank account in two steps: "Are you sure?", then a 6-digit code sent to the worker's
 * WhatsApp. The account receiving payouts can't be removed.
 */
export default function RemoveAccountSheet(p: Props) {
  return (
    <BottomSheet open={!!p.account} onClose={p.onClose}>
      {p.account ? <Body key={p.account.id} {...p} account={p.account} /> : null}
    </BottomSheet>
  );
}

function Body({
  account: a,
  isPayout,
  maskedPhone,
  onClose,
  onSendOtp,
  onConfirm,
  demoCode,
}: Props & { account: BankAccount }) {
  const [step, setStep] = useState<"confirm" | "otp">("confirm");
  const [sending, setSending] = useState(false);
  const [sentTo, setSentTo] = useState(maskedPhone);
  const [resendAt, setResendAt] = useState(0);
  const [code, setCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = async () => {
    setSending(true);
    setError(null);
    try {
      const r = await onSendOtp();
      if (r.maskedPhone) setSentTo(r.maskedPhone);
      setResendAt(Date.now() + (r.resendIn ?? 30) * 1000);
      setCode("");
      setStep("otp");
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : "Couldn’t send the code. Try again.");
    } finally {
      setSending(false);
    }
  };

  const verify = async (c: string) => {
    if (verifying || c.length < LENGTH) return;
    setVerifying(true);
    setError(null);
    try {
      await onConfirm(c);
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : "That code didn’t work. Try again.");
      setCode("");
    } finally {
      setVerifying(false);
    }
  };

  return (
    <View style={styles.body}>
      <View style={styles.badge}>
        <Icon d={step === "otp" ? PATHS.lock : PATHS.trash} size={24} color={C.dangerText} strokeWidth={1.9} />
      </View>
      <Text style={styles.title} accessibilityRole="header">
        {step === "otp" ? "Confirm removal" : "Remove this bank account?"}
      </Text>

      <View style={styles.account}>
        <Icon d={PATHS.bank} size={20} color={C.tagText} strokeWidth={1.8} />
        <View style={styles.flex}>
          <Text style={styles.accTitle}>{a.bankName ?? "Bank account"}</Text>
          <Text style={styles.accLine}>{accountLine(a)}</Text>
        </View>
      </View>

      {step === "confirm" ? (
        isPayout ? (
          <>
            <Text style={styles.msg}>
              This account receives your payouts. Choose another bank account under “Payouts go to”
              first, then remove it.
            </Text>
            <PrimaryButton label="OK" height={48} onPress={onClose} style={styles.full} />
          </>
        ) : (
          <>
            <Text style={styles.msg}>
              Are you sure you want to remove this bank account? We’ll send a code to your WhatsApp to confirm
              it’s you.
            </Text>
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <View style={styles.actions}>
              <SoftButton label="Cancel" height={48} onPress={onClose} style={styles.flex} />
              <DangerButton label="Yes, remove" busy={sending} onPress={send} />
            </View>
          </>
        )
      ) : (
        <OtpStep
          sentTo={sentTo}
          code={code}
          setCode={(c) => {
            setCode(c);
            if (c.length === LENGTH) verify(c);
          }}
          error={error}
          verifying={verifying}
          resendAt={resendAt}
          resending={sending}
          onResend={send}
          onVerify={() => verify(code)}
          demoCode={demoCode}
        />
      )}
    </View>
  );
}

function OtpStep({
  sentTo,
  code,
  setCode,
  error,
  verifying,
  resendAt,
  resending,
  onResend,
  onVerify,
  demoCode,
}: {
  sentTo?: string;
  code: string;
  setCode: (c: string) => void;
  error: string | null;
  verifying: boolean;
  resendAt: number;
  resending: boolean;
  onResend: () => void;
  onVerify: () => void;
  demoCode?: string;
}) {
  const input = useRef<TextInput>(null);
  const [focused, setFocused] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [boxesPressed, setBoxesPressed] = useState(false);
  const [resendPressed, setResendPressed] = useState(false);
  const wait = Math.max(0, Math.ceil((resendAt - now) / 1000));
  useEffect(() => {
    if (wait <= 0) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [wait]);

  return (
    <>
      <Text style={styles.msg}>
        Enter the 6-digit code we sent to your WhatsApp{sentTo ? ` on ${sentTo}` : ""}.
      </Text>
      <Pressable
        onPress={() => input.current?.focus()}
        onPressIn={() => setBoxesPressed(true)}
        onPressOut={() => setBoxesPressed(false)}
        style={[styles.boxes, boxesPressed && styles.pressed]}
        accessible={false}
      >
        {Array.from({ length: LENGTH }, (_, i) => (
          <View
            key={i}
            style={[
              styles.box,
              focused && i === Math.min(code.length, LENGTH - 1) && styles.boxActive,
              !!error && styles.boxError,
            ]}
          >
            <Text style={styles.digit}>{code[i] ?? ""}</Text>
          </View>
        ))}
      </Pressable>
      <TextInput
        ref={input}
        value={code}
        onChangeText={(t) => setCode(t.replace(/\D/g, "").slice(0, LENGTH))}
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
      {error ? (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
      <DangerButton
        label="Verify and remove"
        busy={verifying}
        disabled={code.length < LENGTH}
        onPress={onVerify}
        style={styles.full}
      />
      <View style={styles.resendRow}>
        {wait > 0 ? (
          <Text style={styles.resendWait}>Resend code in 0:{String(wait).padStart(2, "0")}</Text>
        ) : (
          <Pressable
            onPress={onResend}
            onPressIn={() => setResendPressed(true)}
            onPressOut={() => setResendPressed(false)}
            disabled={resending}
            hitSlop={10}
            accessibilityRole="button"
            style={(resendPressed || resending) && styles.pressed}
          >
            <Text style={styles.resend}>{resending ? "Sending…" : "Resend code"}</Text>
          </Pressable>
        )}
      </View>
      {demoCode ? <Text style={styles.demo}>Demo mode: use code {demoCode}</Text> : null}
    </>
  );
}

/** Solid red pill for the destructive step. */
function DangerButton({
  label,
  busy,
  disabled,
  onPress,
  style,
}: {
  label: string;
  busy?: boolean;
  disabled?: boolean;
  onPress: () => void;
  style?: object;
}) {
  const [pressed, setPressed] = useState(false);
  const off = disabled || busy;
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      disabled={off}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off, busy: !!busy }}
      style={[styles.danger, styles.flex, style, pressed && styles.dangerPressed, disabled && styles.dangerOff]}
    >
      {busy ? <ActivityIndicator color={C.white} /> : <Text style={styles.dangerText}>{label}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  body: { alignItems: "center", paddingTop: 10 },
  flex: { flex: 1, minWidth: 0 },
  full: { alignSelf: "stretch", flex: 0, marginTop: 16 },
  badge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: C.dangerBg,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { ...font("700", 19, C.ink, 24), marginTop: 12, textAlign: "center" },
  account: {
    alignSelf: "stretch",
    flexDirection: "row",
    alignItems: "center",
    columnGap: 12,
    marginTop: 14,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.flatLine,
    backgroundColor: C.white,
  },
  accTitle: font("600", 14.5, C.ink, 19),
  accLine: { ...font("400", 12.5, C.sub, 17), marginTop: 1 },
  msg: { ...font("400", 13.5, C.body, 19), textAlign: "center", marginTop: 14, paddingHorizontal: 4 },
  actions: { alignSelf: "stretch", flexDirection: "row", columnGap: 8, marginTop: 18 },
  error: { ...font("500", 12.5, C.dangerText, 17), textAlign: "center", marginTop: 10 },
  boxes: { flexDirection: "row", justifyContent: "center", columnGap: 8, marginTop: 16 },
  box: {
    width: 46,
    height: 54,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: C.inputBorder,
    backgroundColor: C.flatBg,
    alignItems: "center",
    justifyContent: "center",
  },
  boxActive: { borderColor: C.violet },
  boxError: { borderColor: C.dangerBorder },
  digit: { ...font("700", 22, C.ink), fontVariant: ["tabular-nums"] },
  hidden: { position: "absolute", width: 1, height: 1, opacity: 0 },
  resendRow: { marginTop: 14, minHeight: 22, alignItems: "center" },
  resendWait: font("400", 12.5, C.sub),
  resend: font("600", 13, C.tagText),
  demo: { ...font("500", 12, C.sub), marginTop: 8 },
  danger: {
    height: 48,
    borderRadius: 24,
    backgroundColor: C.dangerText,
    alignItems: "center",
    justifyContent: "center",
  },
  dangerPressed: { opacity: 0.85 },
  dangerOff: { opacity: 0.45 },
  dangerText: font("700", 15, C.white),
  pressed: { opacity: 0.7 },
});
