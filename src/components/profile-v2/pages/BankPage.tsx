import { useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Card from "../components/Card";
import InfoNote from "../components/InfoNote";
import PageHeader, { HEADER_H } from "../components/PageHeader";
import PrimaryButton from "../../ui/PrimaryButton";
import SoftButton from "../../discover/components/SoftButton";
import InfoChip from "../../discover/components/InfoChip";
import IconTile from "../../ui/IconTile";
import SectionTitle from "../components/SectionTitle";
import SelectChip from "../components/SelectChip";
import RemoveAccountSheet from "../components/RemoveAccountSheet";
import { IconButton } from "../components/SectionCard";
import TextField, { FieldMessage } from "../components/TextField";
import { Icon, PATHS } from "../../ui/icons";
import { C, font } from "../../ui/theme";
import { IFSC_RE, ProfileServices } from "../services/profileServices";
import { accountLine, findDuplicateAccount, maskAccount } from "../profileRows";
import { AccountType, BankAccount, BankDetails } from "../types";

export type BankPageProps = {
  bank: BankDetails;
  onBack: () => void;
  /** Persist the new details; resolve true when saved (the page shows the message as a toast). */
  onSave: (b: BankDetails, message: string) => Promise<boolean>;
  services: Pick<ProfileServices, "lookupIfsc" | "sendBankRemovalOtp" | "verifyBankRemovalOtp">;
  /** dev builds: stand in for Narvent's team verifying an account */
  onDevVerify?: (accountId: string) => void;
  /** the worker's phone, masked, for the removal code ("+91 ••••• 56789") */
  maskedPhone?: string;
  /** dev builds with the mock removal OTP: the code that works */
  demoCode?: string;
};

type Ifsc = {
  state: "idle" | "loading" | "found" | "notfound" | "error";
  bank?: string;
  branch?: string;
};

const TYPES: AccountType[] = ["Savings", "Current"];
const digits = (v: string) => v.replace(/\D/g, "").slice(0, 18);
const MASK = "•";

/**
 * The masked account field shows one dot per digit. Its new text is the old dots with digits
 * typed or pasted at the end (or fewer dots after a backspace): keep the real digits, add the
 * new ones, or cut to the new length.
 */
function unmask(current: string, shown: string): string {
  const kept = shown.match(/^•*/)?.[0].length ?? 0;
  const added = shown.slice(kept).replace(/\D/g, "");
  return digits(current.slice(0, kept) + added);
}
const shortName = (a: BankAccount) => `${a.bankName ?? "Bank"} ${maskAccount(a.accountNumber).replace("XXXX ", "••")}`;

/**
 * Payout details: bank accounts as masked summaries (locked once added; a new one stays
 * "Under review" until Narvent's team verifies it) with "Add new bank account" below, and which
 * verified account payouts go to.
 */
export default function BankPage({ bank, onBack, onSave, services, onDevVerify, maskedPhone, demoCode }: BankPageProps) {
  const insets = useSafeAreaInsets();
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<BankAccount | null>(null);
  const isPayout = (a: BankAccount) => bank.defaultAccountId === a.id;

  // Remove: "Are you sure?" → WhatsApp code → the backend removes it → save the list without it.
  // (No `removing!.id` in a closure: the React Compiler reads it during render, when it's null.)
  const sendRemovalOtp = async () => {
    if (!removing) throw new Error("Pick an account to remove.");
    return services.sendBankRemovalOtp(removing.id);
  };
  const confirmRemove = async (code: string) => {
    if (!removing) return;
    const ok = await services.verifyBankRemovalOtp(removing.id, code);
    if (!ok) throw new Error("That code didn’t work. Check WhatsApp and try again.");
    const saved = await onSave(
      { ...bank, accounts: bank.accounts.filter((x) => x.id !== removing.id) },
      `${shortName(removing)} removed`,
    );
    if (!saved) throw new Error("Couldn’t remove the account. Try again.");
    setRemoving(null);
  };
  const verified = bank.accounts.filter((a) => a.status === "verified");

  const payTo = (a: BankAccount) =>
    onSave({ ...bank, defaultAccountId: a.id }, `Payouts will go to ${shortName(a)}`);

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + HEADER_H, paddingBottom: insets.bottom + 40 }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      >
        <SectionTitle>Bank accounts</SectionTitle>
        <View style={styles.list}>
          {bank.accounts.length ? (
            bank.accounts.map((a) => (
              <AccountCard
                key={a.id}
                account={a}
                isDefault={isPayout(a)}
                onRemove={() => setRemoving(a)}
                onDevVerify={onDevVerify && a.status === "review" ? () => onDevVerify(a.id) : undefined}
              />
            ))
          ) : (
            <Card radius={18} style={styles.empty}>
              <Text style={styles.emptyText}>No bank account added yet.</Text>
            </Card>
          )}

          {adding ? (
            <AddAccountForm
              services={services}
              existing={bank.accounts}
              onCancel={() => setAdding(false)}
              onAdd={async (acc) => {
                // the form already blocks this; checked again in case the list changed meanwhile
                if (findDuplicateAccount(bank.accounts, acc.accountNumber, acc.ifsc)) return;
                const ok = await onSave(
                  { ...bank, accounts: [...bank.accounts, acc] },
                  "Bank account added · Under review",
                );
                if (ok) setAdding(false);
              }}
            />
          ) : (
            <SoftButton label="Add new bank account" icon={PATHS.plus} height={48} onPress={() => setAdding(true)} />
          )}
        </View>

        <SectionTitle>Payouts go to</SectionTitle>
        <Card style={styles.payCard}>
          {verified.map((a, i) => (
            <PayRow
              key={a.id}
              first={i === 0}
              icon={PATHS.bank}
              title={a.bankName ?? "Bank account"}
              sub={accountLine(a)}
              selected={bank.defaultAccountId === a.id}
              onPress={() => payTo(a)}
            />
          ))}
          {!verified.length ? (
            <Text style={styles.payEmpty}>Payouts need a verified bank account.</Text>
          ) : null}
        </Card>
        <InfoNote>Accounts under review can’t receive payouts until Narvent’s team verifies them.</InfoNote>
      </ScrollView>
      <RemoveAccountSheet
        account={removing}
        isPayout={!!removing && isPayout(removing)}
        maskedPhone={maskedPhone}
        onClose={() => setRemoving(null)}
        onSendOtp={sendRemovalOtp}
        onConfirm={confirmRemove}
        demoCode={demoCode}
      />
      <PageHeader title="Bank details" onBack={onBack} />
    </View>
  );
}

