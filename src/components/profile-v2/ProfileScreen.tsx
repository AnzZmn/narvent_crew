import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useState } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ProfileIntro from "./components/ProfileIntro";
import SuggestedCard from "./components/SuggestedCard";
import SectionCard, { FooterLink, ItemRow } from "./components/SectionCard";
import StatStrip from "../discover/components/StatStrip";
import InfoChip from "../discover/components/InfoChip";
import SoftButton from "../discover/components/SoftButton";
import { BackArrow, Icon, PATHS } from "../ui/icons";
import { C, font } from "../ui/theme";
import {
  EditTab,
  accountLine,
  docSummary,
  educationSummary,
  maskDocNumber,
  headlineOf,
  locationOf,
  maskAccount,
} from "./profileRows";
import type { DocumentItem, ProfileData, ProfileWork } from "./types";

export type ProfileScreenProps = {
  profile: ProfileData;
  /** Narvent work for "Your work" and "Work on Narvent"; omit to hide the list */
  work?: ProfileWork;
  onEditProfile: (tab?: EditTab) => void;
  onAddSection: () => void;
  onCopyId: () => void;
  onEditPhoto?: () => void;
  onAddMissing: (id: string) => void;
  onOpenSkills: () => void;
  onOpenBank: () => void;
  onOpenDocuments: () => void;
  onOpenWork: () => void;
  /** shows a back arrow by the title (leave undefined on a tab root) */
  onBack?: () => void;
  /** bottom padding so the floating tab bar doesn't cover the last card */
  bottomSpace: number;
};

const DOC_ICON: Record<DocumentItem["icon"], string> = {
  card: PATHS.card,
  doc: PATHS.doc,
  car: PATHS.car,
};

/** Trade icon for a past job, from its title */
export const workIcon = (title: string) =>
  /electric|wiring/i.test(title)
    ? PATHS.bolt
    : /paint/i.test(title)
      ? PATHS.roller
      : /carpent|furniture|wood/i.test(title)
        ? PATHS.hammer
        : /plumb|pipe/i.test(title)
          ? PATHS.wrench
          : PATHS.briefcase;

const DOCS_SHOWN = 5;
const WORK_SHOWN = 3;

/**
 * The Profile tab, LinkedIn-style: intro card, suggestions, then one card per section
 * (About, Work on Narvent, Education, Skills, Documents, Personal details, Payouts,
 * Emergency contact), each with + / pencil on the right. Stateless: ProfileFlow owns the state.
 */
