import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FolderOpen,
  HardDrive,
  Plus,
  RefreshCw,
  Search,
  Shield,
  Trash2,
  UserCheck,
  UserX,
  X,
} from 'lucide-react';
import { callFledxApi } from '../services/fledxClient.ts';
import {
  getGoogleAccessToken,
  getGoogleUserEmail,
  googleSignInForAdmin,
  isGoogleTokenValid,
} from '../services/googleAuth.ts';
import { AdminGoogleSignInButton } from './AdminGoogleSignInButton.tsx';
import {
  CENTRAL_DRIVE_SUBFOLDERS,
  FLEDX_ADMIN_MODULES,
  getDefaultPermissionsForRole,
  getSharingStatusLabel,
  normalizeSharingStatus,
  type AdminModuleKey,
  type AdminModulePermission,
  type AdminRole,
} from '../utils/adminAccess.ts';

interface AdminManagementPanelProps {
  currentAdmin: Record<string, unknown>;
  adminUsers: Array<Record<string, unknown>>;
  notify: (ok: boolean, message: string) => void;
  onRefresh: () => Promise<unknown> | void;
  onOpenResetPin: (target: { AdminID: string; AdminName: string; PIN: string }) => void;
  onRevokeSessions: (adminId: string) => Promise<void>;
}

interface CentralResourcesInfo {
  spreadsheetId: string;
  spreadsheetUrl: string;
  rootFolderId: string;
  rootFolderUrl: string;
  subfolders: Record<string, string>;
}

function sharingBadgeClass(statusRaw: unknown): string {
  const st = normalizeSharingStatus(statusRaw);
  switch (st) {
    case 'SHARED_SUCCESSFULLY':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'SHARING_PENDING':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'SHARING_FAILED':
      return 'bg-red-50 text-red-700 border-red-200';
    case 'ACCESS_REVOKED':
      return 'bg-slate-100 text-slate-600 border-slate-300';
    default:
      return 'bg-slate-50 text-slate-500 border-slate-200';
  }
}

