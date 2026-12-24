import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, type Auth, type User } from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  waitForPendingWrites,
  type Firestore,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

export const FLEDX_FIRESTORE_PROJECT_ID = String(firebaseConfig.projectId || '');
export const FLEDX_FIRESTORE_DATABASE_ID = String(
  (firebaseConfig as { firestoreDatabaseId?: string }).firestoreDatabaseId || ''
);

// Single shared Firebase App instance across Auth, Firestore, and Messaging
export const firebaseApp: FirebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth: Auth = getAuth(firebaseApp);

let persistenceEnabled = false;
let persistenceMode: 'multi_tab_indexeddb' | 'memory' = 'memory';

function createFirestoreInstance(): Firestore {
  const dbId = FLEDX_FIRESTORE_DATABASE_ID;
  if (!dbId) {
    throw new Error('Missing firestoreDatabaseId in firebase-applet-config.json.');
  }
  if (typeof window !== 'undefined') {
    try {
      const instance = initializeFirestore(
        firebaseApp,
        {
          localCache: persistentLocalCache({
            tabManager: persistentMultipleTabManager(),
          }),
        },
        dbId
      );
      persistenceEnabled = true;
      persistenceMode = 'multi_tab_indexeddb';
      return instance;
    } catch {
      // Already initialized (e.g. hot reload) or IndexedDB unavailable in private browsing
      try {
        const existing = getFirestore(firebaseApp, dbId);
        return existing;
      } catch {
        return getFirestore(firebaseApp, dbId);
      }
    }
  }
  return getFirestore(firebaseApp, dbId);
}

export const db: Firestore = createFirestoreInstance();

export function getFirestoreOfflineStatus() {
  return {
    persistenceEnabled,
    persistenceMode,
    projectId: FLEDX_FIRESTORE_PROJECT_ID,
    databaseId: FLEDX_FIRESTORE_DATABASE_ID,
    online: typeof navigator !== 'undefined' ? navigator.onLine : true,
  };
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export type FirestoreConnectionState =
  | 'INITIALIZING'
  | 'AUTH_REQUIRED'
  | 'LIVE'
  | 'OFFLINE_CACHE'
  | 'SYNCING'
  | 'ERROR';

export interface ConnectionProbeResult {
  state: FirestoreConnectionState;
  serverConfirmed: boolean;
  checkedAt: string;
  message: string;
}

/**
 * Validates actual server connectivity (not local cache) using getDocFromServer.
 * Safe to run on startup and when reopening after being offline for days/weeks.
 */
export async function testFirestoreConnection(): Promise<ConnectionProbeResult> {
  const checkedAt = new Date().toISOString();
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return {
      state: 'OFFLINE_CACHE',
      serverConfirmed: false,
      checkedAt,
      message: 'Browser is offline. Showing cached data until reconnected.',
    };
  }
  if (!auth.currentUser) {
    return {
      state: 'AUTH_REQUIRED',
      serverConfirmed: false,
      checkedAt,
      message: 'Sign in with your approved Google account to connect to Firestore.',
    };
  }
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return {
      state: 'LIVE',
      serverConfirmed: true,
      checkedAt,
      message: 'Connected to Firestore server.',
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.toLowerCase().includes('the client is offline') || msg.toLowerCase().includes('unavailable')) {
      return {
        state: 'OFFLINE_CACHE',
        serverConfirmed: false,
        checkedAt,
        message: 'Unable to reach Firestore server. Local cache is not confirmed current.',
      };
    }
    if (msg.toLowerCase().includes('permission')) {
      // Server responded (with permission denial on probe doc), so network & DB are reachable
      return {
        state: 'LIVE',
        serverConfirmed: true,
        checkedAt,
        message: 'Firestore server reachable.',
      };
    }
    return {
      state: 'ERROR',
      serverConfirmed: false,
      checkedAt,
      message: msg,
    };
  }
}

export async function syncPendingFirestoreWrites(timeoutMs = 8000): Promise<boolean> {
  if (!auth.currentUser) return false;
  try {
    await Promise.race([
      waitForPendingWrites(db),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), timeoutMs)),
    ]);
    return true;
  } catch {
    return false;
  }
}

export function subscribeFirebaseAuth(
  cb: (state: { authReady: boolean; user: User | null }) => void
): () => void {
  return onAuthStateChanged(auth, (user) => {
    cb({ authReady: true, user });
  });
}

// Validation helpers synchronized with firebase-blueprint.json
export function sanitizeFirestoreId(raw: unknown, fallbackPrefix = 'REC'): string {
  const cleaned = String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 120);
  if (cleaned) return cleaned;
  return `${fallbackPrefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function clipStr(raw: unknown, maxLen: number): string {
  const str = String(raw ?? '').trim();
  return str.length > maxLen ? str.slice(0, maxLen) : str;
}

export function toNum(raw: unknown, fallback = 0): number {
  const n = Number(raw);
  return Number.isFinite(n) ? n : fallback;
}

export function toBool(raw: unknown): boolean {
  if (typeof raw === 'boolean') return raw;
  const s = String(raw || '').trim().toUpperCase();
  return s === 'TRUE' || s === 'YES' || s === '1';
}
