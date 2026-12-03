import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Alert, Linking, StyleSheet, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import TabBar, { Tab, TAB_BAR_HEIGHT } from "../ui/tabbar/TabBar";
import ProfileScreen from "./ProfileScreen";
import EditProfilePage from "./pages/EditProfilePage";
import AddSectionPage, { AddSectionItem } from "./pages/AddSectionPage";
import WorkHistoryPage from "./pages/WorkHistoryPage";
import PhotoSheet, { PhotoChoice } from "./components/PhotoSheet";
import { MISSING_ICON } from "./components/SuggestedCard";
import { EditTab } from "./profileRows";
import { PATHS } from "../ui/icons";
import { DOCUMENT_TYPES } from "./catalog";
import BankPage from "./pages/BankPage";
import DocumentsPage from "./pages/DocumentsPage";
import SkillsPage from "./pages/SkillsPage";
import ScreenBackground from "../ui/ScreenBackground";
import SlidePage from "./components/SlidePage";
import Toast from "../ui/Toast";
import { Variant, VariantContext } from "../ui/theme";
import {
  DEMO_REMOVAL_OTP,
  PhotoPermissionError,
  ProfileServices,
  defaultServices,
} from "./services/profileServices";
import { sampleProfile } from "./sampleData";
import {
  BankDetails,
  DocumentItem,
  DocumentUpload,
  EditDraft,
  ProfileData,
  ProfileWork,
  SkillsData,
} from "./types";

/** "+91 91234 56789" → "+91 ••••• 56789" */
const maskPhone = (phone: string) => {
  const d = phone.replace(/\D/g, "");
  return d.length >= 10 ? `+${d.slice(0, d.length - 10) || "91"} ••••• ${d.slice(-5)}` : undefined;
};

type Page = "skills" | "bank" | "documents" | "edit" | "add" | "work" | null;
type MaybeAsync<T> = (v: T) => Promise<void> | void;

export type ProfileFlowProps = {
  /** defaults to the mockup data */
  data?: ProfileData;
  /** force 'glass' or 'flat'; default is glass on iOS, flat on Android */
  variant?: Variant;
  /** true when the (tabs) layout draws the tab bar (the app does). Otherwise draws the Discover TabBar. */
  hideTabBar?: boolean;
  /** true while a page or sheet covers the profile, so the layout can hide its tab bar */
  onOverlayChange?: (open: boolean) => void;
  onTabChange?: (tab: Tab) => void;
  onBack?: () => void;
  /** IFSC lookup, photo pickers, bank-removal OTP. Missing keys fall back to defaults/mocks. */
  services?: Partial<ProfileServices>;
  /** Persist. Throw to show "Couldn't save" and keep the local state unchanged. */
  onSaveProfile?: MaybeAsync<EditDraft>;
  onSaveSkills?: MaybeAsync<SkillsData>;
  onSaveBank?: MaybeAsync<BankDetails>;
  /** A document was added or replaced: upload it. It shows "Under review" until verified. */
  onUploadDocument?: MaybeAsync<DocumentUpload>;
  /** A document still under review was deleted (verified ones can't be). */
  onDeleteDocument?: MaybeAsync<string>;
  /** "Add" in Profile completion, for ids other than "skills" (photo, emergency…) */
  onAddMissing?: (id: string) => void;
  /** replaces the built-in photo sheet (camera / gallery / remove) */
  onEditPhoto?: () => void;
  /**
   * Save a new profile photo (local file uri) or its removal (null). Upload it, then resolve;
   * throw to show "Couldn't save" and keep the old photo.
   */
  onSavePhoto?: MaybeAsync<string | null>;
  /** default copies with expo-clipboard */
  onCopyId?: (nuId: string) => void;
  /** Narvent work for "Your work" and "Work on Narvent" */
  work?: ProfileWork;
};

/**
 * LinkedIn-style Profile + Edit profile, Add to profile, Work on Narvent, Skills, Bank and
 * Documents pages + toast. No navigation library needed.
 */