export default function ProfileScreen(p: ProfileScreenProps) {
  const insets = useSafeAreaInsets();
  const [backPressed, setBackPressed] = useState(false);
  const { profile } = p;
  // what they're studying now first, then the rest as listed
  const education = [...profile.education].sort((a, b) => Number(b.studying) - Number(a.studying));
  const docs = docSummary(profile.documents);
  const missingEmergency = profile.completion.missing.some(
    (m) => m.id === "emergency",
  );
  const recent = p.work?.recent ?? [];
  const bank = profile.bank;
  const payAccount = bank.accounts.find((a) => a.id === bank.defaultAccountId && a.status === "verified");
  const payoutSub = payAccount
    ? `Payouts go to ${payAccount.bankName ?? "your bank"} ${maskAccount(payAccount.accountNumber)}`
    : "Add a bank account for payouts";

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={{
        paddingTop: insets.top + 12,
        paddingBottom: p.bottomSpace,
        rowGap: 12,
      }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.top}>
        {p.onBack && (
          <Pressable
            onPress={p.onBack}
            onPressIn={() => setBackPressed(true)}
            onPressOut={() => setBackPressed(false)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Back"
            style={[styles.back, backPressed && styles.pressed]}
          >
            <BackArrow />
          </Pressable>
        )}
        <Text style={styles.h1} accessibilityRole="header">
          Profile
        </Text>
      </View>

      <ProfileIntro
        name={profile.name}
        initials={profile.initials}
        photoUri={profile.photoUri}
        verified={profile.verified}
        headline={headlineOf(profile)}
        location={locationOf(profile)}
        rating={profile.rating}
        jobs={profile.jobs}
        nuId={profile.nuId}
        onCopyId={p.onCopyId}
        onEditPhoto={p.onEditPhoto}
        onEditProfile={() => p.onEditProfile()}
        onAddSection={p.onAddSection}
      />

      <SuggestedCard
        total={profile.completion.total}
        missing={profile.completion.missing}
        onAdd={p.onAddMissing}
        onMore={p.onAddSection}
      />

      <SectionCard title="Your work" padded={false}>
        <View style={styles.stats}>
          <StatStrip
            items={[
              { value: String(profile.jobs), label: "jobs done", accent: true },
              { value: profile.rating.toFixed(1), label: "avg. rating" },
              p.work?.earned ?? {
                value: `${Math.round(profile.workDone * 100)}%`,
                label: "work done",
              },
            ]}
          />
        </View>
      </SectionCard>

      <SectionCard
        title="About"
        actions={[
          profile.about
            ? { icon: PATHS.pencil, label: "Edit about", onPress: () => p.onEditProfile("About") }
            : { icon: PATHS.plus, label: "Add about", onPress: () => p.onEditProfile("About") },
        ]}
      >
        <Text style={profile.about ? styles.about : styles.prompt}>
          {profile.about ||
            "Tell clients what you're good at in two or three lines: your trade, years of work and the jobs you like best."}
        </Text>
      </SectionCard>

      {recent.length > 0 && (
        <SectionCard title="Work on Narvent" aside={`${profile.jobs} jobs`} padded={false}>
          {recent.slice(0, WORK_SHOWN).map((w, i) => (
            <ItemRow
              key={w.id}
              first={i === 0}
              icon={workIcon(w.title)}
              title={w.title}
              sub={`${w.location} · ${w.date}`}
              meta={`${w.hours} worked · ${w.incentive} incentive`}
              trailing={<Text style={styles.amount}>{w.amount}</Text>}
              accessibilityLabel={`${w.title}, ${w.location}, ${w.date}, ${w.amount}`}
            />
          ))}
          {recent.length > WORK_SHOWN && (
            <FooterLink label={`Show all ${recent.length} recent jobs`} onPress={p.onOpenWork} />
          )}
        </SectionCard>
      )}

      <SectionCard
        title="Education"
        padded={!education.length}
        actions={[
          education.length
            ? { icon: PATHS.pencil, label: "Edit education", onPress: () => p.onEditProfile("Education") }
            : { icon: PATHS.plus, label: "Add education", onPress: () => p.onEditProfile("Education") },
        ]}
      >
        {education.length ? (
          education.map((ent, i) => {
            const sum = educationSummary(ent);
            return (
              <ItemRow
                key={ent.id}
                first={i === 0}
                icon={ent.stream && /electric/i.test(ent.stream) ? PATHS.bolt : PATHS.cap}
                title={sum.title}
                sub={sum.sub || undefined}
                meta={sum.meta || undefined}
                trailing={
                  ent.certificateVerified ? (
                    <InfoChip label="Verified" tone="solid" icon={PATHS.checkSm} iconViewBox="0 0 12 12" />
                  ) : undefined
                }
              />
            );
          })
        ) : (
          <Text style={styles.prompt}>Add your qualifications and anything you&apos;re studying now.</Text>
        )}
      </SectionCard>

      <SectionCard
        title="Skills"
        padded={!profile.skills}
        actions={[
          profile.skills
            ? { icon: PATHS.pencil, label: "Edit skills", onPress: p.onOpenSkills }
            : { icon: PATHS.plus, label: "Add skills", onPress: p.onOpenSkills },
        ]}
      >
        {profile.skills ? (
          <>
            <ItemRow
              first
              icon={PATHS.wrench}
              title={`${profile.skills.trade} · ${profile.skills.years} yr${profile.skills.years === 1 ? "" : "s"}`}
              sub={profile.skills.skills.join(", ") || undefined}
              meta={[
                profile.skills.languages.length && `Speaks ${profile.skills.languages.join(", ")}`,
                `Tools: ${profile.skills.tools}`,
              ]
                .filter(Boolean)
                .join(" · ")}
            />
            {profile.skills.history.map((h) => (
              <ItemRow
                key={`${h.role}-${h.org}-${h.from}`}
                icon={PATHS.briefcase}
                title={h.role}
                sub={h.org}
                meta={`${h.from} – ${h.current ? "Present" : (h.to ?? "")}`}
              />
            ))}
          </>
        ) : (
          <View style={styles.emptyBody}>
            <Text style={styles.prompt}>
              Add your trade, years of experience, languages and the tools you own. It helps
              match you to the right jobs.
            </Text>
            <SoftButton label="Add skills" icon={PATHS.plus} height={42} onPress={p.onOpenSkills} />
          </View>
        )}
      </SectionCard>

      <SectionCard
        title="Documents"
        sub={docs.sub}
        padded={false}
        actions={[{ icon: PATHS.plus, label: "Add a document", onPress: p.onOpenDocuments }]}
      >
        {profile.documents.slice(0, DOCS_SHOWN).map((d, i) => (
          <ItemRow
            key={d.id}
            first={i === 0}
            tile={44}
            icon={DOC_ICON[d.icon]}
            title={d.name}
            sub={maskDocNumber(d) || undefined}
            trailing={<DocChip doc={d} />}
            onPress={p.onOpenDocuments}
          />
        ))}
        {!profile.documents.length ? (
          <View style={styles.docsEmpty}>
            <Text style={styles.prompt}>
              Add your Aadhaar, PAN and other documents. Upload or capture the front and back of each.
            </Text>
            <SoftButton label="Add document" icon={PATHS.plus} height={42} onPress={p.onOpenDocuments} />
          </View>
        ) : null}
        {profile.documents.length > DOCS_SHOWN && (
          <FooterLink label={`Show all ${profile.documents.length} documents`} onPress={p.onOpenDocuments} />
        )}
      </SectionCard>

      <SectionCard
        title="Personal details"
        padded={false}
        actions={[{ icon: PATHS.pencil, label: "Edit personal details", onPress: () => p.onEditProfile("Personal") }]}
      >
        <View style={styles.details}>
          <Detail icon={PATHS.phone} label="Phone" value={profile.personal.phone} />
          <Detail icon={PATHS.mail} label="Email" value={profile.personal.email} />
          <Detail
            icon={PATHS.user}
            label="Date of birth · Gender"
            value={[profile.personal.dob, profile.personal.gender].filter(Boolean).join(" · ")}
          />
          <Detail
            icon={PATHS.pin}
            label="Address"
            value={[profile.address.line, profile.address.city, `${profile.address.state} ${profile.address.pin}`.trim()]
              .filter(Boolean)
              .join(", ")}
          />
        </View>
      </SectionCard>

      <SectionCard
        title="Payouts"
        sub={payoutSub}
        padded={false}
        actions={[{ icon: PATHS.pencil, label: "Manage bank details", onPress: p.onOpenBank }]}
      >
        {bank.accounts.map((a, i) => (
          <ItemRow
            key={a.id}
            first={i === 0}
            tile={44}
            icon={PATHS.bank}
            title={a.bankName ?? "Bank account"}
            sub={accountLine(a)}
            trailing={
              a.status === "review" ? (
                <InfoChip label="Under review" tone="awaiting" />
              ) : bank.defaultAccountId === a.id ? (
                <InfoChip label="Default" tone="solid" />
              ) : (
                <InfoChip label="Verified" />
              )
            }
            onPress={p.onOpenBank}
          />
        ))}
        {!bank.accounts.length ? (
          <Text style={[styles.prompt, styles.emptyPad]}>No bank account added yet.</Text>
        ) : null}
      </SectionCard>

      {missingEmergency && (
        <SectionCard
          title="Emergency contact"
          sub="Someone we can call if you're unreachable on a job."
          actions={[{ icon: PATHS.plus, label: "Add emergency contact", onPress: () => p.onAddMissing("emergency") }]}
        />
      )}
    </ScrollView>
  );
}

