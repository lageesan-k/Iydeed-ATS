'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useToast } from '@iydeed/ui';
import type { SavedJobListItem } from './types';

export type SavedJobsAuthState = 'unavailable' | 'signedOut' | 'signedIn';

/** The target route and job to resume saving after the future sign-in flow succeeds. */
export type PendingSaveIntent = {
  jobId: string;
  returnTo: string;
};

/** Persistent operations supplied by the authenticated saved-jobs integration. */
export type SavedJobsApi = {
  listSavedJobs: () => Promise<readonly SavedJobListItem[]>;
  saveJob: (jobId: string) => Promise<void>;
  unsaveJob: (jobId: string) => Promise<void>;
};

type SavedJobsProviderProps = {
  children: ReactNode;
  authState?: SavedJobsAuthState;
  api?: SavedJobsApi;
  onSignInRequired?: (intent: PendingSaveIntent) => void | Promise<void>;
};

type SavedJobsLoadState = 'unavailable' | 'loading' | 'ready' | 'error';

type SavedJobsSnapshot = {
  authState: SavedJobsAuthState;
  api?: SavedJobsApi;
  loadState: SavedJobsLoadState;
  savedJobs: readonly SavedJobListItem[];
  savedJobIds: ReadonlySet<string>;
  needsRefresh: boolean;
};

type SavedJobsContextValue = {
  authState: SavedJobsAuthState;
  loadState: SavedJobsLoadState;
  savedJobs: readonly SavedJobListItem[];
  savedJobIds: ReadonlySet<string>;
  pendingJobIds: ReadonlySet<string>;
  needsRefresh: boolean;
  onSignInRequired?: (intent: PendingSaveIntent) => void | Promise<void>;
  refreshSavedJobs: () => Promise<void>;
  toggleSavedJob: (jobId: string) => Promise<boolean | null>;
};

const unavailableContext: SavedJobsContextValue = {
  authState: 'unavailable',
  loadState: 'unavailable',
  savedJobs: [],
  savedJobIds: new Set<string>(),
  pendingJobIds: new Set<string>(),
  needsRefresh: false,
  refreshSavedJobs: async () => undefined,
  toggleSavedJob: async () => null,
};
const emptySavedJobs: readonly SavedJobListItem[] = [];
const emptySavedJobIds: ReadonlySet<string> = new Set();

const SavedJobsContext = createContext(unavailableContext);

