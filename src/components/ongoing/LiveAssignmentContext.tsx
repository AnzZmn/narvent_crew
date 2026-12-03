import React, {createContext, useCallback, useContext, useEffect, useMemo, useRef, useState} from 'react';
import type {LiveAssignment} from './types';

export type LiveAssignmentState = {
  /** null = loaded, nothing live (or not loaded yet: check `ready`) */
  assignment: LiveAssignment | null;
  /** a visible (non-quiet) request is in flight: show the skeleton */
  loading: boolean;
  /** the first load has finished */
  ready: boolean;
  /** refetch and show the skeleton (tab reopened) */
  refresh: () => Promise<void>;
  /** refetch without the skeleton (polling while a selfie is verified) */
  refreshQuietly: () => Promise<void>;
};

const Ctx = createContext<LiveAssignmentState | null>(null);

/**
 * Loads the live assignment once for the whole tab navigator, so the tab bar badge and the
 * Ongoing tab read the same value. Render it in (tabs)/_layout.tsx around <Tabs>.
 * Pass a stable `fetcher` (module-level or memoised). Older responses never overwrite newer ones.
 */
export function LiveAssignmentProvider({
  fetcher,
  children,
}: {
  fetcher: () => Promise<LiveAssignment | null>;
  children: React.ReactNode;
}) {
  const [assignment, setAssignment] = useState<LiveAssignment | null>(null);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true); // the first load starts on mount
  const seq = useRef(0);
  const visible = useRef(0); // visible requests in flight (incl. the first load)

  // One visible request finished. Clamped so a miscount can never strand `loading` at true.
  const settle = useCallback(() => {
    visible.current = Math.max(0, visible.current - 1);
    if (visible.current === 0) setLoading(false);
  }, []);

  const run = useCallback(
    async (quiet: boolean) => {
      const id = ++seq.current;
      if (!quiet) {
        visible.current++;
        setLoading(true);
      }
      try {
        const next = await fetcher();
        if (id === seq.current) {
          setAssignment(next);
          setReady(true);
        }
      } catch {
        // keep the last good value; the next refresh tries again
      } finally {
        if (!quiet) settle();
      }
    },
    [fetcher, settle],
  );

  // First load (and any re-run, e.g. Fast Refresh). It counts as a visible request
  // each time it runs, so the counter stays balanced; `loading` starts true for it.
  useEffect(() => {
    let live = true;
    visible.current++;
    const id = ++seq.current;
    fetcher()
      .then(next => {
        if (live && id === seq.current) {
          setAssignment(next);
          setReady(true);
        }
      })
      .catch(() => {})
      .finally(settle);
    return () => {
      live = false;
    };
  }, [fetcher, settle]);

  // stable identities: screens put these in focus / interval effects
  const refresh = useCallback(() => run(false), [run]);
  const refreshQuietly = useCallback(() => run(true), [run]);

  const value = useMemo(
    () => ({assignment, loading, ready, refresh, refreshQuietly}),
    [assignment, loading, ready, refresh, refreshQuietly],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useLiveAssignment(): LiveAssignmentState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useLiveAssignment must be used inside <LiveAssignmentProvider>');
  return v;
}