function DocChip({ doc: d }: { doc: DocumentItem }) {
  return d.status === "verified" ? (
    <InfoChip label="Verified" tone="solid" icon={PATHS.checkSm} iconViewBox="0 0 12 12" />
  ) : (
    <InfoChip label="Under review" tone="awaiting" />
  );
}

function Detail({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={styles.detail} accessible accessibilityLabel={`${label}: ${value || "not added"}`}>
      <View style={styles.detailIcon}>
        <Icon d={icon} size={20} color={C.tagText} strokeWidth={1.8} />
      </View>
      <View style={styles.flex}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue}>{value || "Not added"}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1, minWidth: 0 },
  top: { flexDirection: "row", alignItems: "center", columnGap: 8, paddingHorizontal: 20, minHeight: 44 },
  back: { width: 44, height: 44, marginLeft: -12, alignItems: "center", justifyContent: "center" },
  h1: { ...font("700", 26, C.ink, 32), letterSpacing: -0.3 },
  stats: { paddingHorizontal: 8, paddingBottom: 6 },
  about: font("400", 14, C.ink, 21),
  prompt: font("400", 14, C.body, 20),
  emptyBody: { rowGap: 12 },
  docsEmpty: { rowGap: 12, paddingHorizontal: 18, paddingBottom: 18 },
  emptyPad: { paddingHorizontal: 18, paddingBottom: 18 },
  amount: font("700", 14, C.violet),
  details: { paddingBottom: 8 },
  detail: { flexDirection: "row", alignItems: "flex-start", columnGap: 14, paddingVertical: 10, paddingHorizontal: 18 },
  detailIcon: { paddingTop: 2 },
  detailLabel: font("400", 12.5, C.sub, 16),
  detailValue: { ...font("400", 14.5, C.ink, 20), marginTop: 2 },
  pressed: { opacity: 0.75 },
});