/** Masked summary of one account: bank, type · XXXX 4821 · IFSC, holder, status. Not editable. */
function AccountCard({
  account: a,
  isDefault,
  onRemove,
  onDevVerify,
}: {
  account: BankAccount;
  isDefault: boolean;
  onRemove: () => void;
  onDevVerify?: () => void;
}) {
  const [devPressed, setDevPressed] = useState(false);
  const review = a.status === "review";
  return (
    <Card radius={18} style={styles.accCard}>
      <View style={styles.accRow}>
        <IconTile d={PATHS.bank} size={44} iconSize={20} radius={12} />
        <View
          style={styles.flex}
          accessible
          accessibilityLabel={`${a.bankName ?? "Bank account"}, ${a.accountType}, account ending ${a.accountNumber.slice(-4)}, ${review ? "under review" : "verified"}${isDefault ? ", payouts go here" : ""}`}
        >
          <View style={styles.titleRow}>
            <Text style={styles.accTitle}>{a.bankName ?? "Bank account"}</Text>
            <Icon d={PATHS.lock} size={13} color={C.sub} strokeWidth={1.8} />
          </View>
          <Text style={styles.accLine}>{accountLine(a)}</Text>
          <Text style={styles.accMeta}>{[a.holder, a.branch].filter(Boolean).join(" · ")}</Text>
          <View style={styles.chips}>
            {review ? (
              <InfoChip label="Under review" tone="awaiting" icon={PATHS.clock} />
            ) : (
              <InfoChip label="Verified" tone="solid" icon={PATHS.checkSm} iconViewBox="0 0 12 12" />
            )}
            {isDefault ? <InfoChip label="Payouts go here" /> : null}
          </View>
        </View>
        <IconButton
          icon={PATHS.trash}
          label={`Remove ${a.bankName ?? "bank account"} ending ${a.accountNumber.slice(-4)}`}
          onPress={onRemove}
          color={C.dangerText}
          size={19}
          style={styles.remove}
        />
      </View>
      {review ? (
        <Text style={styles.reviewNote}>Narvent’s team is verifying this account. It can’t receive payouts until then.</Text>
      ) : null}
      {onDevVerify ? (
        <Pressable
          onPress={onDevVerify}
          onPressIn={() => setDevPressed(true)}
          onPressOut={() => setDevPressed(false)}
          hitSlop={8}
          accessibilityRole="button"
          style={devPressed && styles.pressed}
        >
          <Text style={styles.devText}>Dev only: simulate verification by the team</Text>
        </Pressable>
      ) : null}
    </Card>
  );
}

