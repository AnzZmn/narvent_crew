import { useEffect, useRef, useState } from "react";
import {
  Animated,
  BackHandler,
  Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ScreenBackground from "../ui/ScreenBackground";
import SettingsRow from "./components/SettingsRow";
import { BackArrow, Icon, PATHS } from "../ui/icons";
import SettingsDetail from "./SettingsDetail";
import { SETTINGS_ROWS, samplePages } from "./pages";
import {
  C,
  DETAIL_MS,
  font,
  GLASS_BG,
  useGlass,
  Variant,
  VariantContext,
} from "../ui/theme";
import type { SettingsPage, SettingsPageId } from "./types";

export type SettingsProps = {
  onBack: () => void;
  pages?: Partial<Record<SettingsPageId, SettingsPage>>;
  /** return true to handle a row yourself instead of opening its built-in page */
  onOpenPage?: (id: SettingsPageId) => boolean | void;
  onSave?: (id: SettingsPageId, values: Record<string, string>) => void;
  notificationsOn?: boolean;
  onToggleNotifications?: (on: boolean) => void;
  onLogout?: () => void;
  version?: string;
  logo?: { mark: any; wordmark: any };
  variant?: Variant;
  /** false while the carousel is closed → resets to the list and disables the Android back handler */
  active?: boolean;
  /** true while a detail page is open */
  onPageChange?: (open: boolean) => void;
};

export default function Settings(props: SettingsProps) {
  const { variant } = props;
  const body = <SettingsBody {...props} />;
  return variant ? (
    <VariantContext.Provider value={variant}>{body}</VariantContext.Provider>
  ) : (
    body
  );
}

/** Screen gutter for the list layout (wider than the shared GAP). */
const SIDE = 20;

function SettingsBody({
  onBack,
  pages,
  onOpenPage,
  onSave,
  notificationsOn,
  onToggleNotifications,
  onLogout,
  version = "1.0.0",
  logo,
  active = true,
  onPageChange,
}: SettingsProps) {
  const glass = useGlass();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const all = { ...samplePages, ...pages };
  const [page, setPage] = useState<SettingsPageId | null>(null);
  const [shown, setShown] = useState<SettingsPageId | null>(null);
  const [notifLocal, setNotifLocal] = useState(true);
  const [backPressed, setBackPressed] = useState(false);
  const [logoutPressed, setLogoutPressed] = useState(false);
  const notif = notificationsOn ?? notifLocal;
  const x = useRef(new Animated.Value(0)).current;

  const open = (id: SettingsPageId) => {
    if (onOpenPage?.(id) === true) return;
    setShown(id);
    setPage(id);
  };
  const close = () => setPage(null);

  useEffect(() => {
    onPageChange?.(!!page);
    if (page) x.setValue(1);
    Animated.timing(x, {
      toValue: page ? 0 : 1,
      duration: DETAIL_MS,
      easing: Easing.bezier(0.22, 0.8, 0.26, 1),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished && !page) setShown(null);
    });
  }, [page]); // eslint-disable-line react-hooks/exhaustive-deps

  // carousel closed → drop back to the list
  useEffect(() => {
    if (!active) {
      setPage(null);
      setShown(null);
    }
  }, [active]);

  // Android hardware back: detail → list → home
  useEffect(() => {
    if (!active) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (page) close();
      else onBack();
      return true;
    });
    return () => sub.remove();
  }, [active, page, onBack]);

  const toggleNotif = () => {
    const next = !notif;
    if (notificationsOn === undefined) setNotifLocal(next);
    onToggleNotifications?.(next);
  };

  return (
    <View style={StyleSheet.absoluteFill}>
      {glass ? (
        <ScreenBackground gradient={GLASS_BG} />
      ) : (
        <View style={[StyleSheet.absoluteFill, styles.flatBg]} />
      )}
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 28 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          onPress={onBack}
          onPressIn={() => setBackPressed(true)}
          onPressOut={() => setBackPressed(false)}
          hitSlop={8}
          style={[styles.back, backPressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Back to Home"
        >
          <BackArrow />
        </Pressable>

        <View style={styles.titleBlock}>
          <Text style={styles.title} accessibilityRole="header">
            Settings
          </Text>
          <Text style={styles.subtitle}>Manage your preferences</Text>
        </View>

        <View style={styles.rule} />

        {SETTINGS_ROWS.map((r) => (
          <SettingsRow
            key={r.id}
            icon={r.icon}
            label={r.label}
            sub={r.sub}
            tile={r.tile}
            ink={r.ink}
            onPress={() => open(r.id)}
          />
        ))}

        <Pressable
          onPress={onLogout}
          onPressIn={() => setLogoutPressed(true)}
          onPressOut={() => setLogoutPressed(false)}
          style={[styles.logout, logoutPressed && styles.pressed]}
          accessibilityRole="button"
        >
          <Icon d={PATHS.logout} size={20} color={C.dangerText} strokeWidth={1.8} />
          <Text style={styles.logoutText}>Log out</Text>
        </Pressable>

        <View style={styles.footer}>
          <Text style={styles.brand}>NARVENT</Text>
          <Text style={styles.version}>{`Worker App · Version ${version}`}</Text>
        </View>
      </ScrollView>

      {shown && (
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            {
              transform: [
                {
                  translateX: x.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, width],
                  }),
                },
              ],
            },
          ]}
        >
          <SettingsDetail
            id={shown}
            page={all[shown]}
            onBack={close}
            onSave={onSave}
            logo={logo}
            notificationsOn={notif}
            onToggleNotifications={toggleNotif}
          />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flatBg: { backgroundColor: C.white },
  content: { flexGrow: 1, paddingHorizontal: SIDE },
  pressed: { opacity: 0.6 },
  back: {
    width: 44,
    height: 44,
    marginLeft: -10,
    alignItems: "center",
    justifyContent: "center",
  },
  titleBlock: { marginTop: 10, gap: 6 },
  title: { ...font("700", 30, C.ink, 36), letterSpacing: -0.4 },
  subtitle: font("400", 15, C.sub, 20),
  rule: {
    marginTop: 22,
    height: StyleSheet.hairlineWidth,
    backgroundColor: "rgba(14,14,20,0.16)",
  },
  logout: {
    marginTop: 22,
    height: 52,
    borderRadius: 26,
    borderWidth: 1.5,
    borderColor: C.dangerBorder,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  logoutText: font("600", 15, C.dangerText),
  footer: {
    marginTop: "auto",
    paddingTop: 28,
    alignItems: "center",
    gap: 6,
  },
  brand: { ...font("600", 15, C.body), letterSpacing: 3 },
  version: font("400", 13, C.sub, 17),
});
