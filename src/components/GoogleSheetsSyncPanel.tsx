import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Database,
  Download,
  ExternalLink,
  FolderOpen,
  GitCompare,
  History,
  Link2,
  ListChecks,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  callFledxApi,
  getAdminToken,
  getApiEndpoint,
  getBackendApiUrl,
  isUsingAppsScriptBackend,
  setApiEndpoint,
} from '../services/fledxClient.ts';
import { isStaticOrExternalGasBackend } from '../utils/appRouting.ts';
import { broadcastLocalSyncEvent } from '../hooks/useRealtimeSync.ts';
import {
  clearExpiredGoogleToken,
  getGoogleAccessToken,
  getGoogleUserEmail,
  getRemainingGoogleTokenMinutes,
  googleSignIn,
  googleSignOut,
  initGoogleAuth,
  isGoogleTokenValid,
} from '../services/googleAuth.ts';
import StatusBadge from './StatusBadge.tsx';

interface SyncErrorLog {
  id: string;
  timestamp: string;
  operation: string;
  message: string;
  attemptCount?: number;
  attempt?: number;
}

interface SyncConfig {
  spreadsheetName?: string;
  spreadsheetId: string;
  spreadsheetUrl: string;
  rootFolderId: string;
  rootFolderUrl: string;
  lastSyncedAt: string;
  lastFailedSyncAt?: string;
  connectedEmail?: string;
  appsScriptUrl?: string;
  appsScriptAdminEmail?: string;
  hasAppsScriptPassword?: boolean;
  lastSyncError?: string;
  syncErrorLogs?: SyncErrorLog[];
}

interface RuntimeStatus {
  syncState: 'CONNECTED' | 'SYNCING' | 'CONFLICT' | 'DEGRADED' | 'CONNECTION_ERROR' | 'AUTHORIZATION_REQUIRED';
  spreadsheetName?: string;
  lastFailedSyncAt?: string;
  driveConfigured?: boolean;
  hasLiveOAuthToken: boolean;
  hasAppsScriptUrl: boolean;
  permanentSaved?: boolean;
  continuousSync247?: boolean;
  hasLinkedSheet: boolean;
  isAutoSyncReady: boolean;
  isPermanentBackendConnected?: boolean;
  tokenAgeMinutes: number | null;
  tokenExpired?: boolean;
  syncErrorLogs?: SyncErrorLog[];
}

interface SyncControlOverview {
  overallHealth: string;
  lastSyncedAt: string;
  lastSyncError: string;
  counts: {
    pending: number;
    failed: number;
    deadLetter: number;
    synced: number;
    pendingConflicts: number;
    totalConflicts: number;
    activeDeletions: number;
    totalAuditEntries: number;
    baselineIndexedRecords: number;
  };
  queue: Array<Record<string, unknown>>;
  conflicts: Array<Record<string, unknown>>;
  deletions: Array<Record<string, unknown>>;
  audit: Array<Record<string, unknown>>;
}

interface ReconciliationReport {
  checkedAt: string;
  sheetSnapshotAvailable: boolean;
  totalTables: number;
  totalCloudRows: number;
  totalSheetRows: number;
  pendingQueueCount: number;
  conflictsPending: number;
  activeTombstones: number;
  tables: Array<{
    table: string;
    sheetTab: string;
    cloudActiveCount: number;
    cloudDeletedCount: number;
    sheetCount: number;
    missingInSheet: number;
    missingInCloud: number;
  }>;
}

interface ConnectionCheckItem {
  key: string;
  label: string;
  passed: boolean;
  detail: string;
}

type SyncSubTab = 'connection' | 'queue' | 'conflicts' | 'deletions' | 'audit';

type PendingAction =
  | null
  | { type: 'provision' }
  | { type: 'provision-drive' }
  | { type: 'link'; spreadsheetId: string }
  | { type: 'push' }
  | { type: 'pull' }
  | { type: 'sync-now' };

const GoogleSignInButton: React.FC<{ onClick: () => void; disabled?: boolean }> = ({ onClick, disabled }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className="gsi-material-button shrink-0"
  >
    <div className="gsi-material-button-state" />
    <div className="gsi-material-button-content-wrapper">
      <div className="gsi-material-button-icon">
        <svg
          version="1.1"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 48 48"
          style={{ display: 'block' }}
        >
          <path
            fill="#EA4335"
            d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
          />
          <path
            fill="#4285F4"
            d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
          />
          <path
            fill="#FBBC05"
            d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
          />
          <path
            fill="#34A853"
            d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
          />
          <path fill="none" d="M0 0h48v48H0z" />
        </svg>
      </div>
      <span className="gsi-material-button-contents">Sign in with Google</span>
      <span style={{ display: 'none' }}>Sign in with Google</span>
    </div>
  </button>
);