export const AdminManagementPanel: React.FC<AdminManagementPanelProps> = ({
  currentAdmin,
  adminUsers,
  notify,
  onRefresh,
  onOpenResetPin,
  onRevokeSessions,
}) => {
  const isSuperAdmin = String(currentAdmin.Role || '').toUpperCase() === 'SUPER_ADMIN';
  const [googleEmail, setGoogleEmail] = useState<string>(() => (isGoogleTokenValid() ? getGoogleUserEmail() : ''));
  const [connectingGoogle, setConnectingGoogle] = useState(false);
  const [busyId, setBusyId] = useState<string>('');
  const [central, setCentral] = useState<CentralResourcesInfo>({
    spreadsheetId: '',
    spreadsheetUrl: '',
    rootFolderId: '',
    rootFolderUrl: '',
    subfolders: {},
  });

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showAddForm, setShowAddForm] = useState(false);

  const [newAdmin, setNewAdmin] = useState({
    AdminName: '',
    AdminEmail: '',
    Password: '',
    PIN: '',
    Role: 'ADMIN' as AdminRole,
    ApproveImmediately: true,
    Permissions: getDefaultPermissionsForRole('ADMIN') as Record<AdminModuleKey, AdminModulePermission>,
  });

  const [editTarget, setEditTarget] = useState<{
    AdminID: string;
    AdminName: string;
    AdminEmail: string;
    Role: AdminRole;
    Permissions: Record<AdminModuleKey, AdminModulePermission>;
  } | null>(null);

  const [confirmAction, setConfirmAction] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    danger?: boolean;
    onConfirm: () => Promise<void>;
  } | null>(null);

  const loadCentralResources = async () => {
    const res = await callFledxApi<CentralResourcesInfo>('getCentralResources', {}, 'admin');
    if (res.success && res.data) {
      setCentral(res.data);
    }
  };

  useEffect(() => {
    loadCentralResources();
  }, []);

  const connectGoogle = async () => {
    setConnectingGoogle(true);
    try {
      const res = await googleSignInForAdmin();
      setGoogleEmail(res.user.email || '');
      notify(true, `Connected Google account ${res.user.email || ''} for Drive & Sheets sharing.`);
    } catch (err) {
      notify(false, err instanceof Error ? err.message : 'Google sign-in was cancelled or blocked.');
    } finally {
      setConnectingGoogle(false);
    }
  };

  const withGooglePayload = (payload: Record<string, unknown>) => {
    const gToken = isGoogleTokenValid() ? getGoogleAccessToken() : '';
    return gToken ? { ...payload, googleAccessToken: gToken } : payload;
  };

  const handleSetupCentralDrive = async () => {
    let gToken = isGoogleTokenValid() ? getGoogleAccessToken() : '';
    if (!gToken) {
      try {
        setConnectingGoogle(true);
        const signed = await googleSignInForAdmin();
        gToken = signed.accessToken;
        setGoogleEmail(signed.user.email || '');
      } catch (err) {
        notify(false, err instanceof Error ? err.message : 'Google sign-in required to set up central Drive folders.');
        setConnectingGoogle(false);
        return;
      } finally {
        setConnectingGoogle(false);
      }
    }
    setBusyId('setup-drive');
    try {
      const res = await callFledxApi('ensureCentralDriveFolders', { googleAccessToken: gToken }, 'admin');
      notify(res.success, res.message);
      if (res.success) await loadCentralResources();
    } finally {
      setBusyId('');
    }
  };

  const runManageAdmin = async (op: string, extra: Record<string, unknown>, key?: string) => {
    setBusyId(key || op);
    try {
      const res = await callFledxApi(
        'manageAdminUser',
        withGooglePayload({ Operation: op, ...extra }),
        'admin'
      );
      notify(res.success, res.message);
      if (res.success) {
        await Promise.all([Promise.resolve(onRefresh()), loadCentralResources()]);
      }
      return res;
    } finally {
      setBusyId('');
    }
  };

  const filteredAdmins = useMemo(() => {
    const q = search.trim().toLowerCase();
    return adminUsers.filter((au) => {
      if (roleFilter !== 'ALL' && String(au.Role || '').toUpperCase() !== roleFilter) return false;
      if (statusFilter !== 'ALL' && String(au.Account_Status || '').toUpperCase() !== statusFilter) return false;
      if (!q) return true;
      return [au.AdminID, au.AdminName, au.AdminEmail, au.Role, au.Drive_Sharing_Status, au.Sheet_Sharing_Status]
        .some((v) => String(v || '').toLowerCase().includes(q));
    });
  }, [adminUsers, search, roleFilter, statusFilter]);

  const togglePerm = (
    perms: Record<AdminModuleKey, AdminModulePermission>,
    mod: AdminModuleKey,
    field: keyof AdminModulePermission
  ) => ({
    ...perms,
    [mod]: {
      ...perms[mod],
      [field]: !perms[mod][field],
    },
  });

  const configuredSubfoldersCount = CENTRAL_DRIVE_SUBFOLDERS.filter((name) => Boolean(central.subfolders?.[name])).length;

  return (
    <div className="space-y-4">
      {/* Central Google Drive & Master Sheet Status Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h3 className="font-display font-bold text-base text-[#102139] flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-[#0F9B87]" />
              Central Google Drive &amp; Master Google Sheet Access
            </h3>
            <p className="text-xs text-slate-500">
              One central FLEDX Google Drive folder (12 subfolders) and one Master Spreadsheet shared individually with each approved Admin&apos;s Gmail account.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {googleEmail ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Google Connected: {googleEmail}
              </span>
            ) : (
              isSuperAdmin && (
                <div className="w-56">
                  <AdminGoogleSignInButton
                    onClick={connectGoogle}
                    loading={connectingGoogle}
                    label="Connect Google for Sharing"
                    className="!h-9 !text-xs !rounded-lg"
                  />
                </div>
              )
            )}
            {isSuperAdmin && (
              <button
                type="button"
                disabled={busyId === 'setup-drive'}
                onClick={handleSetupCentralDrive}
                className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-lg bg-[#102139] text-white text-xs font-semibold hover:bg-[#1a3356] disabled:opacity-60"
              >
                <FolderOpen className="w-3.5 h-3.5" />
                {busyId === 'setup-drive' ? 'Configuring...' : 'Setup Central Drive Folders'}
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="font-bold text-[#102139]">Master Google Spreadsheet</div>
              <div className="font-mono-num text-slate-500 truncate mt-0.5">
                {central.spreadsheetId || 'Not linked yet — open Sync Settings'}
              </div>
            </div>
            {central.spreadsheetUrl && (
              <a
                href={central.spreadsheetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-[#0F9B87] font-semibold shrink-0 hover:bg-slate-50"
              >
                Open <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="font-bold text-[#102139]">
                Central Drive Folder ({configuredSubfoldersCount}/{CENTRAL_DRIVE_SUBFOLDERS.length} Subfolders)
              </div>
              <div className="font-mono-num text-slate-500 truncate mt-0.5">
                {central.rootFolderId || 'Not created yet — click Setup Central Drive Folders'}
              </div>
            </div>
            {central.rootFolderUrl && (
              <a
                href={central.rootFolderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-[#0F9B87] font-semibold shrink-0 hover:bg-slate-50"
              >
                Open <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Search, Filters & Add Admin Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[260px]">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search name, Gmail, ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 bg-white text-xs"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            aria-label="Filter by role"
            className="h-9 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-medium"
          >
            <option value="ALL">All Roles</option>
            <option value="SUPER_ADMIN">Super Admin</option>
            <option value="ADMIN">Admin</option>
            <option value="VIEWER">Viewer</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by account status"
            className="h-9 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-medium"
          >
            <option value="ALL">All Statuses</option>
            <option value="APPROVED">Approved</option>
            <option value="PENDING">Pending</option>
            <option value="DEACTIVATED">Deactivated</option>
            <option value="REMOVED">Removed</option>
          </select>
        </div>
        {isSuperAdmin && (
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-lg bg-[#16C5AC] text-[#102139] text-xs font-bold hover:opacity-90"
          >
            <Plus className="w-4 h-4" />
            Add Admin Gmail
          </button>
        )}
      </div>

      {/* Add New Admin Form (Super Admin Only) */}
      {isSuperAdmin && showAddForm && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const res = await runManageAdmin('ADD', {
              AdminName: newAdmin.AdminName,
              AdminEmail: newAdmin.AdminEmail,
              Password: newAdmin.Password,
              PIN: newAdmin.PIN || '1234',
              Role: newAdmin.Role,
              ApproveImmediately: newAdmin.ApproveImmediately,
              Permissions: newAdmin.Permissions,
            }, 'add-admin');
            if (res.success) {
              setNewAdmin({
                AdminName: '',
                AdminEmail: '',
                Password: '',
                PIN: '',
                Role: 'ADMIN',
                ApproveImmediately: true,
                Permissions: getDefaultPermissionsForRole('ADMIN'),
              });
              setShowAddForm(false);
            }
          }}
          className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h4 className="font-display font-bold text-sm text-[#102139] flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#0F9B87]" />
              Add New Administrator with Individual Gmail Access
            </h4>
            <button type="button" onClick={() => setShowAddForm(false)} aria-label="Close add admin form" className="text-slate-400 hover:text-slate-700">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            <input
              required
              placeholder="Admin Full Name"
              value={newAdmin.AdminName}
              onChange={(e) => setNewAdmin({ ...newAdmin, AdminName: e.target.value })}
              className="h-10 px-3 rounded-lg border border-slate-200 text-xs"
            />
            <input
              required
              type="email"
              placeholder="Gmail Address (e.g. name@gmail.com)"
              value={newAdmin.AdminEmail}
              onChange={(e) => setNewAdmin({ ...newAdmin, AdminEmail: e.target.value })}
              className="h-10 px-3 rounded-lg border border-slate-200 text-xs"
            />
            <input
              type="password"
              placeholder="Optional Password"
              value={newAdmin.Password}
              onChange={(e) => setNewAdmin({ ...newAdmin, Password: e.target.value })}
              className="h-10 px-3 rounded-lg border border-slate-200 text-xs"
            />
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              placeholder="4-Digit PIN (def: 1234)"
              value={newAdmin.PIN}
              onChange={(e) => setNewAdmin({ ...newAdmin, PIN: e.target.value.replace(/\D/g, '').slice(0, 4) })}
              className="h-10 px-3 rounded-lg border border-slate-200 text-xs font-mono-num"
            />
            <select
              value={newAdmin.Role}
              onChange={(e) => {
                const role = e.target.value as AdminRole;
                setNewAdmin({ ...newAdmin, Role: role, Permissions: getDefaultPermissionsForRole(role) });
              }}
              className="h-10 px-3 rounded-lg border border-slate-200 text-xs font-semibold"
            >
              <option value="ADMIN">ADMIN (Assigned Modules)</option>
              <option value="VIEWER">VIEWER (Read-Only)</option>
              <option value="SUPER_ADMIN">SUPER_ADMIN (Full Access)</option>
            </select>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={newAdmin.ApproveImmediately}
              onChange={(e) => setNewAdmin({ ...newAdmin, ApproveImmediately: e.target.checked })}
              className="rounded border-slate-300"
            />
            Approve immediately and automatically share Central Drive Folder &amp; Master Google Sheet with this Gmail
          </label>

          {newAdmin.Role !== 'SUPER_ADMIN' && (
            <div className="border border-slate-200 rounded-xl overflow-x-auto">
              <table className="w-full text-[11px] text-left">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="py-2 px-3">Module</th>
                    <th className="py-2 px-2 text-center">View</th>
                    <th className="py-2 px-2 text-center">Add</th>
                    <th className="py-2 px-2 text-center">Edit</th>
                    <th className="py-2 px-2 text-center">Delete</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {FLEDX_ADMIN_MODULES.filter((m) => m !== 'admins').map((mod) => (
                    <tr key={mod}>
                      <td className="py-1.5 px-3 font-medium capitalize text-[#102139]">{mod}</td>
                      {(['view', 'add', 'edit', 'delete'] as const).map((field) => (
                        <td key={field} className="py-1.5 px-2 text-center">
                          <input
                            type="checkbox"
                            disabled={newAdmin.Role === 'VIEWER' && field !== 'view'}
                            checked={Boolean(newAdmin.Permissions[mod]?.[field])}
                            onChange={() =>
                              setNewAdmin({
                                ...newAdmin,
                                Permissions: togglePerm(newAdmin.Permissions, mod, field),
                              })
                            }
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 h-9 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busyId === 'add-admin'}
              className="px-4 h-9 rounded-lg bg-[#102139] text-white text-xs font-bold hover:bg-[#1a3356] disabled:opacity-60"
            >
              {busyId === 'add-admin' ? 'Saving & Sharing...' : 'Save Admin & Share Access'}
            </button>
          </div>
        </form>
      )}

      {/* Admin Users Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
            <tr>
              <th className="py-3 px-3">Admin</th>
              <th className="py-3 px-3">Gmail</th>
              <th className="py-3 px-3">Role / Status</th>
              <th className="py-3 px-3">Drive Sharing</th>
              <th className="py-3 px-3">Sheet Sharing</th>
              <th className="py-3 px-3">Last Login / Created</th>
              <th className="py-3 px-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredAdmins.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-400">
                  No matching administrators found.
                </td>
              </tr>
            ) : (
              filteredAdmins.map((au) => {
                const aid = String(au.AdminID || '');
                const accStatus = String(au.Account_Status || 'APPROVED');
                const driveStatus = String(au.Drive_Sharing_Status || 'NOT_SHARED');
                const sheetStatus = String(au.Sheet_Sharing_Status || 'NOT_SHARED');
                const isSelf = aid === String(currentAdmin.AdminID || '');

                return (
                  <tr key={aid} className="hover:bg-slate-50/70">
                    <td className="py-3 px-3">
                      <div className="font-bold text-[#102139]">{String(au.AdminName || '')}</div>
                      <div className="font-mono-num text-[10px] text-slate-400">{aid}</div>
                    </td>
                    <td className="py-3 px-3 font-mono-num">{String(au.AdminEmail || '')}</td>
                    <td className="py-3 px-3 space-y-1">
                      <div className="font-mono-num font-bold text-[#102139]">{String(au.Role || 'ADMIN')}</div>
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          accStatus === 'APPROVED'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : accStatus === 'PENDING'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-slate-100 text-slate-600 border-slate-300'
                        }`}
                      >
                        {accStatus}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold border ${sharingBadgeClass(driveStatus)}`}>
                        {getSharingStatusLabel(driveStatus)}
                      </span>
                      {Boolean(au.Drive_Share_Error) && (
                        <div className="text-[10px] text-red-600 mt-1 max-w-[180px] truncate" title={String(au.Drive_Share_Error)}>
                          {String(au.Drive_Share_Error)}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold border ${sharingBadgeClass(sheetStatus)}`}>
                        {getSharingStatusLabel(sheetStatus)}
                      </span>
                      {Boolean(au.Sheet_Share_Error) && (
                        <div className="text-[10px] text-red-600 mt-1 max-w-[180px] truncate" title={String(au.Sheet_Share_Error)}>
                          {String(au.Sheet_Share_Error)}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-3 text-[11px] text-slate-500">
                      <div>Login: {String(au.Last_Login || 'Never')}</div>
                      <div>Created: {String(au.CreatedAt || '—')}</div>
                    </td>
                    <td className="py-3 px-3 text-right">
                      {isSuperAdmin && (
                        <div className="flex flex-wrap justify-end gap-1.5">
                          {accStatus !== 'APPROVED' && (
                            <button
                              type="button"
                              disabled={Boolean(busyId)}
                              onClick={() => runManageAdmin('APPROVE', { AdminID: aid }, `approve-${aid}`)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-emerald-600 text-white text-[10px] font-bold hover:bg-emerald-700"
                            >
                              <UserCheck className="w-3 h-3" /> Approve
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              const role = (String(au.Role || 'ADMIN') as AdminRole);
                              setEditTarget({
                                AdminID: aid,
                                AdminName: String(au.AdminName || ''),
                                AdminEmail: String(au.AdminEmail || ''),
                                Role: role,
                                Permissions: (au.Permissions as Record<AdminModuleKey, AdminModulePermission>) || getDefaultPermissionsForRole(role),
                              });
                            }}
                            className="px-2 py-1 rounded border border-slate-200 text-[#102139] text-[10px] font-semibold hover:bg-slate-100"
                          >
                            Permissions
                          </button>
                          <button
                            type="button"
                            disabled={Boolean(busyId)}
                            onClick={() => runManageAdmin('RETRY_DRIVE_SHARE', { AdminID: aid }, `drv-${aid}`)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded border border-sky-200 bg-sky-50 text-sky-700 text-[10px] font-semibold hover:bg-sky-100"
                          >
                            <RefreshCw className="w-2.5 h-2.5" /> Drive
                          </button>
                          <button
                            type="button"
                            disabled={Boolean(busyId)}
                            onClick={() => runManageAdmin('RETRY_SHEET_SHARE', { AdminID: aid }, `sht-${aid}`)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded border border-teal-200 bg-teal-50 text-teal-700 text-[10px] font-semibold hover:bg-teal-100"
                          >
                            <RefreshCw className="w-2.5 h-2.5" /> Sheet
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenResetPin({ AdminID: aid, AdminName: String(au.AdminName || ''), PIN: '' })}
                            className="px-2 py-1 rounded border border-slate-200 text-[#0F9B87] text-[10px] font-semibold hover:bg-slate-100"
                          >
                            PIN
                          </button>
                          <button
                            type="button"
                            onClick={() => onRevokeSessions(aid)}
                            className="px-2 py-1 rounded border border-amber-200 text-amber-700 text-[10px] font-semibold hover:bg-amber-50"
                          >
                            Sign Out
                          </button>
                          {!isSelf && accStatus === 'APPROVED' && (
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmAction({
                                  title: `Deactivate ${String(au.AdminName)}?`,
                                  description: `This will disable login, invalidate all active sessions, and revoke Google Drive & Google Sheet access for ${String(au.AdminEmail)}. Activity history will be preserved.`,
                                  confirmLabel: 'Deactivate & Revoke',
                                  danger: true,
                                  onConfirm: async () => {
                                    await runManageAdmin('DEACTIVATE', { AdminID: aid }, `deact-${aid}`);
                                  },
                                })
                              }
                              className="inline-flex items-center gap-1 px-2 py-1 rounded border border-red-200 text-red-700 text-[10px] font-semibold hover:bg-red-50"
                            >
                              <UserX className="w-3 h-3" /> Deactivate
                            </button>
                          )}
                          {!isSelf && accStatus !== 'REMOVED' && (
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmAction({
                                  title: `Remove ${String(au.AdminName)}?`,
                                  description: `This permanently disables ${String(au.AdminEmail)}, revokes their Drive/Sheet sharing permissions and active sessions, while preserving audit history.`,
                                  confirmLabel: 'Remove Admin',
                                  danger: true,
                                  onConfirm: async () => {
                                    await runManageAdmin('REMOVE', { AdminID: aid }, `rem-${aid}`);
                                  },
                                })
                              }
                              aria-label={`Remove ${String(au.AdminName)}`}
                              className="inline-flex items-center px-2 py-1 rounded border border-red-200 text-red-700 text-[10px] font-semibold hover:bg-red-50"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Edit Permissions & Gmail Modal */}
      {editTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const res = await runManageAdmin('EDIT_PERMISSIONS', editTarget, 'edit-perms');
              if (res.success) setEditTarget(null);
            }}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-[#102139]">
                Edit Admin Role, Gmail &amp; Permissions
              </h3>
              <button type="button" onClick={() => setEditTarget(null)} aria-label="Close permissions modal">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                required
                value={editTarget.AdminName}
                onChange={(e) => setEditTarget({ ...editTarget, AdminName: e.target.value })}
                placeholder="Admin Name"
                className="h-10 px-3 rounded-lg border border-slate-200 text-xs"
              />
              <input
                required
                type="email"
                value={editTarget.AdminEmail}
                onChange={(e) => setEditTarget({ ...editTarget, AdminEmail: e.target.value })}
                placeholder="Gmail Address"
                className="h-10 px-3 rounded-lg border border-slate-200 text-xs"
              />
              <select
                value={editTarget.Role}
                onChange={(e) => {
                  const role = e.target.value as AdminRole;
                  setEditTarget({ ...editTarget, Role: role, Permissions: getDefaultPermissionsForRole(role) });
                }}
                className="h-10 px-3 rounded-lg border border-slate-200 text-xs font-semibold"
              >
                <option value="ADMIN">ADMIN</option>
                <option value="VIEWER">VIEWER</option>
                <option value="SUPER_ADMIN">SUPER_ADMIN</option>
              </select>
            </div>
            <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-2.5">
              Changing an Admin&apos;s Gmail address automatically revokes Drive &amp; Sheet permissions from the old Gmail and sets the account back to Pending until re-approved.
            </p>
            {editTarget.Role !== 'SUPER_ADMIN' && (
              <div className="border border-slate-200 rounded-xl overflow-x-auto">
                <table className="w-full text-[11px] text-left">
                  <thead className="bg-slate-50 text-slate-500">
                    <tr>
                      <th className="py-2 px-3">Module</th>
                      <th className="py-2 px-2 text-center">View</th>
                      <th className="py-2 px-2 text-center">Add</th>
                      <th className="py-2 px-2 text-center">Edit</th>
                      <th className="py-2 px-2 text-center">Delete</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {FLEDX_ADMIN_MODULES.filter((m) => m !== 'admins').map((mod) => (
                      <tr key={mod}>
                        <td className="py-1.5 px-3 font-medium capitalize text-[#102139]">{mod}</td>
                        {(['view', 'add', 'edit', 'delete'] as const).map((field) => (
                          <td key={field} className="py-1.5 px-2 text-center">
                            <input
                              type="checkbox"
                              disabled={editTarget.Role === 'VIEWER' && field !== 'view'}
                              checked={Boolean(editTarget.Permissions[mod]?.[field])}
                              onChange={() =>
                                setEditTarget({
                                  ...editTarget,
                                  Permissions: togglePerm(editTarget.Permissions, mod, field),
                                })
                              }
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="px-4 h-9 rounded-lg border border-slate-200 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyId === 'edit-perms'}
                className="px-4 h-9 rounded-lg bg-[#102139] text-white text-xs font-bold"
              >
                {busyId === 'edit-perms' ? 'Saving...' : 'Save Permissions'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Explicit Confirmation Modal for Destructive Operations */}
      {confirmAction && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xl">
            <h3 className="font-display font-bold text-base text-[#102139]">{confirmAction.title}</h3>
            <p className="text-xs text-slate-600 leading-relaxed">{confirmAction.description}</p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="px-4 h-9 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const fn = confirmAction.onConfirm;
                  setConfirmAction(null);
                  await fn();
                }}
                className={`px-4 h-9 rounded-lg text-xs font-bold text-white ${
                  confirmAction.danger ? 'bg-red-600 hover:bg-red-700' : 'bg-[#102139] hover:bg-[#1a3356]'
                }`}
              >
                {confirmAction.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
