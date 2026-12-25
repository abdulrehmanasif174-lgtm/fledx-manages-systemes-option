import {
  collection,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  sanitizeFirestoreId,
} from './firebaseClient.ts';
import { getAdminToken, getBackendApiUrl } from './fledxClient.ts';
import { getGoogleAccessToken } from './googleAuth.ts';
import { isStaticNoServerHost } from '../utils/appRouting.ts';

function staticHostNotice(): string {
  return 'This migration/backup tool requires the local or Cloud Run server. On GitHub Pages, your apps already save live data directly to your 24/7 Google Sheet.';
}

function isOnStaticHost(): boolean {
  return typeof window !== 'undefined' && isStaticNoServerHost(window.location.hostname);
}

export const FLEDX_FIRESTORE_COLLECTIONS = [
  'riders',
  'bikes',
  'mechanics',
  'assignments',
  'handovers',
  'receivings',
  'documents',
  'mulkiya',
  'oil_changes',
  'admins',
  'registration_requests',
  'activity_logs',
  'deleted_records',
  'system_config',
] as const;

export type FirestoreColName = (typeof FLEDX_FIRESTORE_COLLECTIONS)[number];

export interface MigrationExportBundle {
  exportedAt: string;
  sourceSystem: string;
  collections: Record<FirestoreColName, Array<{ id: string; data: Record<string, unknown> }>>;
  counts: Record<FirestoreColName, number>;
  totalRecords: number;
  relationshipWarnings: string[];
}

export interface MigrationProgress {
  collection: string;
  written: number;
  total: number;
  percent: number;
}

export interface BackupSummary {
  fileName: string;
  sizeBytes: number;
  createdAt: string;
  sourceType: string;
  totalRecords?: number;
}

function adminHeaders(): HeadersInit {
  const token = getAdminToken();
  const googleToken = getGoogleAccessToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'X-Fledx-Admin-Token': token } : {}),
    ...(googleToken ? { Authorization: `Bearer ${googleToken}` } : {}),
  };
}

export async function fetchMigrationExport(): Promise<{
  success: boolean;
  message: string;
  data?: MigrationExportBundle;
}> {
  if (isOnStaticHost()) return { success: false, message: staticHostNotice() };
  const res = await fetch(getBackendApiUrl('/api/firebase/migration-export'), {
    headers: adminHeaders(),
  });
  return res.json();
}

export async function createServerLegacyBackup(): Promise<{
  success: boolean;
  message: string;
  data?: BackupSummary;
}> {
  if (isOnStaticHost()) return { success: false, message: staticHostNotice() };
  const res = await fetch(getBackendApiUrl('/api/firebase/backup'), {
    method: 'POST',
    headers: adminHeaders(),
    body: JSON.stringify({ sourceType: 'LEGACY_JSON' }),
  });
  return res.json();
}

export async function listServerBackups(): Promise<{
  success: boolean;
  message: string;
  data?: BackupSummary[];
}> {
  if (isOnStaticHost()) return { success: true, message: staticHostNotice(), data: [] };
  const res = await fetch(getBackendApiUrl('/api/firebase/backups'), {
    headers: adminHeaders(),
  });
  return res.json();
}

export async function downloadServerBackup(fileName: string): Promise<Record<string, unknown>> {
  if (isOnStaticHost()) throw new Error(staticHostNotice());
  const res = await fetch(
    getBackendApiUrl(`/api/firebase/backups/${encodeURIComponent(fileName)}`),
    { headers: adminHeaders() }
  );
  if (!res.ok) throw new Error('Could not download backup file.');
  return res.json();
}

/**
 * Ensures the currently signed-in verified Super Admin has their UID-keyed doc in /admins/{uid}.
 */
