import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  Database,
  Download,
  HardDrive,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { AdminGoogleSignInButton } from './AdminGoogleSignInButton.tsx';
import { FirestoreStatusPill } from './FirestoreStatusPill.tsx';
import { useFirestoreCollection, useFirestoreConnection } from '../hooks/useFirestoreSync.ts';
import {
  FLEDX_FIRESTORE_DATABASE_ID,
  FLEDX_FIRESTORE_PROJECT_ID,
  getFirestoreOfflineStatus,
} from '../services/firebaseClient.ts';
import {
  backupLiveFirestoreToServer,
  createServerLegacyBackup,
  downloadServerBackup,
  ensureBootstrapAdminProfile,
  fetchMigrationExport,
  FLEDX_FIRESTORE_COLLECTIONS,
  listServerBackups,
  migrateAllCollectionsToFirestore,
  pushControlledFirestoreToSheets,
  switchPrimaryDatabaseMode,
  verifyFirestoreMigrationCounts,
  type BackupSummary,
  type MigrationExportBundle,
  type MigrationProgress,
} from '../services/firestoreMigrationService.ts';
import { googleSignInForAdmin } from '../services/googleAuth.ts';

interface FirebaseMigrationPanelProps {
  onNotify?: (ok: boolean, message: string) => void;
  isSuperAdmin?: boolean;
}

