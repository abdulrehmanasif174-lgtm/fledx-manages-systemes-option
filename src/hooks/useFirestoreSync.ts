import { useCallback, useEffect, useRef, useState } from 'react';
import {
  collection,
  limit,
  onSnapshot,
  query,
  where,
  type DocumentData,
  type QueryConstraint,
} from 'firebase/firestore';
import {
  db,
  getFirestoreOfflineStatus,
  handleFirestoreError,
  OperationType,
  subscribeFirebaseAuth,
  syncPendingFirestoreWrites,
  testFirestoreConnection,
  type FirestoreConnectionState,
} from '../services/firebaseClient.ts';
import type { User } from 'firebase/auth';

export interface FirestoreSyncStatus {
  state: FirestoreConnectionState;
  serverConfirmed: boolean;
  fromCache: boolean;
  hasPendingWrites: boolean;
  lastServerSyncAt: string;
  persistenceMode: 'multi_tab_indexeddb' | 'memory';
  errorMessage: string;
  userEmail: string;
  reconnect: () => Promise<void>;
}

/**
 * Tracks overall Firebase Auth + Firestore server reachability across all 4 apps.
 * Re-validates against the server on boot, browser `online`, and tab reopen (`visibilitychange`)
 * so reopening after 1 week+ never presents stale cached data as confirmed current server data.
 */
export function useFirestoreConnection(): FirestoreSyncStatus {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [state, setState] = useState<FirestoreConnectionState>('INITIALIZING');
  const [serverConfirmed, setServerConfirmed] = useState(false);
  const [lastServerSyncAt, setLastServerSyncAt] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [hasPendingWrites, setHasPendingWrites] = useState(false);
  const offlineInfo = getFirestoreOfflineStatus();

  const probe = useCallback(async () => {
    setState((prev) => (prev === 'LIVE' ? 'SYNCING' : prev));
    const res = await testFirestoreConnection();
    setState(res.state);
    setServerConfirmed(res.serverConfirmed);
    setErrorMessage(res.serverConfirmed ? '' : res.message);
    if (res.serverConfirmed) {
      setLastServerSyncAt(new Date().toLocaleTimeString());
      const synced = await syncPendingFirestoreWrites(5000);
      setHasPendingWrites(!synced);
    }
  }, []);

  useEffect(() => {
    const unsub = subscribeFirebaseAuth(({ authReady: ready, user: u }) => {
      setAuthReady(ready);
      setUser(u);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setState('AUTH_REQUIRED');
      setServerConfirmed(false);
      setErrorMessage('');
      return;
    }
    void probe();
  }, [authReady, user, probe]);

  useEffect(() => {
    const onOnline = () => {
      if (authReady && user) void probe();
    };
    const onOffline = () => {
      setState('OFFLINE_CACHE');
      setServerConfirmed(false);
      setErrorMessage('Offline — showing local cache until connection returns.');
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible' && authReady && user) {
        void probe();
      }
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [authReady, user, probe]);

  return {
    state,
    serverConfirmed,
    fromCache: !serverConfirmed && state === 'OFFLINE_CACHE',
    hasPendingWrites,
    lastServerSyncAt,
    persistenceMode: offlineInfo.persistenceMode,
    errorMessage,
    userEmail: user?.email || '',
    reconnect: probe,
  };
}

export interface UseFirestoreCollectionOptions {
  collectionName: string;
  enabled: boolean;
  ownerUidFilter?: string;
  maxDocs?: number;
  onIncrementalChange?: (info: {
    added: number;
    modified: number;
    removed: number;
    fromCache: boolean;
  }) => void;
}

/**
 * Quota-efficient real-time Firestore collection listener.
 * - Gates on Firebase Auth readiness.
 * - Bounds reads with `limit(maxDocs)`.
 * - Processes `docChanges()` incrementally and exposes `fromCache` / `hasPendingWrites`.
 * - Always unsubscribes on unmount or when `enabled` becomes false.
 */
export function useFirestoreCollection<T = DocumentData & { id: string }>(
  opts: UseFirestoreCollectionOptions
) {
  const { collectionName, enabled, ownerUidFilter = '', maxDocs = 200 } = opts;
  const onChangeRef = useRef(opts.onIncrementalChange);
  onChangeRef.current = opts.onIncrementalChange;

  const [items, setItems] = useState<T[]>([]);
  const [fromCache, setFromCache] = useState(false);
  const [hasPendingWrites, setHasPendingWrites] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [authReady, setAuthReady] = useState(false);
  const [uid, setUid] = useState<string | null>(null);

  useEffect(() => {
    const unsub = subscribeFirebaseAuth(({ authReady: ready, user }) => {
      setAuthReady(ready);
      setUid(user?.uid || null);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!enabled || !authReady || !uid) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    const constraints: QueryConstraint[] = [];
    if (ownerUidFilter) {
      constraints.push(where('ownerUid', '==', ownerUidFilter));
    }
    constraints.push(limit(Math.max(1, Math.min(500, maxDocs))));

    const liveQuery = query(collection(db, collectionName), ...constraints);

    const unsubscribe = onSnapshot(
      liveQuery,
      { includeMetadataChanges: true },
      (snapshot) => {
        const changes = snapshot.docChanges();
        const added = changes.filter((c) => c.type === 'added').length;
        const modified = changes.filter((c) => c.type === 'modified').length;
        const removed = changes.filter((c) => c.type === 'removed').length;

        const nextRows = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Record<string, unknown>),
        })) as T[];

        setItems(nextRows);
        setFromCache(snapshot.metadata.fromCache);
        setHasPendingWrites(snapshot.metadata.hasPendingWrites);
        setLoading(false);
        if (changes.length > 0 && onChangeRef.current) {
          onChangeRef.current({
            added,
            modified,
            removed,
            fromCache: snapshot.metadata.fromCache,
          });
        }
      },
      (err) => {
        setLoading(false);
        const message = err instanceof Error ? err.message : String(err);
        setError(message);
        try {
          handleFirestoreError(err, OperationType.LIST, collectionName);
        } catch {
          // Structured error already logged for diagnostics; keep UI alive
        }
      }
    );

    return () => {
      unsubscribe();
    };
  }, [collectionName, enabled, authReady, uid, ownerUidFilter, maxDocs]);

  return { items, fromCache, hasPendingWrites, loading, error, isAuthenticated: Boolean(uid) };
}
