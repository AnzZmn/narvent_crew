import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Alert, BackHandler } from "react-native";
import { router, useFocusEffect } from "expo-router";
import {
  BookedWorks,
  clockTime,
  liveFromJob,
  needsSelfieToEnter,
  OngoingAssignment,
  OngoingEmpty,
  takeSignInSelfie,
  useBookedWorks,
  useLiveAssignment,
  withLocalAudit,
  withLocalSelfies,
} from "@/components/ongoing";
import type {
  CheckpointKind,
  LiveAssignment,
  ProofPhoto,
} from "@/components/ongoing";
import { OngoingSkeleton, TabLoadGate } from "@/components/tab-loading";
import { SwipeTabs } from "@/components/tabs/SwipeTabs";
import { buildDays, dayKeyFromToday } from "@/components/discover";
import { sampleProfile } from "@/components/profile-v2";

export default function AssignmentTab() {
  const { assignment, loading, ready, refresh, refreshQuietly } =
    useLiveAssignment();
  const {
    works,
    started,
    startWork,
    dismissWork,
    setBookingStatus,
    selfies,
    recordSelfie,
    completed,
    audits,
    recordAuditVisit,
    setAuditReview,
  } = useBookedWorks();
  // server's live assignment first; else the booked work started on this device. Selfies sent
  // from this device show until the server reports them.
  // Dev builds can step a multi-day work to its next day without waiting for tomorrow.
  const [devDayShift, setDevDayShift] = useState(0);
  const todayKey = dayKeyFromToday(devDayShift);
  const live = withLocalAudit(
    withLocalSelfies(assignment ?? started, selfies, todayKey),
    audits,
  );
  // Back on the live screen shows the Ongoing works list; Continue work returns to it.
  const [showList, setShowList] = useState(false);
  // QR-attendance works open only after the sign-in selfie (taken on Start / Continue work)
  const showLive = !!live && !showList && !needsSelfieToEnter(live);

  // TODO: upload to the backend. The photo carries uri, takenAt, the device GPS fix (location)
  // and any EXIF GPS (photoLocation). Selfies are verified there; the next refresh brings back
  // signIn / signOff as "verified".
  const submitSelfie = async (
    kind: CheckpointKind,
    photo: ProofPhoto,
    a: LiveAssignment,
  ) => {
    await new Promise((r) => setTimeout(r, 800));
    console.log("submit selfie", kind, a.id, photo);
    recordSelfie(
      a.id,
      kind,
      { status: "pending", photoUri: photo.uri },
      a.currentDay ?? todayKey,
    );
  };

  // A sign-off was verified: the work left Ongoing for Completed (on the works list). Say so once.
  const lastDone = completed[0];
  const lastDoneKey = lastDone
    ? lastDone.id + lastDone.completedAt.getTime()
    : null;
  const announced = useRef(lastDoneKey);
  useEffect(() => {
    if (!lastDoneKey || lastDoneKey === announced.current) return;
    announced.current = lastDoneKey;
    Alert.alert(
      "Work completed",
      `${lastDone?.job.title} is signed off and moved to Completed.`,
    );
  }, [lastDoneKey, lastDone]);

  /** Sign-in selfie before entering a work. false: backed out or the upload failed. */
  const selfieToEnter = async (a: LiveAssignment): Promise<boolean> => {
    const photo = await takeSignInSelfie();
    if (!photo) return false;
    try {
      await submitSelfie("signIn", photo, a);
      return true;
    } catch {
      Alert.alert(
        "Couldn't send your selfie",
        "Check your connection and try again.",
      );
      return false;
    }
  };

  // The layout loads the assignment on launch; refetch when the tab is reopened so a job
  // booked in Discover (or finished) shows up. The first focus skips it, like useTabData.
  const focusedOnce = useRef(false);
  useFocusEffect(
    useCallback(() => {
      if (focusedOnce.current) refresh();
      focusedOnce.current = true;
    }, [refresh]),
  );

  // Android back on the live screen → the Ongoing works list (not out of the tab)
  useFocusEffect(
    useCallback(() => {
      if (!showLive) return;
      const sub = BackHandler.addEventListener("hardwareBackPress", () => {
        setShowList(true);
        return true;
      });
      return () => sub.remove();
    }, [showLive, setShowList]),
  );

  const today = useMemo(() => {
    const d = buildDays(1)[0];
    return `Today, ${d.long.replace(",", "")}`;
  }, []);

  return (
    <SwipeTabs tab="assignment">
      <TabLoadGate
        loading={loading}
        ready={ready}
        skeleton={<OngoingSkeleton />}
      >
        {live && showLive ? (
          <OngoingAssignment
            assignment={live}
            onBack={() => setShowList(true)}
            // TODO: the signed-in worker's profile (for "Show my QR")
            me={{ nuId: sampleProfile.nuId, name: sampleProfile.name }}
            onSubmitSelfie={submitSelfie}
            // Dev builds only, temporary: stand in for the coordinator / HR verifying the sign-in
            // and sign-off selfies until the backend sends verdicts. Rejecting a QR-attendance
            // work's sign-in sends the worker back to the list to retake it (Selfie & continue).
            onDevSelfieVerdict={
              __DEV__
                ? (kind, verdict, a) =>
                    recordSelfie(
                      a.id,
                      kind,
                      verdict === "verified"
                        ? {
                            status: "verified",
                            at: clockTime(new Date()),
                            photoUri: a[kind].photoUri,
                          }
                        : {
                            status: "rejected",
                            note: "Face not clearly visible (simulated)",
                            photoUri: a[kind].photoUri,
                          },
                      a.currentDay ?? todayKey,
                    )
                : undefined
            }
            onDevNextDay={__DEV__ ? () => setDevDayShift((n) => n + 1) : undefined}
            // TODO: upload each store visit (selfies and proof carry time and any GPS fix)
            onAuditVisit={async (storeId, visit, a) => {
              await new Promise((r) => setTimeout(r, 500));
              console.log("audit visit", a.id, storeId, visit);
              recordAuditVisit(a.id, storeId, visit);
            }}
            // Dev builds only, temporary: stand in for HR reviewing a batch of stores
            onDevAuditReview={
              __DEV__
                ? (batch, status, a) =>
                    setAuditReview(a.id, batch, {
                      status,
                      note:
                        status === "flagged"
                          ? "2 stores have blurry proof photos (simulated). HR will call you."
                          : undefined,
                    })
                : undefined
            }
            onSubmitStepPhoto={async (stepId, photo) => {
              await new Promise((r) => setTimeout(r, 800));
              console.log("submit step photo", stepId, photo);
            }}
            // Field coordinators: TODO save each scan to the backend (attendance per day and Narvent Id);
            // reject to roll the mark back on the device.
            onMarkAttendance={async (day, member, mark) => {
              console.log("attendance", day, member.nuId, mark);
            }}
            onUndoAttendance={async (day, member) => {
              console.log("attendance undo", day, member.nuId);
            }}
            onRefresh={refreshQuietly}
            onReportProblem={() =>
              Alert.alert("Report a problem", "Open the issue form")
            }
          />
        ) : works.length > 0 || live || completed.length > 0 ? (
          <BookedWorks
            works={works}
            completed={completed}
            dateLabel={today}
            inProgress={live}
            onContinue={async () => {
              if (live && needsSelfieToEnter(live) && !(await selfieToEnter(live)))
                return;
              setShowList(false);
            }}
            onDismiss={(work) => dismissWork(work.id)}
            // Dev builds only: stand in for HR until the backend sends decisions
            onDevDecision={
              __DEV__
                ? (work, status) => setBookingStatus(work.id, status)
                : undefined
            }
            // TODO: tell the backend the work started, with `at` (device position), and
            // check the 300 m radius there too; then load the assignment from the API.
            onStart={async (work) => {
              // the assignment this work becomes (same id), for the sign-in selfie
              const next = withLocalSelfies(
                liveFromJob(work.job, work.booking, work.bookedAt),
                selfies,
                todayKey,
              );
              if (needsSelfieToEnter(next) && !(await selfieToEnter(next))) return;
              startWork(work.id);
              setShowList(false);
            }}
          />
        ) : (
          <OngoingEmpty
            dateLabel={today}
            onFindWork={() => router.navigate("/discover")}
          />
        )}
      </TabLoadGate>
    </SwipeTabs>
  );
}