export const FirebaseMigrationPanel: React.FC<FirebaseMigrationPanelProps> = ({
  onNotify,
  isSuperAdmin = true,
}) => {
  const fsStatus = useFirestoreConnection();
  const offline = getFirestoreOfflineStatus();

  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [exportBundle, setExportBundle] = useState<MigrationExportBundle | null>(null);
  const [progress, setProgress] = useState<MigrationProgress | null>(null);
  const [verifyRows, setVerifyRows] = useState<
    Array<{ collection: string; expected: number; actual: number; matched: boolean }>
  >([]);
  const [backups, setBackups] = useState<BackupSummary[]>([]);
  const [liveEventsCount, setLiveEventsCount] = useState(0);

  // Live Firestore listeners demonstrating real-time sync on Admin tab (auto-unsubscribes on unmount)
  const ridersLive = useFirestoreCollection({
    collectionName: 'riders',
    enabled: fsStatus.serverConfirmed,
    maxDocs: 200,
    onIncrementalChange: (info) => {
      if (info.added + info.modified + info.removed > 0) {
        setLiveEventsCount((n) => n + info.added + info.modified + info.removed);
      }
    },
  });
  const bikesLive = useFirestoreCollection({
    collectionName: 'bikes',
    enabled: fsStatus.serverConfirmed,
    maxDocs: 200,
  });
  const assignmentsLive = useFirestoreCollection({
    collectionName: 'assignments',
    enabled: fsStatus.serverConfirmed,
    maxDocs: 200,
  });

  const emit = useCallback(
    (ok: boolean, msg: string) => {
      setStatusMsg(msg);
      if (onNotify) onNotify(ok, msg);
    },
    [onNotify]
  );

  const loadBackups = useCallback(async () => {
    try {
      const res = await listServerBackups();
      if (res.success && Array.isArray(res.data)) setBackups(res.data);
    } catch {
      // Non-fatal
    }
  }, []);

  useEffect(() => {
    void loadBackups();
  }, [loadBackups]);

  const handleGoogleConnect = async () => {
    setBusy(true);
    try {
      await googleSignInForAdmin();
      await fsStatus.reconnect();
      await ensureBootstrapAdminProfile();
      emit(true, 'Google account verified and connected to Cloud Firestore.');
    } catch (err) {
      emit(false, err instanceof Error ? err.message : 'Google Sign-In failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleBackupLegacy = async () => {
    setBusy(true);
    try {
      const res = await createServerLegacyBackup();
      if (!res.success) {
        emit(false, res.message || 'Backup failed.');
        return;
      }
      await loadBackups();
      emit(true, res.message || 'Legacy backup saved.');
    } catch (err) {
      emit(false, err instanceof Error ? err.message : 'Backup failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleInspectExport = async () => {
    setBusy(true);
    try {
      const res = await fetchMigrationExport();
      if (!res.success || !res.data) {
        emit(false, res.message || 'Could not inspect legacy database.');
        return;
      }
      setExportBundle(res.data);
      emit(true, `Inspected ${res.data.totalRecords} records across ${FLEDX_FIRESTORE_COLLECTIONS.length} collections.`);
    } catch (err) {
      emit(false, err instanceof Error ? err.message : 'Inspection failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleMigrate = async () => {
    if (!fsStatus.userEmail) {
      emit(false, 'Sign in with your approved Super Admin Google account first.');
      return;
    }
    setBusy(true);
    setProgress(null);
    try {
      const bundle = exportBundle || (await fetchMigrationExport()).data;
      if (!bundle) {
        emit(false, 'No migration export bundle available.');
        return;
      }
      setExportBundle(bundle);
      await ensureBootstrapAdminProfile();
      const res = await migrateAllCollectionsToFirestore(bundle, setProgress);
      const counts = await verifyFirestoreMigrationCounts(bundle.counts);
      setVerifyRows(counts);
      emit(true, `Migrated ${res.totalWritten} records into Cloud Firestore and verified counts.`);
    } catch (err) {
      emit(false, err instanceof Error ? err.message : 'Migration failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleVerify = async () => {
    setBusy(true);
    try {
      const rows = await verifyFirestoreMigrationCounts(exportBundle?.counts);
      setVerifyRows(rows);
      const allMatched = rows.every((r) => r.matched);
      emit(
        allMatched,
        allMatched
          ? 'All Firestore collection counts verified.'
          : 'Some collection counts are lower than the source export.'
      );
    } catch (err) {
      emit(false, err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleSwitchPrimary = async (mode: 'FIRESTORE' | 'LEGACY_JSON') => {
    setBusy(true);
    try {
      await switchPrimaryDatabaseMode(mode);
      emit(true, `Primary database mode set to ${mode}. Existing Google Sheets remain intact.`);
    } catch (err) {
      emit(false, err instanceof Error ? err.message : 'Could not update system_config/runtime.');
    } finally {
      setBusy(false);
    }
  };

  const handleBackupFirestore = async () => {
    setBusy(true);
    try {
      const res = await backupLiveFirestoreToServer();
      await loadBackups();
      emit(res.success, res.message || 'Firestore backup completed.');
    } catch (err) {
      emit(false, err instanceof Error ? err.message : 'Firestore backup failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleRestoreBackup = async (fileName: string) => {
    setBusy(true);
    try {
      const raw = (await downloadServerBackup(fileName)) as unknown as MigrationExportBundle;
      if (!raw || !raw.collections) {
        emit(false, 'Selected backup file does not contain collection records.');
        return;
      }
      const normalized: MigrationExportBundle = {
        exportedAt: raw.exportedAt || new Date().toISOString(),
        sourceSystem: raw.sourceSystem || 'RESTORE',
        collections: raw.collections,
        counts: raw.counts || ({} as MigrationExportBundle['counts']),
        totalRecords:
          raw.totalRecords ||
          Object.values(raw.collections).reduce((sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0), 0),
        relationshipWarnings: [],
      };
      const res = await migrateAllCollectionsToFirestore(normalized, setProgress);
      await handleVerify();
      emit(true, `Restored ${res.totalWritten} records from ${fileName}.`);
    } catch (err) {
      emit(false, err instanceof Error ? err.message : 'Restore failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleControlledSheetsPush = async () => {
    setBusy(true);
    try {
      const res = await pushControlledFirestoreToSheets();
      emit(res.success, res.message);
    } catch (err) {
      emit(false, err instanceof Error ? err.message : 'Sheets push failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#102139]">Firebase Cloud Firestore</h1>
          <p className="text-xs text-slate-500 mt-1">
            Primary cloud database with real-time listeners, multi-tab offline persistence, hardened RBAC security rules, backups, and controlled Firestore → Google Sheets reporting sync.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <FirestoreStatusPill firestoreOnly />
          <button
            type="button"
            onClick={() => void fsStatus.reconnect()}
            className="h-7 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#102139] inline-flex items-center gap-1"
          >
            <RefreshCw className="w-3 h-3" />
            Check Server
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 font-medium">
          {statusMsg}
        </div>
      )}

      {/* Connection & Config Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-[11px] font-medium text-slate-500">Project ID</div>
          <div className="font-mono-num text-xs font-bold text-[#102139] mt-1 break-all">
            {FLEDX_FIRESTORE_PROJECT_ID || 'Not set'}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-[11px] font-medium text-slate-500">Database Instance</div>
          <div className="font-mono-num text-[11px] font-bold text-[#102139] mt-1 break-all">
            {FLEDX_FIRESTORE_DATABASE_ID || 'Missing'}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-[11px] font-medium text-slate-500">Offline Persistence</div>
          <div className="text-xs font-bold text-[#102139] mt-1">
            {offline.persistenceEnabled ? 'Multi-Tab IndexedDB' : 'Memory Only'}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            {fsStatus.hasPendingWrites ? 'Pending writes queued' : 'No pending writes'}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-[11px] font-medium text-slate-500">Live Listener Feed</div>
          <div className="font-mono-num text-xs font-bold text-[#102139] mt-1">
            {ridersLive.items.length}R · {bikesLive.items.length}B · {assignmentsLive.items.length}A
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            {liveEventsCount} incremental updates
          </div>
        </div>
      </div>

      {/* Google Auth Gate */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display font-bold text-base text-[#102139] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Firebase Google Sign-In Verification
          </h2>
          <p className="text-xs text-slate-500">
            {fsStatus.userEmail
              ? `Signed in as ${fsStatus.userEmail}. Verified emails approved in /admins can read and manage fleet collections.`
              : 'Sign in with your approved Super Admin Gmail to run migration, verify live counts, and manage backups.'}
          </p>
        </div>
        <div className="w-full sm:w-64">
          <AdminGoogleSignInButton
            onClick={() => void handleGoogleConnect()}
            loading={busy}
            label={fsStatus.userEmail ? 'Reconnect Google Account' : 'Sign in with Google'}
          />
        </div>
      </div>

      {/* Step-by-Step Safe Migration Pipeline */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
        <div>
          <h2 className="font-display font-bold text-base text-[#102139] flex items-center gap-2">
            <Database className="w-4 h-4 text-[#102139]" />
            Safe Migration Pipeline (Zero Data Loss)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Your existing Google Sheets database is never deleted or disabled during migration. Password/PIN hashes are stripped before writing to Firestore.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleBackupLegacy()}
            className="h-9 px-3.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#102139] inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            1. Back Up Legacy DB
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleInspectExport()}
            className="h-9 px-3.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#102139] inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <HardDrive className="w-3.5 h-3.5" />
            2. Inspect &amp; Count Records
          </button>
          <button
            type="button"
            disabled={busy || !isSuperAdmin}
            onClick={() => void handleMigrate()}
            className="h-9 px-3.5 rounded-lg bg-[#102139] hover:bg-[#1b365d] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <Upload className="w-3.5 h-3.5" />
            3. Migrate to Firestore
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleVerify()}
            className="h-9 px-3.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-xs font-semibold text-emerald-800 inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            4. Verify Counts
          </button>
          <button
            type="button"
            disabled={busy || !isSuperAdmin}
            onClick={() => void handleSwitchPrimary('FIRESTORE')}
            className="h-9 px-3.5 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-xs font-semibold text-indigo-800 inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <Cloud className="w-3.5 h-3.5" />
            5. Set Firestore Primary
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleControlledSheetsPush()}
            className="h-9 px-3.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#102139] inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Push Firestore → Sheets
          </button>
        </div>

        {progress && (
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-slate-600">
              <span>Migrating {progress.collection}...</span>
              <span className="font-mono-num">{progress.written}/{progress.total} ({progress.percent}%)</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-[#102139] transition-all"
                style={{ width: `${progress.percent}%` }}
              />
            </div>
          </div>
        )}

        {exportBundle?.relationshipWarnings && exportBundle.relationshipWarnings.length > 0 && (
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
            <div className="font-semibold">Relationship Warnings ({exportBundle.relationshipWarnings.length})</div>
            {exportBundle.relationshipWarnings.slice(0, 6).map((w) => (
              <div key={w}>• {w}</div>
            ))}
          </div>
        )}

        {(exportBundle || verifyRows.length > 0) && (
          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Collection</th>
                  <th className="py-2.5 px-3">Source Count</th>
                  <th className="py-2.5 px-3">Firestore Count</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {FLEDX_FIRESTORE_COLLECTIONS.map((colName) => {
                  const verified = verifyRows.find((r) => r.collection === colName);
                  const expected = verified?.expected ?? exportBundle?.counts[colName] ?? 0;
                  const actual = verified ? verified.actual : '—';
                  const ok = verified ? verified.matched : false;
                  return (
                    <tr key={colName}>
                      <td className="py-2 px-3 font-mono-num font-semibold text-[#102139]">{colName}</td>
                      <td className="py-2 px-3 font-mono-num">{expected}</td>
                      <td className="py-2 px-3 font-mono-num">{actual}</td>
                      <td className="py-2 px-3">
                        {verified ? (
                          <span className={ok ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-semibold'}>
                            {ok ? 'Verified' : 'Pending'}
                          </span>
                        ) : (
                          <span className="text-slate-400">Not checked</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Backups & Restore */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display font-bold text-base text-[#102139]">Backups &amp; Restore Checkpoints</h2>
            <p className="text-xs text-slate-500">
              Timestamped JSON backups stored in server <code className="font-mono-num">data/backups/</code>. Google Drive files and IDs are preserved untouched.
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleBackupFirestore()}
            className="h-9 px-3.5 rounded-lg bg-[#102139] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            Save Live Firestore Backup
          </button>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Backup File</th>
                <th className="py-2.5 px-3">Source</th>
                <th className="py-2.5 px-3">Records</th>
                <th className="py-2.5 px-3">Size</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {backups.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 px-3 text-center text-slate-400">
                    No backup checkpoints yet.
                  </td>
                </tr>
              ) : (
                backups.map((b) => (
                  <tr key={b.fileName}>
                    <td className="py-2 px-3 font-mono-num font-medium text-[#102139]">{b.fileName}</td>
                    <td className="py-2 px-3">{b.sourceType}</td>
                    <td className="py-2 px-3 font-mono-num">{b.totalRecords ?? '—'}</td>
                    <td className="py-2 px-3 font-mono-num">{Math.round(b.sizeBytes / 1024)} KB</td>
                    <td className="py-2 px-3 text-right">
                      <button
                        type="button"
                        disabled={busy || !isSuperAdmin}
                        onClick={() => void handleRestoreBackup(b.fileName)}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#102139] font-semibold inline-flex items-center gap-1 disabled:opacity-50"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Restore
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
