import { useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import Card from "./Card";
import PrimaryButton from "../../ui/PrimaryButton";
import SoftButton from "../../discover/components/SoftButton";
import { IconButton } from "./SectionCard";
import GradientFill from "../../ui/GradientFill";
import { Icon, PATHS } from "../../ui/icons";
import { C, MONO, font } from "../../ui/theme";

type Props = {
  name: string;
  initials: string;
  photoUri?: string;
  verified: boolean;
  headline: string;
  location: string;
  rating: number;
  jobs: number;
  nuId: string;
  onCopyId: () => void;
  onEditPhoto?: () => void;
  onEditProfile: () => void;
  onAddSection: () => void;
};

const AVATAR = 108;

/**
 * Profile intro (LinkedIn-style): indigo-to-magenta cover band, photo overlapping it, name + verified,
 * headline, location, rating · jobs, Id (tap to copy), Edit profile / Add section.
 */
export default function ProfileIntro(p: Props) {
  const [camPressed, setCamPressed] = useState(false);
  const [idPressed, setIdPressed] = useState(false);
  return (
    <Card radius={20} style={styles.card}>
      <View style={styles.cover}>
        <GradientFill
          colors={[C.coverFrom, C.coverMid, C.coverTo]}
          stops={[0, 0.5, 1]}
          from={[1, 0]}
          to={[0, 1]}
        />
        {/* decorative rings */}
        <View pointerEvents="none" style={[styles.ring, styles.ringBig]} />
        <View pointerEvents="none" style={[styles.ring, styles.ringSmall]} />
        <IconButton
          icon={PATHS.pencil}
          label="Edit profile"
          onPress={p.onEditProfile}
          color={C.white}
          size={18}
          style={styles.coverEdit}
        />
      </View>
      <View style={styles.body}>
        <View style={styles.avatarWrap}>
          {p.photoUri ? (
            <Image
              source={{ uri: p.photoUri }}
              style={styles.avatar}
              accessibilityLabel={`${p.name}'s photo`}
            />
          ) : (
            <View style={[styles.avatar, styles.initials]}>
              <Text style={styles.initialsText}>{p.initials}</Text>
            </View>
          )}
          {p.onEditPhoto && (
            <Pressable
              onPress={p.onEditPhoto}
              onPressIn={() => setCamPressed(true)}
              onPressOut={() => setCamPressed(false)}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel={p.photoUri ? "Change profile photo" : "Add profile photo"}
              style={[styles.cam, camPressed && styles.pressed]}
            >
              <Icon d={PATHS.camera} size={15} color={C.white} strokeWidth={2} />
            </Pressable>
          )}
        </View>

        <View style={styles.nameRow}>
          <Text style={styles.name} accessibilityRole="header">
            {p.name}
          </Text>
          {p.verified && (
            <View style={styles.tick} accessible accessibilityLabel="Verified">
              <Icon d={PATHS.check} size={13} color={C.white} strokeWidth={3} />
            </View>
          )}
        </View>
        <Text style={styles.headline}>{p.headline}</Text>
        {p.location ? <Text style={styles.location}>{p.location}</Text> : null}

        <View
          style={styles.meta}
          accessible
          accessibilityLabel={`${p.rating.toFixed(1)} rating, ${p.jobs} jobs on Narvent`}
        >
          <Icon d={PATHS.star} size={15} color={C.star} fill />
          <Text style={styles.metaStrong}>{p.rating.toFixed(1)}</Text>
          <Text style={styles.metaText}>rating ·</Text>
          <Text style={styles.metaStrong}>{p.jobs}</Text>
          <Text style={styles.metaText}>jobs on Narvent</Text>
        </View>

        <Pressable
          onPress={p.onCopyId}
          onPressIn={() => setIdPressed(true)}
          onPressOut={() => setIdPressed(false)}
          accessibilityRole="button"
          accessibilityLabel={`Id ${p.nuId.split("").join(" ")}`}
          accessibilityHint="Copies your Id"
          style={[styles.idPill, idPressed && styles.pressed]}
        >
          <Text style={styles.idText}>Id {p.nuId}</Text>
          <Icon d={PATHS.copy} size={13} color={C.tagText} strokeWidth={2} />
        </Pressable>

        <View style={styles.actions}>
          <PrimaryButton
            label="Edit profile"
            height={44}
            fontSize={14}
            onPress={p.onEditProfile}
            style={styles.flex}
          />
          <SoftButton
            label="Add section"
            icon={PATHS.plus}
            height={44}
            onPress={p.onAddSection}
            style={styles.flex}
          />
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: 12, overflow: "hidden" },
  flex: { flex: 1 },
  cover: {
    height: 92,
    backgroundColor: C.coverMid,
    borderTopLeftRadius: 19,
    borderTopRightRadius: 19,
    overflow: "hidden",
  },
  ring: {
    position: "absolute",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.16)",
  },
  ringBig: { width: 180, height: 180, borderRadius: 90, right: -40, top: -96 },
  ringSmall: { width: 96, height: 96, borderRadius: 48, right: 90, top: 38 },
  coverEdit: {
    position: "absolute",
    right: 10,
    top: 10,
    backgroundColor: "rgba(255,255,255,0.18)",
  },
  body: { paddingHorizontal: 18, paddingBottom: 18 },
  avatarWrap: {
    width: AVATAR,
    height: AVATAR,
    marginTop: -AVATAR / 2,
    marginBottom: 10,
  },
  avatar: {
    width: AVATAR,
    height: AVATAR,
    borderRadius: AVATAR / 2,
    borderWidth: 4,
    borderColor: C.white,
  },
  initials: {
    backgroundColor: C.chipBg,
    alignItems: "center",
    justifyContent: "center",
  },
  initialsText: font("700", 36, C.tagText),
  cam: {
    position: "absolute",
    right: 0,
    bottom: 2,
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 3,
    borderColor: C.white,
    backgroundColor: C.violet,
    alignItems: "center",
    justifyContent: "center",
  },
  nameRow: { flexDirection: "row", alignItems: "center", columnGap: 8 },
  name: { ...font("700", 22, C.ink, 28), flexShrink: 1 },
  tick: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: C.violet,
    alignItems: "center",
    justifyContent: "center",
  },
  headline: { ...font("400", 15, C.body, 21), marginTop: 4 },
  location: { ...font("400", 13, C.sub, 18), marginTop: 4 },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    columnGap: 5,
    marginTop: 8,
    flexWrap: "wrap",
  },
  metaStrong: font("600", 13, C.ink),
  metaText: font("400", 13, C.body),
  idPill: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    columnGap: 6,
    height: 30,
    paddingHorizontal: 12,
    borderRadius: 15,
    backgroundColor: C.chipBg,
    marginTop: 12,
  },
  idText: { ...font("500", 12, C.tagText), fontFamily: MONO },
  actions: { flexDirection: "row", columnGap: 8, marginTop: 16 },
  pressed: { opacity: 0.75 },
});
