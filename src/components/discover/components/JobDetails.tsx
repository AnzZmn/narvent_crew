import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Panel from "./Panel";
import InfoChip from "./InfoChip";
import StatStrip from "./StatStrip";
import DetailRow from "./DetailRow";
import IconTile from "../../ui/IconTile";
import { Icon, PATHS } from "../../ui/icons";
import { TRADE_ICON } from "../tradeIcons";
import { C, font, useGlass } from "../../ui/theme";
import { formatINR, initials, slotCounts } from "../utils/format";
import type { Job } from "../types";

type Props = {
  job: Job;
  distance: string;
  /** Location row press: open directions in the maps app */
  onLocationPress?: () => void;
};

/**
 * Sheet body: basic info, to-do, timing, dress code, do's & don'ts, payout,
 * required documents and the HR contact. The "Chat with HR" button is the
 * sheet's pinned footer (DiscoverFlow). Optional sections hide when empty.
 */
export default function JobDetails({ job, distance, onLocationPress }: Props) {
  const glass = useGlass();
  const slots = slotCounts(job);
  const coordinator = job.procedure === "coordinator";
  const teamName = job.team?.name ?? "team";
  const [locationPressed, setLocationPressed] = useState(false);
  const place = job.area + (job.city ? ", " + job.city : "");
  const chipBg = { backgroundColor: glass ? C.glassTint : C.flatSoft };
  const timing = job.timing
    ? ([
        ["Date", job.timing.date],
        ["Hours", job.timing.hours],
        ["Report by", job.timing.reportBy],
        ["Breaks", job.timing.breaks],
      ].filter(([, v]) => !!v) as [string, string][])
    : [];
  const payout = [
    ["Amount", `${formatINR(job.pay)} ${job.payUnit}`, true],
    ["Expected by", job.payoutDate],
    ["Paid to", job.payoutMethod],
  ].filter(([, v]) => !!v) as [string, string, boolean?][];

  return (
    <View>
      {/* Basic information */}
      <View style={styles.tags}>
        <InfoChip label={job.trade} icon={TRADE_ICON[job.trade]} />
        {coordinator && (
          <InfoChip label="Field coordinator" icon={PATHS.team} tone="violet" />
        )}
        {job.procedure === "audit" && (
          <InfoChip label="Store audit" icon={PATHS.box} tone="violet" />
        )}
        {job.urgent && <InfoChip label="Urgent" tone="danger" />}
      </View>
      <Text style={styles.title} accessibilityRole="header">
        {job.title}
      </Text>
      <Text style={styles.place}>
        {place} · {distance} away
      </Text>

      <Panel style={styles.panel}>
        <StatStrip
          items={[
            { value: formatINR(job.pay), label: job.payUnit, accent: true },
            { value: job.duration, label: "duration" },
            { value: distance, label: "from you" },
          ]}
        />
      </Panel>

      {coordinator && (
        <Section icon={PATHS.team} title="Your role: field coordinator">
          <Panel style={styles.padded}>
            {[
              "Sign in with a selfie when you reach the site.",
              `Scan each ${teamName} member's Narvent QR to mark their attendance.`,
              (job.days?.length ?? 1) > 1
                ? `Attendance for all ${job.days!.length} days stays in your portal.`
                : "The day's attendance stays in your portal.",
            ].map((t, i) => (
              <View key={i} style={[styles.roleRow, i > 0 && styles.div]}>
                <Text style={styles.roleNum}>{i + 1}</Text>
                <Text style={styles.roleText}>{t}</Text>
              </View>
            ))}
          </Panel>
        </Section>
      )}

      {job.procedure === "audit" && job.audit && (
        <Section icon={PATHS.box} title={`How this audit works · ${job.audit.stores.length} stores`}>
          <Panel style={styles.padded}>
            {[
              "Walk into a store and sign in with a selfie. No location check.",
              job.audit.proofRequired
                ? `Do the audit and upload proof${job.audit.proofHint ? `: ${job.audit.proofHint.charAt(0).toLowerCase()}${job.audit.proofHint.slice(1)}` : ""}.`
                : "Do the audit; add proof photos if you have any.",
              "Sign off with a selfie as you leave, then go to the next store.",
              `HR reviews your sign-ins, sign-offs and proof every ${job.audit.reviewEvery} stores.`,
            ].map((t, i) => (
              <View key={i} style={[styles.roleRow, i > 0 && styles.div]}>
                <Text style={styles.roleNum}>{i + 1}</Text>
                <Text style={styles.roleText}>{t}</Text>
              </View>
            ))}
          </Panel>
        </Section>
      )}

      <Section icon={PATHS.briefcase} title="Open slots">
        <Panel style={[styles.padded, styles.slotsPanel]}>
          <View
            style={styles.slotNums}
            accessible
            accessibilityLabel={`Slots: ${slots.filled} of ${slots.total} filled, ${slots.vacant} vacant`}
          >
            <SlotNum value={slots.total} label="Total" />
            <SlotNum value={slots.filled} label="Filled" divider />
            <SlotNum value={slots.vacant} label="Vacant" accent divider />
          </View>
          <View
            style={styles.slotTrack}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            <View
              style={[
                styles.slotFill,
                { width: `${(slots.filled / slots.total) * 100}%` },
              ]}
            />
          </View>
          <Text
            style={[
              styles.slotNote,
              slots.vacant === 0 && styles.slotNoteFull,
              slots.vacant > 0 &&
                slots.vacant / slots.total <= 0.2 &&
                styles.slotNoteFast,
            ]}
          >
            {slots.vacant === 0
              ? `All ${slotWord(slots.total)} filled.`
              : slots.vacant / slots.total <= 0.2
                ? `Filling fast: only ${slots.vacant} of ${slots.total} left.`
                : `${slots.vacant} of ${slotWord(slots.total)} still open.`}
          </Text>
        </Panel>
      </Section>

      <Section icon={PATHS.info} title="About the job">
        <Text style={styles.desc}>{job.description}</Text>
        <View style={styles.chips}>
          {job.requirements.map((r) => (
            <View key={r} style={[styles.chip, chipBg]}>
              <Text style={styles.chipText}>{r}</Text>
            </View>
          ))}
        </View>
      </Section>

      <Panel style={[styles.panel, styles.padded]}>
        <Pressable
          onPress={onLocationPress}
          onPressIn={() => setLocationPressed(true)}
          onPressOut={() => setLocationPressed(false)}
          disabled={!onLocationPress}
          style={locationPressed && styles.pressed}
          accessibilityRole="button"
          accessibilityLabel={`${place}, open in maps`}
          accessibilityHint="Opens directions in your maps app"
        >
          <DetailRow
            leading={
              <IconTile d={PATHS.pin} size={36} iconSize={17} radius={10.8} />
            }
            title={place}
            subtitle="Tap for directions · exact address shared once HR confirms"
            trailing={
              onLocationPress ? (
                <Icon
                  d={PATHS.chevronRight}
                  size={16}
                  color={C.sub}
                  strokeWidth={1.8}
                />
              ) : null
            }
          />
        </Pressable>
      </Panel>

      {!!job.todo?.length && (
        <Section icon={PATHS.list} title="What you'll do">
          <Panel style={styles.padded}>
            {job.todo.map((step, i) => (
              <View key={i} style={[styles.line, i > 0 && styles.div]}>
                <View style={styles.step}>
                  <Text style={styles.stepText}>{i + 1}</Text>
                </View>
                <Text style={styles.lineText}>{step}</Text>
              </View>
            ))}
          </Panel>
        </Section>
      )}

      {timing.length > 0 && (
        <Section icon={PATHS.clock} title="Timing">
          <KeyValues rows={timing} />
        </Section>
      )}

      {!!job.dressCode?.length && (
        <Section icon={PATHS.user} title="Dress code">
          <View style={[styles.chips, styles.chipsTop]}>
            {job.dressCode.map((d) => (
              <View key={d} style={[styles.chip, chipBg]}>
                <Text style={styles.chipText}>{d}</Text>
              </View>
            ))}
          </View>
        </Section>
      )}

      {(!!job.dos?.length || !!job.donts?.length) && (
        <Section icon={PATHS.shield} title="Do's and don'ts">
          <Panel style={styles.padded}>
            {!!job.dos?.length && (
              <RuleGroup
                label="Do's"
                items={job.dos}
                icon={PATHS.check}
                color={C.paidText}
              />
            )}
            {!!job.donts?.length && (
              <RuleGroup
                label="Don'ts"
                items={job.donts}
                icon={PATHS.close}
                color={C.dangerText}
                divider={!!job.dos?.length}
              />
            )}
          </Panel>
        </Section>
      )}

      <Section icon={PATHS.wallet} title="Payout">
        <KeyValues rows={payout} />
      </Section>

      {!!job.documents?.length && (
        <Section icon={PATHS.doc} title="Required documents">
          <Panel style={styles.padded}>
            {job.documents.map((d, i) => (
              <View key={d} style={[styles.line, i > 0 && styles.div]}>
                <Icon d={PATHS.doc} size={17} color={C.violet} />
                <Text style={styles.lineText}>{d}</Text>
              </View>
            ))}
          </Panel>
          <Text style={styles.hint}>
            Carry the originals on the day. HR may ask for a photo on WhatsApp.
          </Text>
        </Section>
      )}

      {job.hr && (
        <Section icon={PATHS.chat} title="Interested?">
          <Text style={styles.desc}>
            Chat with HR on WhatsApp to confirm your spot, ask questions or
            share your documents.
          </Text>
          <Panel style={[styles.panel, styles.padded]}>
            <DetailRow
              leading={
                <View style={[styles.avatar, chipBg]}>
                  <Text style={styles.hrInitials}>{initials(job.hr.name)}</Text>
                </View>
              }
              title={job.hr.name}
              subtitle="Replies on WhatsApp"
            />
          </Panel>
        </Section>
      )}
    </View>
  );
}