export default function ProfileFlow(props: ProfileFlowProps) {
  const {
    data = sampleProfile,
    variant,
    hideTabBar = false,
    onOverlayChange,
    onTabChange,
  } = props;
  const insets = useSafeAreaInsets();
  const services = useMemo(
    () => ({ ...defaultServices, ...props.services }),
    [props.services],
  );

  const [profile, setProfile] = useState(data);
  useEffect(() => setProfile(data), [data]);

  const [page, setPage] = useState<Page>(null);
  const [editTab, setEditTab] = useState<EditTab>("About");
  /** document type to open straight in the upload sheet (from "Add to profile") */
  const [docStart, setDocStart] = useState<string | undefined>(undefined);
  const openDocuments = (startWith?: string) => {
    setDocStart(startWith);
    setPage("documents");
  };
  const [photoOpen, setPhotoOpen] = useState(false);
  const [photoBusy, setPhotoBusy] = useState<PhotoChoice | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const flash = useCallback((msg: string) => {
    setToast(msg);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 1600);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    onOverlayChange?.(page !== null || photoOpen);
  }, [page, photoOpen, onOverlayChange]);

  /** run the save callback; update local state + toast only if it succeeds */
  const persist = async <T,>(
    fn: MaybeAsync<T> | undefined,
    value: T,
    apply: () => void,
    ok: string,
  ) => {
    try {
      await fn?.(value);
      apply();
      flash(ok);
      return true;
    } catch {
      flash("Couldn’t save. Try again.");
      return false;
    }
  };
  const dropMissing =
    (id: string) =>
    (p: ProfileData): ProfileData => ({
      ...p,
      completion: {
        ...p.completion,
        missing: p.completion.missing.filter((m) => m.id !== id),
      },
    });

  const openEdit = (tab: EditTab = "About") => {
    setEditTab(tab);
    setPage("edit");
  };
  const saveProfile = async (d: EditDraft) => {
    const ok = await persist(
      props.onSaveProfile,
      d,
      () =>
        setProfile((p) => {
          const next = {
            ...p,
            about: d.about || undefined,
            personal: d.personal,
            address: d.address,
            education: d.education,
          };
          return d.about ? dropMissing("about")(next) : next;
        }),
      "Profile saved",
    );
    if (ok) setPage(null);
    return ok;
  };

  const closePage = useCallback(() => setPage(null), []);

  // Profile photo: the built-in sheet unless the app passes onEditPhoto
  const editPhoto = props.onEditPhoto ?? (() => setPhotoOpen(true));
  const closePhoto = useCallback(() => setPhotoOpen(false), []);
  const choosePhoto = async (choice: PhotoChoice) => {
    if (photoBusy) return;
    setPhotoBusy(choice);
    try {
      const uri =
        choice === "remove" ? null : await services.pickProfilePhoto(choice);
      if (choice !== "remove" && !uri) return; // cancelled in the picker
      const ok = await persist(
        props.onSavePhoto,
        uri,
        () =>
          setProfile((p) => {
            const next = { ...p, photoUri: uri ?? undefined };
            return uri ? dropMissing("photo")(next) : next;
          }),
        uri ? "Profile photo updated" : "Profile photo removed",
      );
      if (ok) setPhotoOpen(false);
    } catch (e) {
      if (e instanceof PhotoPermissionError) {
        const what = e.source === "camera" ? "camera" : "photos";
        Alert.alert(
          e.source === "camera" ? "Camera needed" : "Photos access needed",
          `Allow ${what} access for Narvent to set your profile photo.`,
          e.canAskAgain
            ? [{ text: "OK" }]
            : [
                { text: "Cancel", style: "cancel" },
                { text: "Open Settings", onPress: () => Linking.openSettings() },
              ],
        );
      } else {
        flash("Couldn’t open the photo picker");
      }
    } finally {
      setPhotoBusy(null);
    }
  };

  const addMissing = (id: string) => {
    if (id === "skills") return setPage("skills");
    if (id === "about") return openEdit("About");
    if (id === "photo") return editPhoto();
    if (props.onAddMissing) return props.onAddMissing(id);
    const item = profile.completion.missing.find((m) => m.id === id);
    setProfile(dropMissing(id));
    flash(`${item?.label ?? "Detail"} added`);
  };

  // "Add to profile": the missing pieces, About when empty, and documents not uploaded yet
  const addItems: AddSectionItem[] = [
    ...profile.completion.missing.map((m) => ({
      id: m.id,
      icon: MISSING_ICON[m.id] ?? PATHS.plus,
      name: m.label,
      desc: m.sub,
      onPress: () => addMissing(m.id),
    })),
    ...(!profile.about && !profile.completion.missing.some((m) => m.id === "about")
      ? [
          {
            id: "about",
            icon: PATHS.info,
            name: "About",
            desc: "A short intro clients see first.",
            onPress: () => openEdit("About"),
          },
        ]
      : []),
    ...DOCUMENT_TYPES.filter((t) => !profile.documents.some((d) => d.id === t.id))
      .sort((a, b) => Number(b.required) - Number(a.required))
      .map((t) => ({
        id: `doc-${t.id}`,
        icon: t.icon === "car" ? PATHS.car : t.icon === "card" ? PATHS.card : PATHS.doc,
        name: t.name,
        desc: t.hint,
        onPress: () => openDocuments(t.id),
      })),
  ];

  const copyId = async () => {
    try {
      if (props.onCopyId) props.onCopyId(profile.nuId);
      else await Clipboard.setStringAsync(profile.nuId);
      flash("Id copied");
    } catch {
      flash("Couldn’t copy. Try again.");
    }
  };

  const tabBottom = Math.max(insets.bottom, 10) + 14;

  const content = (
    <View style={styles.root}>
      <ScreenBackground />
      <ProfileScreen
        profile={profile}
        work={props.work}
        onEditProfile={openEdit}
        onAddSection={() => setPage("add")}
        onCopyId={copyId}
        onEditPhoto={editPhoto}
        onAddMissing={addMissing}
        onOpenSkills={() => setPage("skills")}
        onOpenBank={() => setPage("bank")}
        onOpenDocuments={() => openDocuments()}
        onOpenWork={() => setPage("work")}
        onBack={props.onBack}
        bottomSpace={TAB_BAR_HEIGHT + tabBottom + 24}
      />

      <SlidePage open={page === "edit"} onBack={closePage}>
        <EditProfilePage
          initial={{
            about: profile.about ?? "",
            personal: profile.personal,
            address: profile.address,
            education: profile.education,
          }}
          tab={editTab}
          onBack={closePage}
          onSave={saveProfile}
        />
      </SlidePage>

      <SlidePage open={page === "add"} onBack={closePage}>
        <AddSectionPage items={addItems} onBack={closePage} />
      </SlidePage>

      {props.work && (
        <SlidePage open={page === "work"} onBack={closePage}>
          <WorkHistoryPage work={props.work} totalJobs={profile.jobs} onBack={closePage} />
        </SlidePage>
      )}

      <SlidePage open={page === "skills"} onBack={closePage}>
        <SkillsPage
          initial={profile.skills}
          onBack={closePage}
          onSave={(s) =>
            persist(
              props.onSaveSkills,
              s,
              () =>
                setProfile((p) => dropMissing("skills")({ ...p, skills: s })),
              "Skills & experience saved",
            ).then((ok) => ok && closePage())
          }
        />
      </SlidePage>

      <SlidePage open={page === "bank"} onBack={closePage}>
        <BankPage
          bank={profile.bank}
          services={services}
          maskedPhone={maskPhone(profile.personal.phone)}
          // the mock removal OTP accepts one code: show it in dev builds
          demoCode={
            __DEV__ && !props.services?.verifyBankRemovalOtp ? DEMO_REMOVAL_OTP : undefined
          }
          onBack={closePage}
          // each change saves on its own; the page stays open
          onSave={(b, message) =>
            persist(props.onSaveBank, b, () => setProfile((p) => ({ ...p, bank: b })), message)
          }
          // Dev builds only, temporary: stand in for Narvent's team verifying an account. The real
          // status arrives with the profile from the API. The first verified account takes payouts.
          onDevVerify={
            __DEV__
              ? (id) => {
                  setProfile((p) => {
                    const accounts = p.bank.accounts.map((a) =>
                      a.id === id ? { ...a, status: "verified" as const } : a,
                    );
                    const hasDefault = accounts.some(
                      (a) => a.id === p.bank.defaultAccountId && a.status === "verified",
                    );
                    return {
                      ...p,
                      bank: { ...p.bank, accounts, defaultAccountId: hasDefault ? p.bank.defaultAccountId : id },
                    };
                  });
                  flash("Bank account verified");
                }
              : undefined
          }
        />
      </SlidePage>

      <SlidePage open={page === "documents"} onBack={closePage}>
        <DocumentsPage
          documents={profile.documents}
          services={services}
          startWith={docStart}
          onBack={closePage}
          onSubmit={async (u) => {
            const type = DOCUMENT_TYPES.find((t) => t.id === u.id);
            const prev = profile.documents.find((d) => d.id === u.id);
            if (!type || prev?.status === "verified") return; // verified documents are locked
            const doc: DocumentItem = {
              ...type,
              number: u.number,
              expiry: u.expiry,
              frontUri: u.frontUri,
              backUri: u.backUri,
              status: "review",
              submittedAt: new Date().toISOString(),
            };
            const ok = await persist(
              props.onUploadDocument,
              u,
              () =>
                setProfile((p) => ({
                  ...p,
                  // added, or replaces the one under review (keeps its place in the list)
                  documents: p.documents.some((d) => d.id === u.id)
                    ? p.documents.map((d) => (d.id === u.id ? doc : d))
                    : [...p.documents, doc],
                })),
              `${type.name} submitted · Under review`,
            );
            if (!ok) throw new Error("upload failed"); // keeps the sheet open
          }}
          onDelete={async (id) => {
            const d = profile.documents.find((x) => x.id === id);
            if (!d || d.status === "verified") return;
            await persist(
              props.onDeleteDocument,
              id,
              () => setProfile((p) => ({ ...p, documents: p.documents.filter((x) => x.id !== id) })),
              `${d.name} deleted`,
            );
          }}
          // Dev builds only, temporary: stand in for the backend team approving a document.
          // The real status arrives with the profile from the API.
          onDevVerify={
            __DEV__
              ? (id) => {
                  setProfile((p) => ({
                    ...p,
                    documents: p.documents.map((d) =>
                      d.id === id ? { ...d, status: "verified" as const } : d,
                    ),
                  }));
                  flash("Document verified");
                }
              : undefined
          }
        />
      </SlidePage>

      {!hideTabBar && page === null ? (
        <TabBar
          active="profile"
          onChange={(t) => onTabChange?.(t)}
          bottom={tabBottom}
        />
      ) : null}

      <PhotoSheet
        open={photoOpen}
        onClose={closePhoto}
        photoUri={profile.photoUri}
        initials={profile.initials}
        busy={photoBusy}
        onChoose={choosePhoto}
      />
      <Toast message={toast} />
    </View>
  );

  return variant ? (
    <VariantContext.Provider value={variant}>{content}</VariantContext.Provider>
  ) : (
    content
  );
}

const styles = StyleSheet.create({ root: { flex: 1 } });