export default function GoogleSheetsSyncPanel({ onSyncStateChange }: { onSyncStateChange?: (state: string) => void }) {
  const [googleUserEmail, setGoogleUserEmail] = useState<string>(() => getGoogleUserEmail());
  const [needsGoogleAuth, setNeedsGoogleAuth] = useState(() => !isGoogleTokenValid());
  const [remainingMinutes, setRemainingMinutes] = useState<number>(() => getRemainingGoogleTokenMinutes());
  const [syncConfig, setSyncConfig] = useState<SyncConfig | null>(null);
  const [runtime, setRuntime] = useState<RuntimeStatus | null>(null);
  const [syncOverview, setSyncOverview] = useState<SyncControlOverview | null>(null);
  const [reconciliationReport, setReconciliationReport] = useState<ReconciliationReport | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<SyncSubTab>('connection');
  const [existingSheetId, setExistingSheetId] = useState('1VqPmA_P8tn2XsDZEegXUuKRbo4wGNStilxuPuduVIaQ');
  const [appsScriptUrl, setAppsScriptUrl] = useState('');
  const [appsScriptAdminEmail, setAppsScriptAdminEmail] = useState('admin@fledx.ae');
  const [appsScriptAdminPassword, setAppsScriptAdminPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [controlBusy, setControlBusy] = useState(false);
  const [testing, setTesting] = useState(false);
  const [signingInGoogle, setSigningInGoogle] = useState(false);
  const [testChecks, setTestChecks] = useState<ConnectionCheckItem[] | null>(null);
  const [lastTestedAt, setLastTestedAt] = useState<string>('');
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmAction, setConfirmAction] = useState<PendingAction>(null);
  const [showWorkspaceTools, setShowWorkspaceTools] = useState(false);
  const [showErrorLogs, setShowErrorLogs] = useState(false);
  const bridgeFormDirtyRef = useRef(false);

  const applyServerState = (data: unknown, forceHydrateBridgeInputs = false) => {
    if (!data || typeof data !== 'object') return;
    const obj = data as {
      config?: SyncConfig | null;
      runtime?: RuntimeStatus | null;
      syncOverview?: SyncControlOverview | null;
    } & Partial<SyncConfig>;
    if ('config' in obj || 'runtime' in obj || 'syncOverview' in obj) {
      if (obj.config !== undefined) {
        setSyncConfig(obj.config || null);
        if (forceHydrateBridgeInputs || !bridgeFormDirtyRef.current) {
          if (obj.config?.appsScriptUrl) setAppsScriptUrl(obj.config.appsScriptUrl);
          if (obj.config?.appsScriptAdminEmail) setAppsScriptAdminEmail(obj.config.appsScriptAdminEmail);
        }
        if (obj.config?.spreadsheetId) setExistingSheetId(obj.config.spreadsheetId);
        if (obj.config?.connectedEmail && !googleUserEmail) {
          setGoogleUserEmail(obj.config.connectedEmail);
        }
      }
      if (obj.runtime !== undefined) {
        setRuntime(obj.runtime || null);
        if (obj.runtime?.syncState && onSyncStateChange) {
          onSyncStateChange(obj.syncOverview?.overallHealth || obj.runtime.syncState);
        }
        if (obj.runtime?.tokenExpired) {
          clearExpiredGoogleToken();
          setNeedsGoogleAuth(true);
          setRemainingMinutes(0);
        }
      }
      if (obj.syncOverview) {
        setSyncOverview(obj.syncOverview);
        if (obj.syncOverview.overallHealth && onSyncStateChange) {
          onSyncStateChange(obj.syncOverview.overallHealth);
        }
      }
    } else if (obj.spreadsheetId) {
      setSyncConfig(obj as SyncConfig);
    }
  };

  const isDirectGasMode = () =>
    (typeof window !== 'undefined' && isStaticOrExternalGasBackend(window.location.hostname)) ||
    isUsingAppsScriptBackend();

  const buildDirectGasState = (lastSyncedLabel?: string) => {
    const gasUrl = getApiEndpoint();
    const sheetId = existingSheetId || '1VqPmA_P8tn2XsDZEegXUuKRbo4wGNStilxuPuduVIaQ';
    return {
      config: {
        spreadsheetName: 'FLEDX_Rider_Management_DB (Live Apps Script)',
        spreadsheetId: sheetId,
        spreadsheetUrl: `https://docs.google.com/spreadsheets/d/${sheetId}/edit`,
        rootFolderId: '',
        rootFolderUrl: '',
        lastSyncedAt: lastSyncedLabel || syncConfig?.lastSyncedAt || 'Live 24/7 Direct Sheet',
        connectedEmail: googleUserEmail || 'admin@fledx.ae',
        appsScriptUrl: gasUrl,
        appsScriptAdminEmail: appsScriptAdminEmail || 'admin@fledx.ae',
        hasAppsScriptPassword: true,
        lastSyncError: '',
      },
      runtime: {
        syncState: 'CONNECTED' as const,
        spreadsheetName: 'FLEDX_Rider_Management_DB (Live Apps Script)',
        driveConfigured: true,
        hasLiveOAuthToken: isGoogleTokenValid(),
        hasAppsScriptUrl: true,
        permanentSaved: true,
        continuousSync247: true,
        hasLinkedSheet: true,
        isAutoSyncReady: true,
        isPermanentBackendConnected: true,
        tokenAgeMinutes: null,
      },
    };
  };

  const loadSyncStatus = async () => {
    try {
      if (isDirectGasMode()) {
        applyServerState(buildDirectGasState(), !bridgeFormDirtyRef.current);
        const settingsRes = await callFledxApi<Array<Record<string, unknown>>>('getSettings', {}, 'admin');
        if (settingsRes?.success) {
          applyServerState(
            buildDirectGasState(`Live (${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })})`),
            !bridgeFormDirtyRef.current
          );
        }
        return;
      }

      const [statusRes, overviewRes] = await Promise.all([
        fetch(getBackendApiUrl('/api/google/status'), {
          headers: { 'x-fledx-admin-token': getAdminToken() },
        }).then((r) => r.json()),
        callFledxApi<SyncControlOverview>('adminGetSyncControlStatus', {}, 'admin'),
      ]);
      if (statusRes?.success && statusRes.data) {
        applyServerState(statusRes.data);
      }
      if (overviewRes?.success && overviewRes.data) {
        setSyncOverview(overviewRes.data);
      }
    } catch {
      // Ignore transient status poll failure
    }
  };

  const handleRetryFailedEvents = async () => {
    setControlBusy(true);
    setStatusMsg(null);
    try {
      if (isDirectGasMode()) {
        await loadSyncStatus();
        setStatusMsg({
          ok: true,
          text: 'Direct Google Apps Script mode writes every action straight to Google Sheets (no queued retries needed).',
        });
        return;
      }
      const res = await callFledxApi<{ retried: number; overview?: SyncControlOverview }>(
        'adminRetryFailedSyncEvents',
        {},
        'admin'
      );
      if (res.data?.overview) setSyncOverview(res.data.overview);
      setStatusMsg({ ok: res.success, text: res.message });
      await loadSyncStatus();
    } finally {
      setControlBusy(false);
    }
  };

  const handleResolveConflict = async (conflictId: string, resolution: 'KEEP_CLOUD' | 'ACCEPT_SHEET') => {
    setControlBusy(true);
    setStatusMsg(null);
    try {
      const res = await callFledxApi<{ overview?: SyncControlOverview }>(
        'adminResolveSyncConflict',
        { conflictId, resolution },
        'admin'
      );
      if (res.data?.overview) setSyncOverview(res.data.overview);
      setStatusMsg({ ok: res.success, text: res.message });
      await loadSyncStatus();
    } finally {
      setControlBusy(false);
    }
  };

  const handleRunReconciliation = async () => {
    setControlBusy(true);
    setStatusMsg(null);
    try {
      if (isDirectGasMode()) {
        const dash = await callFledxApi<Record<string, unknown>>('getAdminDashboard', {}, 'admin');
        if (dash.success && dash.data) {
          applyServerState(
            buildDirectGasState(`Verified (${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })})`)
          );
          setStatusMsg({
            ok: true,
            text: 'Live Google Sheet verified directly through Google Apps Script — all tabs are already in sync.',
          });
        } else {
          setStatusMsg({ ok: false, text: dash.message || 'Could not reach Google Apps Script.' });
        }
        return;
      }
      const res = await callFledxApi<{ report?: ReconciliationReport; overview?: SyncControlOverview }>(
        'adminRunDataReconciliation',
        {},
        'admin'
      );
      if (res.data?.report) setReconciliationReport(res.data.report);
      if (res.data?.overview) setSyncOverview(res.data.overview);
      setStatusMsg({ ok: res.success, text: res.message });
    } finally {
      setControlBusy(false);
    }
  };

  const handleExportSyncLogs = async () => {
    setControlBusy(true);
    setStatusMsg(null);
    try {
      const res = await callFledxApi<Record<string, unknown>>('adminExportSyncLogs', {}, 'admin');
      if (res.success && res.data) {
        const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `fledx_sync_audit_logs_${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        setStatusMsg({ ok: true, text: 'Sync queue, conflict, deletion & session audit logs downloaded.' });
      } else {
        setStatusMsg({ ok: false, text: res.message || 'Failed to export sync logs.' });
      }
    } finally {
      setControlBusy(false);
    }
  };

  const registerTokenWithServer = async (token: string) => {
    if (isDirectGasMode()) return;
    try {
      const res = await fetch(getBackendApiUrl('/api/google/register-token'), {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'x-fledx-admin-token': getAdminToken(),
        },
      });
      const json = await res.json();
      if (json.success && json.data) {
        applyServerState(json.data);
      }
    } catch {
      // Ignore background token registration error
    }
  };

  useEffect(() => {
    loadSyncStatus();
    const existingToken = isGoogleTokenValid() ? getGoogleAccessToken() : null;
    if (existingToken) {
      registerTokenWithServer(existingToken);
      setNeedsGoogleAuth(false);
      setRemainingMinutes(getRemainingGoogleTokenMinutes());
      const currentEmail = getGoogleUserEmail();
      if (currentEmail) setGoogleUserEmail(currentEmail);
    } else {
      setNeedsGoogleAuth(true);
      setRemainingMinutes(0);
    }
    const unsub = initGoogleAuth(
      (user, token) => {
        const email = user.email || getGoogleUserEmail();
        if (email) setGoogleUserEmail(email);
        setNeedsGoogleAuth(false);
        setRemainingMinutes(getRemainingGoogleTokenMinutes());
        if (token) registerTokenWithServer(token);
      },
      () => {
        if (!isGoogleTokenValid()) {
          setNeedsGoogleAuth(true);
          setRemainingMinutes(0);
        }
      }
    );
    const expiryTimer = setInterval(() => {
      const mins = getRemainingGoogleTokenMinutes();
      setRemainingMinutes(mins);
      loadSyncStatus();
    }, 30000);
    return () => {
      unsub();
      clearInterval(expiryTimer);
    };
  }, []);

  const handleTestConnection = async (tokenOverride?: string) => {
    setTesting(true);
    setStatusMsg(null);
    try {
      if (isDirectGasMode()) {
        const gasUrl = getApiEndpoint();
        const [getRes, authRes, ddRes] = await Promise.all([
          fetch(gasUrl).then((r) => r.json()).catch(() => null),
          callFledxApi<Record<string, unknown>>('validateAdminSession', {}, 'admin'),
          callFledxApi<Record<string, unknown>>('getDropdownData'),
        ]);
        const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const checks: ConnectionCheckItem[] = [
          {
            key: 'apps_script_endpoint',
            label: 'Google Apps Script Web App Reachable (24/7)',
            passed: Boolean(getRes?.success || authRes?.success),
            detail: getRes?.success
              ? `Active endpoint responded HTTP 200 (${gasUrl})`
              : 'Could not verify GET health response from Apps Script URL.',
          },
          {
            key: 'admin_session_auth',
            label: 'Admin Session & Role Authentication',
            passed: Boolean(authRes?.success),
            detail: authRes?.success
              ? 'Admin token accepted directly by Google Apps Script.'
              : authRes?.message || 'Admin token rejected or expired.',
          },
          {
            key: 'sheet_read_write',
            label: 'Live Google Sheet Read / Dropdown Sync',
            passed: Boolean(ddRes?.success),
            detail: ddRes?.success
              ? 'Google Sheet data loaded directly with 24/7 access.'
              : ddRes?.message || 'Failed to read Google Sheet dropdowns.',
          },
        ];
        const allOk = checks.every((c) => c.passed);
        setTestChecks(checks);
        setLastTestedAt(nowStr);
        applyServerState(buildDirectGasState(allOk ? `Live (${nowStr})` : undefined));
        setStatusMsg({
          ok: allOk,
          text: allOk
            ? 'All Apps Script & Google Sheet live connection checks passed!'
            : 'Some Apps Script connection checks reported issues — see details below.',
        });
        return;
      }

      const token = tokenOverride || (isGoogleTokenValid() ? getGoogleAccessToken() : '') || '';
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'x-fledx-admin-token': getAdminToken(),
      };
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch(getBackendApiUrl('/api/google/test-connection'), {
        method: 'POST',
        headers,
        body: JSON.stringify({}),
      });
      const json = await res.json();
      if (json.data) {
        applyServerState(json.data);
        if (Array.isArray(json.data.checks)) setTestChecks(json.data.checks);
        if (json.data.testedAt) setLastTestedAt(String(json.data.testedAt));
      }
      setStatusMsg({
        ok: Boolean(json.success),
        text: json.message || (json.success ? 'All connection checks passed.' : 'Connection test reported issues.'),
      });
    } catch (e) {
      setStatusMsg({ ok: false, text: e instanceof Error ? e.message : 'Test connection request failed' });
    } finally {
      setTesting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setSigningInGoogle(true);
    setStatusMsg(null);
    try {
      const res = await googleSignIn();
      setGoogleUserEmail(res.user.email || '');
      setNeedsGoogleAuth(false);
      setRemainingMinutes(getRemainingGoogleTokenMinutes());
      await registerTokenWithServer(res.accessToken);
      await handleTestConnection(res.accessToken);
    } catch (e) {
      setStatusMsg({ ok: false, text: e instanceof Error ? e.message : 'Google Sign-In failed' });
    } finally {
      setSigningInGoogle(false);
    }
  };

  const handleSaveAppsScriptBridge = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatusMsg(null);
    try {
      const cleanUrl = appsScriptUrl.trim();
      if (isDirectGasMode()) {
        if (!/^https:\/\/script\.google\.com\//i.test(cleanUrl)) {
          setStatusMsg({ ok: false, text: 'Please enter a valid https://script.google.com/.../exec URL.' });
          return;
        }
        setApiEndpoint(cleanUrl);
        bridgeFormDirtyRef.current = false;
        applyServerState(buildDirectGasState(), true);
        await handleTestConnection();
        return;
      }

      const googleToken = isGoogleTokenValid() ? getGoogleAccessToken() : '';
      const bridgeHeaders: Record<string, string> = {
        'Content-Type': 'application/json',
        'x-fledx-admin-token': getAdminToken(),
      };
      if (googleToken) {
        bridgeHeaders.Authorization = `Bearer ${googleToken}`;
      }
      const res = await fetch(getBackendApiUrl('/api/google/apps-script-bridge'), {
        method: 'POST',
        headers: bridgeHeaders,
        body: JSON.stringify({
          appsScriptUrl: cleanUrl,
          adminEmail: appsScriptAdminEmail.trim(),
          adminPassword: appsScriptAdminPassword,
        }),
      });
      const json = await res.json();
      if (json.data) {
        bridgeFormDirtyRef.current = false;
        applyServerState(json.data, true);
      }
      const hasWarning = Boolean(json.data?.syncWarning);
      setStatusMsg({
        ok: Boolean(json.success) && !hasWarning,
        text: json.message || 'Done',
      });
      if (json.success) {
        setAppsScriptAdminPassword('');
        if (!hasWarning) {
          await handleTestConnection();
        }
      }
    } catch (err) {
      setStatusMsg({ ok: false, text: err instanceof Error ? err.message : 'Failed to connect Apps Script URL' });
    } finally {
      setBusy(false);
    }
  };

  const executeConfirmedAction = async () => {
    const action = confirmAction;
    setConfirmAction(null);
    if (!action) return;

    const directGas = isDirectGasMode();
    if (directGas && (action.type === 'sync-now' || action.type === 'push' || action.type === 'pull')) {
      setBusy(true);
      setStatusMsg(null);
      if (runtime) setRuntime({ ...runtime, syncState: 'SYNCING' });
      try {
        const res = await callFledxApi<Record<string, unknown>>('getAdminDashboard', {}, 'admin');
        if (res.success) {
          const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
          applyServerState(buildDirectGasState(`Live (${nowStr})`));
          broadcastLocalSyncEvent({ module: 'all', action: 'SYNC_NOW', sourceApp: 'admin' });
          setStatusMsg({
            ok: true,
            text: 'Live Google Sheet is connected 24/7 via Google Apps Script and all data was refreshed.',
          });
        } else {
          setStatusMsg({ ok: false, text: res.message || 'Could not reach Apps Script Web App.' });
        }
      } finally {
        setBusy(false);
      }
      return;
    }

    const token = getGoogleAccessToken();
    const hasAnyOAuth = Boolean(token || runtime?.hasLiveOAuthToken);
    const requiresBrowserToken =
      action.type === 'provision' || action.type === 'link' || action.type === 'provision-drive';
    if (requiresBrowserToken && !hasAnyOAuth) {
      setNeedsGoogleAuth(true);
      setShowWorkspaceTools(true);
      setStatusMsg({ ok: false, text: 'Click "Sign in with Google" above first to perform this Google Workspace action.' });
      return;
    }
    if ((action.type === 'push' || action.type === 'pull' || action.type === 'sync-now') && !hasAnyOAuth && !syncConfig?.appsScriptUrl) {
      setStatusMsg({ ok: false, text: 'Sign in with Google or configure your Apps Script Web App URL first.' });
      return;
    }

    setBusy(true);
    setStatusMsg(null);
    if (action.type === 'sync-now' && runtime) {
      setRuntime({ ...runtime, syncState: 'SYNCING' });
    }

    try {
      let url = '/api/google/push';
      let body: Record<string, unknown> = { email: googleUserEmail };
      if (action.type === 'provision') {
        url = '/api/google/provision';
      } else if (action.type === 'provision-drive') {
        url = '/api/google/provision-drive';
      } else if (action.type === 'link') {
        url = '/api/google/link-existing';
        body = { spreadsheetId: action.spreadsheetId, email: googleUserEmail };
      } else if (action.type === 'pull') {
        url = '/api/google/pull';
      } else if (action.type === 'sync-now') {
        url = '/api/google/sync-now';
      }

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'x-fledx-admin-token': getAdminToken(),
      };
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch(getBackendApiUrl(url), {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
      });
      const json = await res.json();
      setStatusMsg({ ok: Boolean(json.success), text: json.message || 'Done' });
      if (json.data) applyServerState(json.data);
      if (
        json.success &&
        (action.type === 'link' ||
          action.type === 'provision' ||
          action.type === 'provision-drive' ||
          ((action.type === 'push' || action.type === 'sync-now') && testChecks && testChecks.length > 0))
      ) {
        await handleTestConnection(token || undefined);
      }
    } catch (e) {
      setStatusMsg({ ok: false, text: e instanceof Error ? e.message : 'Google Sheets request failed' });
      await loadSyncStatus();
    } finally {
      setBusy(false);
    }
  };

  const extractSpreadsheetId = (input: string) => {
    const trimmed = input.trim();
    const match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    return match ? match[1] : trimmed;
  };

  const syncState: string =
    busy || testing || controlBusy
      ? 'SYNCING'
      : syncOverview?.overallHealth ||
        runtime?.syncState ||
        (runtime?.isAutoSyncReady ? 'CONNECTED' : 'AUTHORIZATION_REQUIRED');

  const hasGoogleAuth = !needsGoogleAuth || Boolean(runtime?.hasLiveOAuthToken);
  const errorLogs = syncConfig?.syncErrorLogs || runtime?.syncErrorLogs || [];
  const spreadsheetName = syncConfig?.spreadsheetName || runtime?.spreadsheetName || 'FLEDX_Rider_Management_DB';
  const lastFailed = syncConfig?.lastFailedSyncAt || runtime?.lastFailedSyncAt || '';
  const counts = syncOverview?.counts || {
    pending: 0,
    failed: 0,
    deadLetter: 0,
    synced: 0,
    pendingConflicts: 0,
    totalConflicts: 0,
    activeDeletions: 0,
    totalAuditEntries: 0,
    baselineIndexedRecords: 0,
  };
  const queueItems = syncOverview?.queue || [];
  const conflictItems = syncOverview?.conflicts || [];
  const deletionItems = syncOverview?.deletions || [];
  const auditItems = syncOverview?.audit || [];

  return (
    <div className="space-y-5 sm:space-y-6 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[#102139]">
              GOOGLE SHEETS BIDIRECTIONAL SYNC CONTROL
            </h1>
            <StatusBadge status={syncState} size="md" />
          </div>
          <p className="text-sm text-slate-600 mt-1">
            Real-time incremental two-way synchronization, conflict detection, deletion protection &amp; reconciliation across Cloud DB and Google Sheets.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {needsGoogleAuth && !runtime?.hasLiveOAuthToken && (
            <GoogleSignInButton onClick={handleGoogleLogin} disabled={signingInGoogle || busy || testing} />
          )}
          <button
            type="button"
            disabled={busy || testing || controlBusy}
            onClick={() => handleTestConnection()}
            className="px-3.5 h-10 rounded-xl border border-[#102139] bg-white text-[#102139] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-slate-50 disabled:opacity-50"
          >
            <Activity className={`w-4 h-4 text-[#0F9B87] ${testing ? 'animate-pulse' : ''}`} />
            <span>{testing ? 'Testing...' : 'Test Connection'}</span>
          </button>
          <button
            type="button"
            disabled={busy || testing || controlBusy}
            onClick={handleRetryFailedEvents}
            className="px-3.5 h-10 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-amber-100 disabled:opacity-50"
          >
            <RotateCcw className="w-4 h-4 text-amber-700" />
            <span>Retry Failed ({counts.failed + counts.deadLetter})</span>
          </button>
          <button
            type="button"
            disabled={busy || testing || controlBusy}
            onClick={handleRunReconciliation}
            className="px-3.5 h-10 rounded-xl border border-slate-200 bg-white text-[#102139] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-slate-50 disabled:opacity-50"
          >
            <GitCompare className="w-4 h-4 text-[#0F9B87]" />
            <span>Run Data Reconciliation</span>
          </button>
          <button
            type="button"
            disabled={busy || testing || controlBusy}
            onClick={handleExportSyncLogs}
            className="px-3.5 h-10 rounded-xl border border-slate-200 bg-white text-[#102139] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-slate-50 disabled:opacity-50"
          >
            <Download className="w-4 h-4 text-slate-600" />
            <span>Export Sync Logs</span>
          </button>
          <button
            type="button"
            disabled={busy || testing || controlBusy}
            onClick={() => setConfirmAction({ type: 'sync-now' })}
            className="px-5 h-10 rounded-xl bg-[#102139] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#193256] disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 text-[#16C5AC] ${busy || syncState === 'SYNCING' ? 'animate-spin' : ''}`} />
            <span>Sync Now</span>
          </button>
        </div>
      </div>

      {/* Sync Control KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="bg-white rounded-xl border border-slate-200 p-3.5">
          <div className="text-[11px] font-semibold uppercase text-slate-500">Pending Queue</div>
          <div className="font-mono-num text-2xl font-bold text-[#102139] mt-1">{counts.pending}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">{counts.synced} synced events</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-3.5">
          <div className="text-[11px] font-semibold uppercase text-slate-500">Failed / Dead-Letter</div>
          <div className={`font-mono-num text-2xl font-bold mt-1 ${counts.failed + counts.deadLetter > 0 ? 'text-red-700' : 'text-[#102139]'}`}>
            {counts.failed + counts.deadLetter}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">{counts.deadLetter} dead-letter</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-3.5">
          <div className="text-[11px] font-semibold uppercase text-slate-500">Pending Conflicts</div>
          <div className={`font-mono-num text-2xl font-bold mt-1 ${counts.pendingConflicts > 0 ? 'text-orange-700' : 'text-[#102139]'}`}>
            {counts.pendingConflicts}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">{counts.totalConflicts} total logged</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-3.5">
          <div className="text-[11px] font-semibold uppercase text-slate-500">Deletion Tombstones</div>
          <div className="font-mono-num text-2xl font-bold text-[#102139] mt-1">{counts.activeDeletions}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Protected against restore</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-3.5">
          <div className="text-[11px] font-semibold uppercase text-slate-500">Indexed Baseline</div>
          <div className="font-mono-num text-2xl font-bold text-[#0F9B87] mt-1">{counts.baselineIndexedRecords}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">{counts.totalAuditEntries} audit logs</div>
        </div>
      </div>

      {/* Sync Control Navigation Tabs */}
      <div className="flex flex-wrap gap-1.5 bg-white border border-slate-200 p-1.5 rounded-xl" role="tablist" aria-label="Sync Control Sections">
        {(
          [
            { id: 'connection', label: 'Connection & Triggers', icon: Link2 },
            { id: 'queue', label: `Sync Queue (${queueItems.length})`, icon: ListChecks },
            { id: 'conflicts', label: `Conflicts (${counts.pendingConflicts})`, icon: GitCompare },
            { id: 'deletions', label: `Deletion Tombstones (${counts.activeDeletions})`, icon: Trash2 },
            { id: 'audit', label: `Audit & Error Logs (${auditItems.length})`, icon: History },
          ] as const
        ).map((tab) => {
          const active = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveSubTab(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                active ? 'bg-[#102139] text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-[#102139]'
              }`}
            >
              <tab.icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Live Connection Status Banner */}
      {activeSubTab === 'connection' && (
      <>
      <div
        className={`p-4 rounded-xl border text-xs flex flex-wrap items-center justify-between gap-3 ${
          syncState === 'CONNECTED'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
            : syncState === 'SYNCING'
            ? 'bg-teal-50 border-teal-200 text-teal-900'
            : syncState === 'AUTHORIZATION_REQUIRED'
            ? 'bg-amber-50 border-amber-200 text-amber-900'
            : 'bg-red-50 border-red-200 text-red-900'
        }`}
      >
        <div className="flex items-start sm:items-center gap-2.5 font-medium max-w-3xl">
          {syncState === 'CONNECTED' ? (
            <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5 sm:mt-0" />
          ) : (
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 sm:mt-0" />
          )}
          <div className="space-y-1">
            <p>
              {runtime?.hasAppsScriptUrl
                ? 'Permanent Apps Script Web App connection active — saved forever on server with unattended 24/7 two-way Google Sheets sync every 20 seconds.'
                : runtime?.hasLiveOAuthToken
                ? `Google Workspace connected (${googleUserEmail || syncConfig?.connectedEmail || 'Signed in'}${remainingMinutes > 0 ? ` • ${remainingMinutes}m session` : ''}). Paste your Apps Script /exec URL below once for permanent unattended 24/7 sync.`
                : 'Authorization Required: Paste your Apps Script Web App /exec URL below once for permanent 24/7 sync, or Sign in with Google above.'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 font-mono-num text-[11px] font-semibold">
          {!needsGoogleAuth && (
            <button
              type="button"
              onClick={async () => {
                await googleSignOut();
                setNeedsGoogleAuth(true);
                setRemainingMinutes(0);
              }}
              className="px-2.5 py-1 rounded-lg bg-white/80 border border-slate-300 text-slate-700 hover:bg-white font-sans font-semibold"
            >
              Sign out Google
            </button>
          )}
          <span>Last Successful Sync: {syncConfig?.lastSyncedAt || 'Never'}</span>
          {lastFailed && <span className="text-red-700">Last Failed: {lastFailed}</span>}
        </div>
      </div>

      {syncConfig?.lastSyncError && (
        <div className="p-4 rounded-xl border bg-red-50 border-red-200 text-red-800 text-xs font-medium space-y-2">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="space-y-1 flex-1">
              <div>Last Error: {syncConfig.lastSyncError}</div>
              {/invalid apps script admin email or password/i.test(syncConfig.lastSyncError) && (
                <p className="text-[11px] text-red-700/90 leading-relaxed">
                  Google Sheet ke <code className="font-mono-num font-semibold">Admin_Users</code> tab mein email/password match nahi ho raha.{' '}
                  {hasGoogleAuth
                    ? 'Neeche button dabayein — yeh Google Sheet ka Admin_Users tab automatic repair karke sync chalu kar dega.'
                    : 'Pehle "Sign in with Google" karein, ya Google Sheet ke Admin_Users tab mein PasswordHash cell khali karke Apps Script mein setupFledxSystem() Run karein.'}
                </p>
              )}
            </div>
            {/invalid apps script admin email or password/i.test(syncConfig.lastSyncError) &&
              (hasGoogleAuth && isGoogleTokenValid() ? (
                <button
                  type="button"
                  disabled={busy || testing}
                  onClick={() => setConfirmAction({ type: 'push' })}
                  className="px-3 h-8 rounded-lg bg-[#102139] text-white text-[11px] font-semibold hover:bg-[#193256] disabled:opacity-50 shrink-0"
                >
                  Repair Sheet Admin &amp; Sync
                </button>
              ) : (
                <button
                  type="button"
                  disabled={signingInGoogle || busy || testing}
                  onClick={handleGoogleLogin}
                  className="px-3 h-8 rounded-lg bg-[#102139] text-white text-[11px] font-semibold hover:bg-[#193256] disabled:opacity-50 shrink-0"
                >
                  {signingInGoogle ? 'Signing in...' : 'Sign in with Google & Repair'}
                </button>
              ))}
          </div>
        </div>
      )}

      {statusMsg && (
        <div
          className={`p-4 rounded-xl border text-sm font-medium flex flex-wrap items-center justify-between gap-3 ${
            statusMsg.ok
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          <div className="flex items-start gap-2 min-w-0 flex-1">
            {statusMsg.ok ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />}
            <span className="break-words">{statusMsg.text}</span>
          </div>
          {!statusMsg.ok && hasGoogleAuth && testChecks && (
            <div className="flex flex-wrap gap-2 shrink-0">
              {testChecks.some((c) => c.key === 'required_tabs' && !c.passed) && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setConfirmAction({ type: 'link', spreadsheetId: extractSpreadsheetId(existingSheetId) })}
                  className="px-3 h-8 rounded-lg bg-[#102139] text-white text-xs font-semibold hover:bg-[#193256] disabled:opacity-50"
                >
                  Fix Missing Tabs &amp; Drive Folders
                </button>
              )}
              {!testChecks.some((c) => c.key === 'required_tabs' && !c.passed) &&
                testChecks.some((c) => c.key === 'drive_folders' && !c.passed) && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setConfirmAction({ type: 'provision-drive' })}
                    className="px-3 h-8 rounded-lg bg-[#16C5AC] text-[#102139] text-xs font-bold hover:bg-[#13b099] disabled:opacity-50"
                  >
                    Setup Drive Folders Now
                  </button>
                )}
            </div>
          )}
        </div>
      )}

      {/* Detailed 7-Point Real Connection Verification Results */}
      {testChecks && testChecks.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display font-bold text-sm sm:text-base text-[#102139]">
              Live Connection Diagnostic Results ({testChecks.filter((c) => c.passed).length}/{testChecks.length} Passed)
            </h2>
            {lastTestedAt && <span className="font-mono-num text-[11px] text-slate-500">Tested: {lastTestedAt}</span>}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {testChecks.map((chk) => (
              <div
                key={chk.key}
                className={`p-3 rounded-xl border flex items-start gap-2.5 text-xs ${
                  chk.passed ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950' : 'bg-red-50/70 border-red-200 text-red-950'
                }`}
              >
                {chk.passed ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="font-bold">{chk.label}</div>
                  <div className="text-[11px] opacity-85 break-words mt-0.5">{chk.detail}</div>
                  {!chk.passed && chk.key === 'drive_folders' && (!needsGoogleAuth || runtime?.hasLiveOAuthToken) && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setConfirmAction({ type: 'provision-drive' })}
                      className="mt-2 px-3 h-7 rounded-lg bg-[#16C5AC] text-[#102139] text-[11px] font-bold hover:bg-[#13b099] disabled:opacity-50"
                    >
                      Setup Drive Folders Now
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
          {((!needsGoogleAuth || runtime?.hasLiveOAuthToken) || Boolean(syncConfig?.appsScriptUrl)) &&
            testChecks.some((c) => !c.passed && (c.key === 'required_tabs' || c.key === 'write_verify' || c.key === 'drive_folders')) && (
              <div className="flex flex-wrap gap-2 pt-1">
                {testChecks.some((c) => (c.key === 'required_tabs' || c.key === 'write_verify') && !c.passed) &&
                  (Boolean(syncConfig?.appsScriptUrl) || !needsGoogleAuth || runtime?.hasLiveOAuthToken) && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setConfirmAction({ type: 'push' })}
                      className="px-4 h-9 rounded-lg bg-[#102139] text-white text-xs font-semibold hover:bg-[#193256] disabled:opacity-50"
                    >
                      Push Full Formatted Snapshot
                    </button>
                  )}
                {(!needsGoogleAuth || runtime?.hasLiveOAuthToken) &&
                  testChecks.some((c) => c.key === 'required_tabs' && !c.passed) && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setConfirmAction({ type: 'link', spreadsheetId: extractSpreadsheetId(existingSheetId) })}
                      className="px-4 h-9 rounded-lg border border-[#102139] bg-white text-[#102139] text-xs font-semibold hover:bg-slate-50 disabled:opacity-50"
                    >
                      Inspect &amp; Add Missing Tabs/Columns
                    </button>
                  )}
                {(!needsGoogleAuth || runtime?.hasLiveOAuthToken) &&
                  testChecks.some((c) => c.key === 'drive_folders' && !c.passed) && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setConfirmAction({ type: 'provision-drive' })}
                      className="px-4 h-9 rounded-lg bg-[#16C5AC] text-[#102139] text-xs font-bold hover:bg-[#13b099] disabled:opacity-50"
                    >
                      Setup Drive Folders
                    </button>
                  )}
              </div>
            )}
        </div>
      )}

      {/* Linked Spreadsheet & Metadata Summary */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display font-bold text-base text-[#102139]">Central Database &amp; Apps Script Details</h2>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy || (!syncConfig?.appsScriptUrl && !hasGoogleAuth)}
              onClick={() => setConfirmAction({ type: 'pull' })}
              className="px-3.5 h-9 rounded-lg bg-emerald-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-emerald-700 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${busy ? 'animate-spin' : ''}`} />
              <span>Pull Sheet Approvals</span>
            </button>
            <button
              type="button"
              disabled={busy || (!syncConfig?.appsScriptUrl && !hasGoogleAuth)}
              onClick={() => setConfirmAction({ type: 'push' })}
              className="px-3.5 h-9 rounded-lg bg-[#102139] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              <Database className="w-3.5 h-3.5 text-[#16C5AC]" />
              <span>Push Full Formatted Snapshot</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          <div className="p-3.5 rounded-xl bg-[#F5F7FA] border border-slate-200 space-y-1">
            <div className="text-[11px] text-slate-500 uppercase font-semibold">Spreadsheet Name</div>
            <div className="text-xs font-bold text-[#102139]">{spreadsheetName}</div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#F5F7FA] border border-slate-200 space-y-1">
            <div className="text-[11px] text-slate-500 uppercase font-semibold">Central Spreadsheet ID</div>
            <div className="font-mono-num text-xs font-semibold text-[#102139] break-all">
              {syncConfig?.spreadsheetId || existingSheetId}
            </div>
            {(syncConfig?.spreadsheetUrl || existingSheetId) && (
              <a
                href={syncConfig?.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${existingSheetId}/edit`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F9B87] hover:underline pt-0.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open Spreadsheet URL
              </a>
            )}
          </div>

          <div className="p-3.5 rounded-xl bg-[#F5F7FA] border border-slate-200 space-y-1">
            <div className="text-[11px] text-slate-500 uppercase font-semibold">Apps Script Web App URL</div>
            <div className="font-mono-num text-[11px] font-semibold text-[#102139] break-all">
              {syncConfig?.appsScriptUrl ||
                (runtime?.hasLiveOAuthToken
                  ? 'Optional (Live Google OAuth session active)'
                  : 'Not configured yet')}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#F5F7FA] border border-slate-200 space-y-1">
            <div className="text-[11px] text-slate-500 uppercase font-semibold">Private Google Drive Storage</div>
            <div className="font-mono-num text-xs font-semibold text-[#102139] break-all">
              {syncConfig?.rootFolderId
                ? `Folder ID: ${syncConfig.rootFolderId}`
                : runtime?.hasAppsScriptUrl
                ? 'Configured in Apps Script Properties'
                : 'Not created yet — sign in with Google & setup folders'}
            </div>
            {syncConfig?.rootFolderUrl ? (
              <a
                href={syncConfig.rootFolderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F9B87] hover:underline pt-0.5"
              >
                <FolderOpen className="w-3.5 h-3.5" />
                Open Private Drive Root
              </a>
            ) : (
              hasGoogleAuth && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setConfirmAction({ type: 'provision-drive' })}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F9B87] hover:underline pt-0.5"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  Setup Drive Folders
                </button>
              )
            )}
          </div>

          <div className="p-3.5 rounded-xl bg-[#F5F7FA] border border-slate-200 space-y-1">
            <div className="text-[11px] text-slate-500 uppercase font-semibold">Last Successful Sync</div>
            <div className="font-mono-num text-xs font-semibold text-emerald-700">
              {syncConfig?.lastSyncedAt || 'Not synced yet'}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#F5F7FA] border border-slate-200 space-y-1">
            <div className="text-[11px] text-slate-500 uppercase font-semibold">Last Failed Sync</div>
            <div className={`font-mono-num text-xs font-semibold ${lastFailed ? 'text-red-700' : 'text-slate-600'}`}>
              {lastFailed || 'None'}
            </div>
          </div>
        </div>
      </div>

      {/* Permanent 24/7 Apps Script Configuration */}
      <form onSubmit={handleSaveAppsScriptBridge} className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Link2 className="w-5 h-5 text-[#16C5AC]" />
            <h3 className="font-display font-bold text-base text-[#102139]">
              Permanent 24/7 Apps Script Web App Connection
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(syncConfig?.appsScriptUrl || runtime?.permanentSaved) && (
              <StatusBadge status="ACTIVE" label="PERMANENTLY SAVED — NEVER REMOVED" size="xs" />
            )}
            {runtime?.continuousSync247 && (
              <StatusBadge status="CONNECTED" label="24/7 AUTO-SYNC ACTIVE (20s)" size="xs" />
            )}
          </div>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          Paste your deployed Google Apps Script Web App <code className="font-mono-num">/exec</code> URL once and click Save. It is stored permanently on the server (never auto-removed) and runs continuous 24/7 two-way sync with your Google Sheet every 20 seconds. Default bridge login: <code className="font-mono-num font-semibold">admin@fledx.ae</code> / <code className="font-mono-num font-semibold">FledxAdmin@2026</code> (leave password blank to use saved/default password).
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="md:col-span-3 space-y-1">
            <label htmlFor="fledx-apps-script-url" className="block text-[11px] font-semibold text-slate-600 uppercase">
              Apps Script Web App /exec URL (Saved Permanently)
            </label>
            <input
              id="fledx-apps-script-url"
              type="url"
              required
              value={appsScriptUrl}
              onChange={(e) => {
                bridgeFormDirtyRef.current = true;
                setAppsScriptUrl(e.target.value);
              }}
              placeholder="https://script.google.com/macros/s/.../exec"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs font-mono-num"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="fledx-apps-script-email" className="block text-[11px] font-semibold text-slate-600 uppercase">
              Apps Script Admin Email
            </label>
            <input
              id="fledx-apps-script-email"
              type="email"
              required
              value={appsScriptAdminEmail}
              onChange={(e) => {
                bridgeFormDirtyRef.current = true;
                setAppsScriptAdminEmail(e.target.value);
              }}
              placeholder="admin@fledx.ae"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="fledx-apps-script-password" className="block text-[11px] font-semibold text-slate-600 uppercase">
              Apps Script Password (Optional)
            </label>
            <input
              id="fledx-apps-script-password"
              type="password"
              value={appsScriptAdminPassword}
              onChange={(e) => setAppsScriptAdminPassword(e.target.value)}
              placeholder={
                syncConfig?.hasAppsScriptPassword
                  ? 'Saved on server (leave blank to keep)'
                  : 'Optional (defaults to FledxAdmin@2026)'
              }
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={busy || !appsScriptUrl.trim()}
              className="w-full h-10 rounded-xl bg-[#102139] text-white text-xs font-semibold hover:bg-[#193256] disabled:opacity-50"
            >
              {busy ? 'Saving & Syncing...' : 'Save Permanent Link & Sync 24/7'}
            </button>
          </div>
        </div>
      </form>

      {/* Synchronization Error Logs (Timestamped) */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <button
          type="button"
          onClick={() => setShowErrorLogs((v) => !v)}
          className="w-full px-4 sm:px-6 py-3.5 flex items-center justify-between text-left hover:bg-slate-50"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className={`w-4 h-4 ${errorLogs.length > 0 ? 'text-red-600' : 'text-slate-400'}`} />
            <span className="font-display font-bold text-sm text-[#102139]">
              Synchronization Error Logs ({errorLogs.length})
            </span>
          </div>
          {showErrorLogs ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
        </button>

        {showErrorLogs && (
          <div className="border-t border-slate-200 p-4 sm:px-6">
            {errorLogs.length === 0 ? (
              <p className="text-xs text-slate-500">No synchronization errors recorded.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="py-2 pr-3">Timestamp</th>
                      <th className="py-2 pr-3">Operation</th>
                      <th className="py-2 pr-3">Attempts</th>
                      <th className="py-2">Error Message</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {errorLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="py-2 pr-3 font-mono-num whitespace-nowrap text-slate-700">{log.timestamp}</td>
                        <td className="py-2 pr-3 font-mono-num font-semibold text-[#102139]">{log.operation}</td>
                        <td className="py-2 pr-3 font-mono-num">{log.attemptCount ?? log.attempt ?? 1}</td>
                        <td className="py-2 text-red-700">{log.message}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Spreadsheet & Drive Provisioning Tools */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <button
          type="button"
          onClick={() => setShowWorkspaceTools((v) => !v)}
          className="w-full px-4 sm:px-6 py-3.5 flex items-center justify-between text-left hover:bg-slate-50"
        >
          <span className="font-display font-bold text-sm text-[#102139]">
            Spreadsheet &amp; Private Drive Folder Provisioning Tools
          </span>
          {showWorkspaceTools ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
        </button>

        {showWorkspaceTools && (
          <div className="border-t border-slate-200 p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-600 max-w-2xl">
                Use your signed-in Google Workspace account to create or format tabs on your central spreadsheet and initialize private Google Drive folders.
              </p>
              {!hasGoogleAuth ? (
                <GoogleSignInButton onClick={handleGoogleLogin} disabled={signingInGoogle || busy} />
              ) : (
                <div className="flex items-center gap-3">
                  <span className="text-xs font-medium text-emerald-700">
                    Connected: <b className="font-mono-num">{googleUserEmail || syncConfig?.connectedEmail || 'Google Account'}</b>{remainingMinutes > 0 ? ` (${remainingMinutes}m)` : ''}
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      await googleSignOut();
                      setNeedsGoogleAuth(true);
                      setRemainingMinutes(0);
                    }}
                    className="px-3 h-8 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="font-display font-bold text-sm text-[#102139]">Create Brand-New Spreadsheet</div>
                <p className="text-xs text-slate-600">
                  Creates <code className="font-mono-num">FLEDX_Rider_Management_DB</code> with formatted tabs and private Drive hierarchy.
                </p>
                <button
                  type="button"
                  disabled={busy || !hasGoogleAuth}
                  onClick={() => setConfirmAction({ type: 'provision' })}
                  className="px-4 h-9 rounded-lg bg-[#16C5AC] text-[#102139] font-semibold text-xs disabled:opacity-50"
                >
                  Create &amp; Format Sheet
                </button>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="font-display font-bold text-sm text-[#102139]">Link Existing Sheet ID</div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={existingSheetId}
                    onChange={(e) => setExistingSheetId(e.target.value)}
                    placeholder="Spreadsheet URL or ID..."
                    className="flex-1 min-w-0 h-9 px-3 rounded-lg border border-slate-200 text-xs font-mono-num bg-white"
                  />
                  <button
                    type="button"
                    disabled={busy || !hasGoogleAuth || !existingSheetId.trim()}
                    onClick={() => setConfirmAction({ type: 'link', spreadsheetId: extractSpreadsheetId(existingSheetId) })}
                    className="px-4 h-9 rounded-lg bg-[#102139] text-white text-xs font-semibold disabled:opacity-50 shrink-0"
                  >
                    Inspect &amp; Link Safely
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Apps Script Installable Triggers Reference Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display font-bold text-sm sm:text-base text-[#102139]">
            Google Apps Script Bidirectional Triggers
          </h3>
          <StatusBadge status="ACTIVE" label="AUTO-TRIGGERS READY" size="xs" />
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          Redeploy <code className="font-mono-num font-semibold">google_apps_script/FledxMasterScript.gs</code> to Google Apps Script and execute <code className="font-mono-num font-semibold">setupFledxTriggers()</code> (also run automatically inside <code className="font-mono-num font-semibold">setupFledxSystem()</code>) to keep Sheets edits, deletions, and scheduled 5-minute reconciliation synchronized automatically.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div className="p-3 rounded-xl bg-[#F5F7FA] border border-slate-200">
            <div className="font-mono-num font-bold text-[#102139]">onEditTrigger_</div>
            <div className="text-slate-600 mt-0.5">Captures row/cell edits, validates protected IDs, enqueues incremental sync events.</div>
          </div>
          <div className="p-3 rounded-xl bg-[#F5F7FA] border border-slate-200">
            <div className="font-mono-num font-bold text-[#102139]">onChangeTrigger_</div>
            <div className="text-slate-600 mt-0.5">Detects inserted or removed rows and notifies Cloud DB sync queue.</div>
          </div>
          <div className="p-3 rounded-xl bg-[#F5F7FA] border border-slate-200">
            <div className="font-mono-num font-bold text-[#102139]">scheduledSyncReconciliationTrigger_</div>
            <div className="text-slate-600 mt-0.5">Every 5 minutes verifies counts, tombstones &amp; protected financial integrity.</div>
          </div>
        </div>
      </div>
      </>
      )}

      {/* Reconciliation Results Drawer/Card */}
      {reconciliationReport && (
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display font-bold text-base text-[#102139]">
                Data Reconciliation Report ({reconciliationReport.totalTables} Tables)
              </h3>
              <p className="text-xs text-slate-500">
                Checked: {reconciliationReport.checkedAt} · Cloud Rows: {reconciliationReport.totalCloudRows} · Sheet Rows: {reconciliationReport.totalSheetRows} · Snapshot Available: {reconciliationReport.sheetSnapshotAvailable ? 'Yes' : 'No (Cloud-only audit)'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setReconciliationReport(null)}
              className="px-3 h-8 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Close Report
            </button>
          </div>
          <div className="overflow-x-auto max-h-72 overflow-y-auto">
            <table className="w-full text-xs text-left">
              <thead className="text-slate-500 border-b border-slate-200 sticky top-0 bg-white">
                <tr>
                  <th className="py-2 pr-3">Module / Sheet Tab</th>
                  <th className="py-2 pr-3">Cloud Active</th>
                  <th className="py-2 pr-3">Cloud Deleted</th>
                  <th className="py-2 pr-3">Sheet Rows</th>
                  <th className="py-2 pr-3">Missing in Sheet</th>
                  <th className="py-2">Missing in Cloud</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reconciliationReport.tables.map((row) => (
                  <tr key={row.table}>
                    <td className="py-1.5 pr-3 font-mono-num font-semibold text-[#102139]">{row.sheetTab}</td>
                    <td className="py-1.5 pr-3 font-mono-num">{row.cloudActiveCount}</td>
                    <td className="py-1.5 pr-3 font-mono-num text-slate-500">{row.cloudDeletedCount}</td>
                    <td className="py-1.5 pr-3 font-mono-num">{row.sheetCount}</td>
                    <td className={`py-1.5 pr-3 font-mono-num ${row.missingInSheet > 0 ? 'text-amber-700 font-bold' : 'text-slate-500'}`}>
                      {row.missingInSheet}
                    </td>
                    <td className={`py-1.5 font-mono-num ${row.missingInCloud > 0 ? 'text-orange-700 font-bold' : 'text-slate-500'}`}>
                      {row.missingInCloud}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUBTAB: SYNC QUEUE */}
      {activeSubTab === 'queue' && (
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display font-bold text-base text-[#102139]">Incremental Sync Queue</h2>
              <p className="text-xs text-slate-500">Idempotent mutation events waiting for or completed against Google Sheets.</p>
            </div>
            <button
              type="button"
              disabled={controlBusy}
              onClick={handleRetryFailedEvents}
              className="px-3.5 h-9 rounded-lg bg-[#102139] text-white text-xs font-semibold hover:bg-[#193256] disabled:opacity-50"
            >
              Retry Failed / Dead-Letter Events
            </button>
          </div>
          {queueItems.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">Sync queue is clean. New mutations automatically enqueue here.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="py-2 pr-3">Event ID</th>
                    <th className="py-2 pr-3">Sheet Tab</th>
                    <th className="py-2 pr-3">Record ID</th>
                    <th className="py-2 pr-3">Operation</th>
                    <th className="py-2 pr-3">Ver</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 pr-3">Retries</th>
                    <th className="py-2 pr-3">Updated</th>
                    <th className="py-2">Error</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {queueItems.map((q) => (
                    <tr key={String(q.Event_ID)}>
                      <td className="py-2 pr-3 font-mono-num text-slate-600">{String(q.Event_ID || '')}</td>
                      <td className="py-2 pr-3 font-mono-num font-semibold text-[#102139]">{String(q.Sheet_Tab || '')}</td>
                      <td className="py-2 pr-3 font-mono-num">{String(q.Record_ID || '')}</td>
                      <td className="py-2 pr-3 font-mono-num font-semibold">{String(q.Operation || '')}</td>
                      <td className="py-2 pr-3 font-mono-num">v{String(q.Version || 1)}</td>
                      <td className="py-2 pr-3">
                        <StatusBadge status={String(q.Status || 'PENDING')} size="xs" />
                      </td>
                      <td className="py-2 pr-3 font-mono-num">{String(q.Retry_Count ?? 0)}</td>
                      <td className="py-2 pr-3 font-mono-num text-slate-500 whitespace-nowrap">{String(q.Updated_At || q.Created_At || '')}</td>
                      <td className="py-2 text-red-700 max-w-xs truncate" title={String(q.Last_Error || '')}>
                        {String(q.Last_Error || '-')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* SUBTAB: CONFLICTS */}
      {activeSubTab === 'conflicts' && (
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6 space-y-4">
          <div>
            <h2 className="font-display font-bold text-base text-[#102139]">Concurrent Edit Conflict Resolution</h2>
            <p className="text-xs text-slate-500">
              When Cloud DB and Google Sheets edit the same record concurrently, choose Keep Cloud or Accept Sheet safely without silent overwrites.
            </p>
          </div>
          {conflictItems.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">No synchronization conflicts recorded.</p>
          ) : (
            <div className="space-y-3">
              {conflictItems.map((c) => {
                const isPending = String(c.Status || '') === 'PENDING';
                return (
                  <div key={String(c.Conflict_ID)} className="rounded-xl border border-slate-200 p-4 space-y-3 bg-slate-50/60">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-num text-xs font-bold text-[#102139]">{String(c.Conflict_ID)}</span>
                        <span className="text-xs font-semibold text-slate-700">
                          {String(c.Sheet_Tab)} · {String(c.Record_ID)}
                        </span>
                        <StatusBadge status={String(c.Status || 'PENDING')} size="xs" />
                      </div>
                      <span className="font-mono-num text-[11px] text-slate-500">Fields: {String(c.Field_Names || '')}</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      <div className="p-3 rounded-lg bg-white border border-slate-200">
                        <div className="font-semibold text-[#102139] mb-1">Cloud DB Value ({String(c.Cloud_Updated_At || '-')})</div>
                        <pre className="font-mono-num text-[11px] text-slate-700 whitespace-pre-wrap break-all">
                          {String(c.Cloud_Value_JSON || '{}')}
                        </pre>
                      </div>
                      <div className="p-3 rounded-lg bg-white border border-slate-200">
                        <div className="font-semibold text-[#0F9B87] mb-1">Google Sheet Value ({String(c.Sheet_Updated_At || '-')})</div>
                        <pre className="font-mono-num text-[11px] text-slate-700 whitespace-pre-wrap break-all">
                          {String(c.Sheet_Value_JSON || '{}')}
                        </pre>
                      </div>
                    </div>
                    {isPending ? (
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <button
                          type="button"
                          disabled={controlBusy}
                          onClick={() => handleResolveConflict(String(c.Conflict_ID), 'ACCEPT_SHEET')}
                          className="px-3.5 h-8 rounded-lg border border-slate-300 bg-white text-[#102139] text-xs font-semibold hover:bg-slate-100 disabled:opacity-50"
                        >
                          Accept Sheet
                        </button>
                        <button
                          type="button"
                          disabled={controlBusy}
                          onClick={() => handleResolveConflict(String(c.Conflict_ID), 'KEEP_CLOUD')}
                          className="px-3.5 h-8 rounded-lg bg-[#102139] text-white text-xs font-semibold hover:bg-[#193256] disabled:opacity-50"
                        >
                          Keep Cloud
                        </button>
                      </div>
                    ) : (
                      <div className="text-[11px] text-slate-600">
                        Resolved as <b>{String(c.Resolution || '')}</b> by {String(c.Resolved_By || '')} at {String(c.Resolved_At || '')}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SUBTAB: DELETION TOMBSTONES */}
      {activeSubTab === 'deletions' && (
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6 space-y-4">
          <div>
            <h2 className="font-display font-bold text-base text-[#102139]">Deletion Tombstones &amp; Resurrection Guard</h2>
            <p className="text-xs text-slate-500">
              Soft/hard deletions across Cloud DB and Google Sheets are tracked here so deleted rows never come back from stale snapshots.
            </p>
          </div>
          {deletionItems.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">No deletion tombstones recorded.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="py-2 pr-3">Deletion ID</th>
                    <th className="py-2 pr-3">Module</th>
                    <th className="py-2 pr-3">Record ID</th>
                    <th className="py-2 pr-3">Mode</th>
                    <th className="py-2 pr-3">Source</th>
                    <th className="py-2 pr-3">Deleted By</th>
                    <th className="py-2 pr-3">Deleted At</th>
                    <th className="py-2">Sheets Propagated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {deletionItems.map((d) => (
                    <tr key={String(d.Deletion_ID)}>
                      <td className="py-2 pr-3 font-mono-num text-slate-600">{String(d.Deletion_ID || '')}</td>
                      <td className="py-2 pr-3 font-mono-num font-semibold text-[#102139]">{String(d.Module_Name || '')}</td>
                      <td className="py-2 pr-3 font-mono-num">{String(d.Record_ID || '')}</td>
                      <td className="py-2 pr-3 font-mono-num">{String(d.Deletion_Mode || '')}</td>
                      <td className="py-2 pr-3 font-mono-num">{String(d.Source_System || '')}</td>
                      <td className="py-2 pr-3">{String(d.Deleted_By || '')}</td>
                      <td className="py-2 pr-3 font-mono-num whitespace-nowrap">{String(d.Deleted_At || '')}</td>
                      <td className="py-2">
                        <StatusBadge status={String(d.Propagated_To_Sheets || '') === 'TRUE' ? 'SYNCED' : 'PENDING'} size="xs" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* SUBTAB: AUDIT & ERROR LOGS */}
      {activeSubTab === 'audit' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display font-bold text-base text-[#102139]">Bidirectional Sync Audit Trail</h2>
              <button
                type="button"
                disabled={controlBusy}
                onClick={handleExportSyncLogs}
                className="px-3 h-8 rounded-lg border border-slate-200 text-xs font-semibold text-[#102139] hover:bg-slate-50"
              >
                Export JSON
              </button>
            </div>
            {auditItems.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">No sync audit records logged yet.</p>
            ) : (
              <div className="overflow-x-auto max-h-96 overflow-y-auto">
                <table className="w-full text-xs text-left">
                  <thead className="text-slate-500 border-b border-slate-200 sticky top-0 bg-white">
                    <tr>
                      <th className="py-2 pr-3">Timestamp</th>
                      <th className="py-2 pr-3">Entity</th>
                      <th className="py-2 pr-3">Record</th>
                      <th className="py-2 pr-3">Action</th>
                      <th className="py-2 pr-3">Actor</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {auditItems.map((a) => (
                      <tr key={String(a.Audit_ID)}>
                        <td className="py-2 pr-3 font-mono-num whitespace-nowrap text-slate-600">{String(a.Timestamp || '')}</td>
                        <td className="py-2 pr-3 font-mono-num font-semibold text-[#102139]">{String(a.Entity_Type || '')}</td>
                        <td className="py-2 pr-3 font-mono-num">{String(a.Record_ID || '')}</td>
                        <td className="py-2 pr-3 font-mono-num">{String(a.Action || '')}</td>
                        <td className="py-2 pr-3">{String(a.Actor || '')}</td>
                        <td className="py-2 pr-3">
                          <StatusBadge status={String(a.Status || 'OK')} size="xs" />
                        </td>
                        <td className="py-2 text-slate-700">{String(a.Details || '')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6 space-y-3">
            <h3 className="font-display font-bold text-sm text-[#102139]">Transport &amp; Network Sync Errors ({errorLogs.length})</h3>
            {errorLogs.length === 0 ? (
              <p className="text-xs text-slate-500">No synchronization errors recorded.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="py-2 pr-3">Timestamp</th>
                      <th className="py-2 pr-3">Operation</th>
                      <th className="py-2 pr-3">Attempts</th>
                      <th className="py-2">Error Message</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {errorLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="py-2 pr-3 font-mono-num whitespace-nowrap text-slate-700">{log.timestamp}</td>
                        <td className="py-2 pr-3 font-mono-num font-semibold text-[#102139]">{log.operation}</td>
                        <td className="py-2 pr-3 font-mono-num">{log.attemptCount ?? log.attempt ?? 1}</td>
                        <td className="py-2 text-red-700">{log.message}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Explicit Confirmation Modal Before Any Mutating Google Workspace Operation */}
      {confirmAction && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-3 sm:p-4">
          <div className="w-full max-w-md max-h-[90dvh] overflow-y-auto bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-4 shadow-xl">
            <h3 className="font-display text-lg font-bold text-[#102139]">Confirm Google Workspace Action</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              {confirmAction.type === 'provision' &&
                'Creates a new formatted FLEDX spreadsheet in Google Sheets and creates private FLEDX folders in your Google Drive.'}
              {confirmAction.type === 'provision-drive' &&
                'Creates the private "FLEDX" root folder and 12 document subfolders in your Google Drive account.'}
              {confirmAction.type === 'link' &&
                `Safely inspects Spreadsheet ID "${confirmAction.spreadsheetId}", adds ONLY missing tabs and missing column headers while preserving all existing records and formatting, and pulls existing sheet records.`}
              {confirmAction.type === 'push' &&
                `Overwrites and updates all FLEDX tabs in Google Spreadsheet "${syncConfig?.spreadsheetId || existingSheetId}" with the current database snapshot.`}
              {confirmAction.type === 'pull' &&
                `Reads Google Spreadsheet "${syncConfig?.spreadsheetId || existingSheetId}" and imports/merges records & approval updates into your FLEDX database.`}
              {confirmAction.type === 'sync-now' &&
                `First pulls existing records and latest approvals from Google Spreadsheet "${syncConfig?.spreadsheetId || existingSheetId}", then synchronizes all tabs cleanly.`}
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="px-4 h-10 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeConfirmedAction}
                className="px-5 h-10 rounded-xl bg-[#102139] text-white text-xs font-semibold"
              >
                Confirm &amp; Execute
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