// TODO US-013: Connect verified session state and the persistent saved-jobs API.
export function SavedJobsProvider({
  children,
  authState = 'unavailable',
  api,
  onSignInRequired,
}: SavedJobsProviderProps) {
  const { showToast } = useToast();
  const [snapshot, setSnapshot] = useState<SavedJobsSnapshot>(() => ({
    authState,
    api,
    loadState: authState === 'signedIn' && api ? 'loading' : 'unavailable',
    savedJobs: emptySavedJobs,
    savedJobIds: emptySavedJobIds,
    needsRefresh: false,
  }));
  const [pendingJobIds, setPendingJobIds] = useState<ReadonlySet<string>>(() => new Set());
  const savedJobIdsRef = useRef<ReadonlySet<string>>(emptySavedJobIds);
  const pendingJobIdsRef = useRef(new Set<string>());
  const loadRequestRef = useRef(0);
  const snapshotIsCurrent = snapshot.authState === authState && snapshot.api === api;
  const loadState = snapshotIsCurrent
    ? snapshot.loadState
    : authState === 'signedIn' && api
      ? 'loading'
      : 'unavailable';
  const savedJobIds = snapshotIsCurrent ? snapshot.savedJobIds : emptySavedJobIds;
  const savedJobs = snapshotIsCurrent ? snapshot.savedJobs : emptySavedJobs;
  const needsRefresh = snapshotIsCurrent && snapshot.needsRefresh;

  useEffect(() => {
    let active = true;
    const requestId = ++loadRequestRef.current;
    if (authState === 'signedIn' && api) {
      void api
        .listSavedJobs()
        .then((jobs) => {
          if (!active || requestId !== loadRequestRef.current) return;
          const nextJobs = [...jobs];
          const nextIds = new Set(nextJobs.map((job) => job.id));
          savedJobIdsRef.current = nextIds;
          setSnapshot({
            authState,
            api,
            loadState: 'ready',
            savedJobs: nextJobs,
            savedJobIds: nextIds,
            needsRefresh: false,
          });
        })
        .catch(() => {
          if (!active || requestId !== loadRequestRef.current) return;
          setSnapshot({
            authState,
            api,
            loadState: 'error',
            savedJobs: emptySavedJobs,
            savedJobIds: emptySavedJobIds,
            needsRefresh: false,
          });
          showToast('Saved jobs could not be loaded. Please try again.', { tone: 'danger' });
        });
    }

    return () => {
      active = false;
      loadRequestRef.current += 1;
    };
  }, [api, authState, showToast]);

  const refreshSavedJobs = useCallback(async () => {
    if (authState !== 'signedIn' || !api) return;

    // Saving elsewhere marks the list stale; reload it when the Saved jobs page is opened.
    const requestId = ++loadRequestRef.current;
    setSnapshot((current) => ({
      authState,
      api,
      loadState: 'loading',
      savedJobs: current.savedJobs,
      savedJobIds: current.savedJobIds,
      needsRefresh: current.needsRefresh,
    }));

    try {
      const jobs = [...(await api.listSavedJobs())];
      if (requestId !== loadRequestRef.current) return;
      const nextIds = new Set(jobs.map((job) => job.id));
      savedJobIdsRef.current = nextIds;
      setSnapshot({
        authState,
        api,
        loadState: 'ready',
        savedJobs: jobs,
        savedJobIds: nextIds,
        needsRefresh: false,
      });
    } catch {
      if (requestId !== loadRequestRef.current) return;
      setSnapshot((current) => ({
        authState,
        api,
        loadState: 'error',
        savedJobs: current.savedJobs,
        savedJobIds: current.savedJobIds,
        needsRefresh: true,
      }));
      showToast('Saved jobs could not be loaded. Please try again.', { tone: 'danger' });
    }
  }, [api, authState, showToast]);

  const toggleSavedJob = useCallback(
    async (jobId: string): Promise<boolean | null> => {
      if (authState !== 'signedIn' || loadState !== 'ready' || !api) {
        return null;
      }
      // Block concurrent clicks from card and details controls for the same job.
      if (pendingJobIdsRef.current.has(jobId)) return null;

      pendingJobIdsRef.current.add(jobId);
      setPendingJobIds(new Set(pendingJobIdsRef.current));
      const shouldSave = !savedJobIdsRef.current.has(jobId);

      try {
        if (shouldSave) {
          await api.saveJob(jobId);
        } else {
          await api.unsaveJob(jobId);
        }

        // Change shared state only after the persistent operation succeeds.
        const nextIds = new Set(savedJobIdsRef.current);
        if (shouldSave) nextIds.add(jobId);
        else nextIds.delete(jobId);
        savedJobIdsRef.current = nextIds;
        setSnapshot((current) => ({
          authState,
          api,
          loadState: 'ready',
          savedJobs: shouldSave
            ? current.savedJobs
            : current.savedJobs.filter((job) => job.id !== jobId),
          savedJobIds: nextIds,
          needsRefresh: shouldSave || current.needsRefresh,
        }));
        return shouldSave;
      } finally {
        pendingJobIdsRef.current.delete(jobId);
        setPendingJobIds(new Set(pendingJobIdsRef.current));
      }
    },
    [api, authState, loadState],
  );

  return (
    <SavedJobsContext.Provider
      value={{
        authState,
        loadState,
        savedJobs,
        savedJobIds,
        pendingJobIds,
        needsRefresh,
        onSignInRequired,
        refreshSavedJobs,
        toggleSavedJob,
      }}
    >
      {children}
    </SavedJobsContext.Provider>
  );
}

export function useSavedJobs(): SavedJobsContextValue {
  return useContext(SavedJobsContext);
}