/** "1 slot" / "50 slots" */
const slotWord = (n: number) => `${n} ${n === 1 ? "slot" : "slots"}`;

function SlotNum({
  value,
  label,
  accent,
  divider,
}: {
  value: number;
  label: string;
  accent?: boolean;
  divider?: boolean;
}) {
  return (
    <View style={[styles.slotNum, divider && styles.slotDiv]}>
      <Text style={accent ? styles.slotValueAccent : styles.slotValue}>
        {value}
      </Text>
      <Text style={styles.slotLabel}>{label}</Text>
    </View>
  );
}

function Section({
  icon,
  title,
  children,
}: {
  icon: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHead}>
        <Icon d={icon} size={16} color={C.violet} strokeWidth={1.8} />
        <Text style={styles.h} accessibilityRole="header">
          {title}
        </Text>
      </View>
      {children}
    </View>
  );
}

function KeyValues({ rows }: { rows: [string, string, boolean?][] }) {
  return (
    <Panel style={styles.padded}>
      {rows.map(([k, v, accent], i) => (
        <View key={k} style={[styles.kv, i > 0 && styles.div]}>
          <Text style={styles.k}>{k}</Text>
          <Text style={accent ? styles.vAccent : styles.v}>{v}</Text>
        </View>
      ))}
    </Panel>
  );
}