export async function ensureBootstrapAdminProfile(): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified || !user.email) return;
  const uid = sanitizeFirestoreId(user.uid, 'ADM');
  const path = `admins/${uid}`;
  const ref = doc(db, 'admins', uid);
  const displayName = (user.displayName || user.email.split('@')[0]).slice(0, 120);
  try {
    const existingSnap = await getDoc(ref);
    if (!existingSnap.exists()) {
      await setDoc(ref, {
        adminId: uid.slice(0, 64),
        uid,
        email: user.email,
        displayName,
        role: 'SUPER_ADMIN',
        status: 'APPROVED',
        driveAccessStatus: 'GRANTED',
        sheetAccessStatus: 'GRANTED',
        approvedBy: user.email,
        version: 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: user.email,
      });
    } else {
      const current = existingSnap.data() || {};
      const nextVersion = Math.max(1, Number(current.version || 1) + 1);
      await updateDoc(ref, {
        displayName,
        status: 'APPROVED',
        driveAccessStatus: 'GRANTED',
        sheetAccessStatus: 'GRANTED',
        approvedBy: user.email,
        version: nextVersion,
        updatedAt: serverTimestamp(),
        updatedBy: user.email,
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

/**
 * Idempotently migrates all exported collections to Firestore using chunked batched writes
 * (<= 300 ops per batch) with permanent document IDs and server timestamps.
 */
export async function migrateAllCollectionsToFirestore(
  bundle: MigrationExportBundle,
  onProgress?: (p: MigrationProgress) => void
): Promise<{ totalWritten: number; counts: Record<string, number> }> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    throw new Error('Please sign in with your verified Super Admin Google account first.');
  }

  let totalWritten = 0;
  const counts: Record<string, number> = {};
  const grandTotal = Math.max(1, bundle.totalRecords);

  for (const colName of FLEDX_FIRESTORE_COLLECTIONS) {
    const rows = bundle.collections[colName] || [];
    counts[colName] = 0;
    const CHUNK = 300;
    for (let i = 0; i < rows.length; i += CHUNK) {
      const slice = rows.slice(i, i + CHUNK);
      const batch = writeBatch(db);
      for (const row of slice) {
        const docId = sanitizeFirestoreId(row.id, colName.slice(0, 4).toUpperCase());
        const ref = doc(db, colName, docId);
        const payload: Record<string, unknown> = {
          ...row.data,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        batch.set(ref, payload, { merge: false });
      }
      try {
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, colName);
      }
      counts[colName] += slice.length;
      totalWritten += slice.length;
      if (onProgress) {
        onProgress({
          collection: colName,
          written: totalWritten,
          total: grandTotal,
          percent: Math.min(100, Math.round((totalWritten / grandTotal) * 100)),
        });
      }
    }
  }

  // Record audit log entry for migration
  const logId = sanitizeFirestoreId(`MIG_${Date.now()}`, 'LOG');
  try {
    await setDoc(doc(db, 'activity_logs', logId), {
      logId,
      actorUid: user.uid,
      actorEmail: user.email || '',
      userType: 'ADMIN',
      userId: user.email || user.uid,
      action: 'FIRESTORE_MIGRATION_COMPLETED',
      description: `Migrated ${totalWritten} records across ${FLEDX_FIRESTORE_COLLECTIONS.length} collections from legacy DB.`,
      timestampText: new Date().toISOString(),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `activity_logs/${logId}`);
  }

  return { totalWritten, counts };
}

/**
 * Verifies live Firestore document counts against source export counts using getCountFromServer.
 */
export async function verifyFirestoreMigrationCounts(
  expectedCounts?: Partial<Record<FirestoreColName, number>>
): Promise<Array<{ collection: FirestoreColName; expected: number; actual: number; matched: boolean }>> {
  const results: Array<{
    collection: FirestoreColName;
    expected: number;
    actual: number;
    matched: boolean;
  }> = [];

  for (const colName of FLEDX_FIRESTORE_COLLECTIONS) {
    try {
      const snap = await getCountFromServer(collection(db, colName));
      const actual = snap.data().count;
      const expected = expectedCounts?.[colName] ?? actual;
      results.push({
        collection: colName,
        expected,
        actual,
        matched: expectedCounts ? actual >= expected : true,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, colName);
    }
  }

  return results;
}

/**
 * Exports a live backup snapshot from Firestore (bounded reads) and saves it on the backend.
 */
export async function backupLiveFirestoreToServer(): Promise<{
  success: boolean;
  message: string;
  data?: BackupSummary;
}> {
  const collections: Record<string, Array<{ id: string; data: Record<string, unknown> }>> = {};
  let totalRecords = 0;

  for (const colName of FLEDX_FIRESTORE_COLLECTIONS) {
    try {
      const snap = await getDocs(query(collection(db, colName), limit(500)));
      collections[colName] = snap.docs.map((d) => ({
        id: d.id,
        data: d.data() as Record<string, unknown>,
      }));
      totalRecords += snap.size;
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, colName);
    }
  }

  const backupPayload = {
    sourceType: 'FIRESTORE',
    exportedAt: new Date().toISOString(),
    createdBy: auth.currentUser?.email || 'admin',
    totalRecords,
    collections,
  };

  const res = await fetch(getBackendApiUrl('/api/firebase/backup'), {
    method: 'POST',
    headers: adminHeaders(),
    body: JSON.stringify(backupPayload),
  });
  const json = await res.json();

  if (json.success) {
    const metaId = sanitizeFirestoreId(`BKP_${Date.now()}`, 'BKP');
    try {
      await setDoc(doc(db, 'backups', metaId), {
        backupId: metaId,
        backupFileName: String(json.data?.fileName || metaId).slice(0, 200),
        sourceType: 'FIRESTORE',
        totalRecords,
        createdBy: (auth.currentUser?.email || '').slice(0, 180),
        notes: 'Live Firestore backup checkpoint saved via Admin Panel',
        version: 1,
        createdAt: serverTimestamp(),
      });
    } catch {
      // Metadata write is best-effort after server file is already saved
    }
  }

  return json;
}

/**
 * Switches system_config/runtime between FIRESTORE primary mode and LEGACY_JSON rollback mode.
 */
export async function switchPrimaryDatabaseMode(
  primaryDatabase: 'FIRESTORE' | 'LEGACY_JSON',
  spreadsheetId = '',
  driveRootFolderId = ''
): Promise<void> {
  const email = auth.currentUser?.email || '';
  const path = 'system_config/runtime';
  try {
    await setDoc(
      doc(db, 'system_config', 'runtime'),
      {
        configId: 'runtime',
        settingKey: 'PRIMARY_DATABASE',
        settingValue: primaryDatabase,
        description: 'Controls active FLEDX primary source of truth (Firestore primary, Google Sheets reporting export).',
        primaryDatabase,
        ...(spreadsheetId ? { spreadsheetId: spreadsheetId.slice(0, 160) } : {}),
        ...(driveRootFolderId ? { driveRootFolderId: driveRootFolderId.slice(0, 160) } : {}),
        version: 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: email.slice(0, 180),
      },
      { merge: true }
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

/**
 * Controlled one-way Firestore -> Google Sheets push for reporting, viewing, and exports.
 * Never performs uncontrolled two-way sync or deletes the existing Spreadsheet.
 */
export async function pushControlledFirestoreToSheets(): Promise<{
  success: boolean;
  message: string;
}> {
  const googleToken = getGoogleAccessToken();
  if (!googleToken) {
    return {
      success: false,
      message: 'Please sign in with Google (Sheets/Drive permission) first.',
    };
  }
  const counts: Record<string, number> = {};
  for (const colName of ['riders', 'bikes', 'assignments', 'handovers', 'receivings', 'documents', 'oil_changes'] as const) {
    try {
      const snap = await getCountFromServer(collection(db, colName));
      counts[colName] = snap.data().count;
    } catch {
      counts[colName] = 0;
    }
  }
  if (isOnStaticHost()) {
    return { success: false, message: staticHostNotice() };
  }
  const res = await fetch(getBackendApiUrl('/api/firebase/sheets-push-snapshot'), {
    method: 'POST',
    headers: adminHeaders(),
    body: JSON.stringify({
      sourceOfTruth: 'FIRESTORE',
      firestoreCounts: counts,
      triggeredAt: new Date().toISOString(),
    }),
  });
  return res.json();
}