function PayRow({
  icon,
  title,
  sub,
  selected,
  first,
  onPress,
}: {
  icon: string;
  title: string;
  sub: string;
  selected: boolean;
  first: boolean;
  onPress: () => void;
}) {
  const [pressed, setPressed] = useState(false);
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={`${title}, ${sub}`}
      style={[styles.payRow, !first && styles.divider, pressed && styles.rowPressed]}
    >
      <Icon d={icon} size={20} color={C.tagText} strokeWidth={1.8} />
      <View style={styles.flex}>
        <Text style={styles.payTitle}>{title}</Text>
        <Text style={styles.paySub}>{sub}</Text>
      </View>
      <View style={[styles.radio, selected && styles.radioOn]}>{selected ? <View style={styles.radioDot} /> : null}</View>
    </Pressable>
  );
}

/** New account: holder, number ×2, IFSC (looked up), type. Added as "Under review". */
function AddAccountForm({
  services,
  existing,
  onCancel,
  onAdd,
}: {
  services: Pick<ProfileServices, "lookupIfsc">;
  /** accounts already added: the same number at the same bank can't be added twice */
  existing: BankAccount[];
  onCancel: () => void;
  onAdd: (a: BankAccount) => Promise<void>;
}) {
  const [holder, setHolder] = useState("");
  const [acc, setAcc] = useState("");
  const [acc2, setAcc2] = useState("");
  const [code, setCode] = useState("");
  const [type, setType] = useState<AccountType>("Savings");
  const [ifsc, setIfsc] = useState<Ifsc>({ state: "idle" });
  const [saving, setSaving] = useState(false);
  const seq = useRef(0);
  const ifscValid = IFSC_RE.test(code);

  // Debounced IFSC lookup whenever a well-formed code is entered.
  useEffect(() => {
    if (!ifscValid) return;
    let live = true;
    const t = setTimeout(() => {
      setIfsc({ state: "loading" });
      services
        .lookupIfsc(code)
        .then((r) => live && setIfsc(r ? { state: "found", bank: r.bank, branch: r.branch } : { state: "notfound" }))
        .catch(() => live && setIfsc({ state: "error" }));
    }, 350);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [code, ifscValid, services]);

  const accOk = acc.length >= 9 && acc === acc2;
  const accMsg: FieldMessage | null = !acc2
    ? null
    : accOk
      ? { tone: "ok", text: "✓ Account numbers match" }
      : acc2.length < acc.length
        ? { tone: "muted", text: "Keep typing…" }
        : { tone: "bad", text: "Account numbers don’t match" };
  const found = ifscValid && ifsc.state === "found";
  const ifscMsg: FieldMessage | null = !code
    ? null
    : code.length < 11
      ? { tone: "muted", text: "11 characters, e.g. SBIN0070123" }
      : !ifscValid
        ? { tone: "bad", text: "That IFSC doesn’t look right" }
        : ifsc.state === "found"
          ? { tone: "ok", text: `✓ ${ifsc.bank} · ${ifsc.branch}` }
          : ifsc.state === "notfound"
            ? { tone: "bad", text: "No bank branch found for this IFSC" }
            : ifsc.state === "error"
              ? { tone: "bad", text: "Couldn’t check the IFSC. Check your connection." }
              : { tone: "muted", text: "Looking up branch…" };
  const duplicate = findDuplicateAccount(existing, acc, code);
  const valid = !!holder.trim() && accOk && found && !duplicate;

  const add = async () => {
    if (!valid || saving) return;
    setSaving(true);
    try {
      await onAdd({
        id: `acc-${acc.slice(-4)}-${++seq.current}`,
        holder: holder.trim(),
        accountNumber: acc,
        ifsc: code,
        bankName: ifsc.bank,
        branch: ifsc.branch,
        accountType: type,
        status: "review",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Card style={styles.addForm}>
        <Text style={styles.formTitle} accessibilityRole="header">
          New bank account
        </Text>
        <TextField
          label="Account holder name"
          value={holder}
          onChangeText={setHolder}
          placeholder="As printed on your passbook"
          hint="Must match the name on your Aadhaar."
          autoCapitalize="words"
        />
        <TextField
          label="Account number"
          // shown as dots from the first digit; the real number lives in `acc`
          value={MASK.repeat(acc.length)}
          onChangeText={(v) => setAcc((cur) => unmask(cur, v))}
          selection={{ start: acc.length, end: acc.length }}
          placeholder="e.g. 3021 4567 4821"
          keyboardType="number-pad"
          autoCorrect={false}
          contextMenuHidden
          mono
          accessibilityLabel={`Account number, hidden, ${acc.length} digit${acc.length === 1 ? "" : "s"} entered`}
          hint="Hidden as you type. Type it again below to check it."
        />
        <TextField
          label="Confirm account number"
          value={acc2}
          onChangeText={(v) => setAcc2(digits(v))}
          placeholder="Re-enter account number"
          keyboardType="number-pad"
          mono
          message={accMsg}
          contextMenuHidden
        />
        <TextField
          label="IFSC code"
          value={code}
          onChangeText={(v) => {
            setCode(v.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 11));
            setIfsc({ state: "idle" });
          }}
          placeholder="e.g. SBIN0070123"
          autoCapitalize="characters"
          autoCorrect={false}
          mono
          message={ifscMsg}
        />
        <View>
          <Text style={styles.label}>Account type</Text>
          <View style={styles.chips}>
            {TYPES.map((t) => (
              <SelectChip key={t} label={t} selected={t === type} onPress={() => setType(t)} />
            ))}
          </View>
        </View>
        {duplicate ? (
          <View style={styles.dupe} accessibilityRole="alert" accessibilityLiveRegion="polite">
            <Icon d={PATHS.alert} size={16} color={C.dangerText} strokeWidth={2} />
            <Text style={styles.dupeText}>
              {`This account is already added: ${duplicate.bankName ?? "Bank account"} ${maskAccount(duplicate.accountNumber)} (${duplicate.status === "verified" ? "verified" : "under review"}). Add a different account.`}
            </Text>
          </View>
        ) : null}
        <Text style={styles.formNote}>
          Check the details before adding: an account can’t be edited once added. It shows as Under review until
          Narvent’s team verifies it.
        </Text>
        <View style={styles.formActions}>
          <SoftButton label="Cancel" height={46} onPress={onCancel} style={styles.flex} />
          <PrimaryButton
            label="Add account"
            height={46}
            fontSize={14}
            disabled={!valid}
            loading={saving}
            onPress={add}
            style={styles.flex}
          />
        </View>
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1, minWidth: 0 },
  list: { marginHorizontal: 14, rowGap: 10 },
  empty: { padding: 18, alignItems: "center" },
  emptyText: font("400", 13.5, C.sub),
  accCard: { padding: 14, rowGap: 10 },
  accRow: { flexDirection: "row", alignItems: "flex-start", columnGap: 12 },
  accTitle: font("600", 15, C.ink, 20),
  accLine: { ...font("500", 13, C.body, 18), marginTop: 2 },
  accMeta: { ...font("400", 12.5, C.sub, 17), marginTop: 2 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 8 },
  titleRow: { flexDirection: "row", alignItems: "center", columnGap: 6 },
  remove: { marginTop: -8, marginRight: -8 },
  reviewNote: { ...font("400", 12, C.awaitingSub, 17), padding: 10, borderRadius: 12, backgroundColor: C.awaitingBg },
  devText: { ...font("500", 11.5, C.sub), textDecorationLine: "underline" },
  pressed: { opacity: 0.7 },
  form: { marginHorizontal: 14, padding: 14, gap: 12 },
  addForm: { padding: 14, gap: 12 },
  formTitle: font("700", 15, C.ink, 20),
  formNote: font("400", 12, C.sub, 17),
  dupe: {
    flexDirection: "row",
    alignItems: "flex-start",
    columnGap: 8,
    padding: 10,
    borderRadius: 12,
    backgroundColor: C.dangerBg,
  },
  dupeText: { ...font("500", 12.5, C.dangerText, 17), flex: 1 },
  formActions: { flexDirection: "row", columnGap: 8 },
  label: { marginBottom: 6, ...font("400", 10.5, C.sub) },
  grow: { flex: 1, minWidth: 0 },
  msg: { marginTop: 6, ...font("400", 11, C.sub, 15) },
  payCard: { marginHorizontal: 14, overflow: "hidden" },
  payRow: { flexDirection: "row", alignItems: "center", columnGap: 12, paddingVertical: 14, paddingHorizontal: 16 },
  divider: { borderTopWidth: 1, borderTopColor: C.hair },
  rowPressed: { backgroundColor: "rgba(125,59,255,0.06)" },
  payTitle: font("600", 14.5, C.ink, 19),
  paySub: { ...font("400", 12.5, C.sub, 17), marginTop: 1 },
  payEmpty: { ...font("400", 13, C.sub, 18), padding: 16 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: C.dashed, alignItems: "center", justifyContent: "center" },
  radioOn: { borderColor: C.violet },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.violet },
});