function RuleGroup({
  label,
  items,
  icon,
  color,
  divider,
}: {
  label: string;
  items: string[];
  icon: string;
  color: string;
  divider?: boolean;
}) {
  return (
    <View style={[styles.group, divider && styles.div]}>
      <Text style={[styles.groupLabel, { color }]}>{label}</Text>
      {items.map((t) => (
        <View key={t} style={styles.rule}>
          <View style={styles.ruleIcon}>
            <Icon d={icon} size={15} color={color} strokeWidth={2.2} />
          </View>
          <Text style={styles.lineText}>{t}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  title: { ...font("700", 21, C.ink, 26), letterSpacing: -0.4, marginTop: 10 },
  place: { ...font("400", 12, C.sub), marginTop: 4 },
  panel: { marginTop: 14 },
  padded: { paddingHorizontal: 14 },

  section: { marginTop: 22 },
  sectionHead: {
    flexDirection: "row",
    alignItems: "center",
    columnGap: 7,
    marginBottom: 8,
  },
  h: font("700", 13.5, C.ink),
  desc: font("400", 12.5, C.body, 19),
  roleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    columnGap: 10,
    paddingVertical: 11,
  },
  roleNum: {
    width: 20,
    height: 20,
    borderRadius: 10,
    overflow: "hidden",
    textAlign: "center",
    backgroundColor: C.chipBg,
    ...font("700", 11, C.tagText, 20),
  },
  roleText: { ...font("400", 12.5, C.body, 19), flex: 1 },
  hint: { ...font("400", 11, C.sub, 15), marginTop: 8 },

  slotsPanel: { paddingVertical: 12, rowGap: 12 },
  slotNums: { flexDirection: "row" },
  slotNum: { flex: 1, alignItems: "center" },
  slotDiv: { borderLeftWidth: 1, borderLeftColor: C.hair },
  slotValue: font("700", 18, C.ink),
  slotValueAccent: font("700", 18, C.violet),
  slotLabel: { ...font("400", 11, C.sub), marginTop: 2 },
  slotTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: C.track,
    overflow: "hidden",
  },
  slotFill: { height: 8, borderRadius: 4, backgroundColor: C.violet },
  slotNote: font("500", 12, C.body),
  slotNoteFast: { color: C.dangerText },
  slotNoteFull: { color: C.sub },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 12 },
  chipsTop: { marginTop: 0 },
  chip: {
    height: 26,
    paddingHorizontal: 10,
    borderRadius: 13,
    justifyContent: "center",
  },
  chipText: font("500", 11, C.body),

  line: {
    flexDirection: "row",
    alignItems: "center",
    columnGap: 12,
    paddingVertical: 12,
  },
  lineText: { ...font("400", 12.5, C.body, 18), flex: 1 },
  div: { borderTopWidth: 1, borderTopColor: C.hair },
  step: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: C.chipBg,
  },
  stepText: font("700", 11, C.tagText),

  kv: {
    flexDirection: "row",
    justifyContent: "space-between",
    columnGap: 12,
    paddingVertical: 12,
  },
  k: font("400", 12, C.sub),
  v: { ...font("500", 12.5, C.ink), flexShrink: 1, textAlign: "right" },
  vAccent: {
    ...font("700", 12.5, C.violet),
    flexShrink: 1,
    textAlign: "right",
  },

  group: { paddingVertical: 12, rowGap: 8 },
  groupLabel: font("700", 11.5),
  rule: { flexDirection: "row", alignItems: "flex-start", columnGap: 10 },
  ruleIcon: { marginTop: 1.5 },

  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  hrInitials: font("700", 12.5, C.tagText),
  pressed: { opacity: 0.6 },
});
