import React, { useState, useEffect } from 'react';
import {
  Users,
  Shield,
  Key,
  LogOut,
  Search,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Unlock,
  UserX,
  History,
} from 'lucide-react';

import { callFledxApi } from '../services/fledxClient.ts';

interface RiderAccountManagementProps {
  token: string;
  isRtl?: boolean;
}

export const RiderAccountManagement: React.FC<RiderAccountManagementProps> = ({ token, isRtl = false }) => {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [accounts, setAccounts] = useState<any[]>([]);
  const [resetRequests, setResetRequests] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [pendingConfirmAction, setPendingConfirmAction] = useState<{
    type: 'FORCE_RESET' | 'LOGOUT_ALL';
    riderId: string;
  } | null>(null);

  // Modal State for status change reason
  const [statusModalRider, setStatusModalRider] = useState<any>(null);
  const [targetStatus, setTargetStatus] = useState('Active');
  const [statusReason, setStatusReason] = useState('');

  // 1-Time Reset Code Display Modal
  const [issuedResetResult, setIssuedResetResult] = useState<any>(null);

  const loadAccounts = async (opts?: { preserveMessages?: boolean }) => {
    try {
      setLoading(true);
      if (!opts?.preserveMessages) {
        setErrorMsg('');
      }
      const json = await callFledxApi<any>(
        'adminGetRiderAccounts',
        { token, search: searchQuery, status: statusFilter },
        'admin'
      );
      if (!json.success) throw new Error(json.message);
      setAccounts(json.data.accounts || []);
      setResetRequests(json.data.resetRequests || []);
      setAuditLogs(json.data.auditLogs || []);
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Failed to load rider accounts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAccounts();
  }, [searchQuery, statusFilter]);

  const handleUpdateStatus = async () => {
    if (!statusModalRider) return;
    try {
      setLoading(true);
      setErrorMsg('');
      const json = await callFledxApi<any>(
        'adminSetRiderAccountStatus',
        {
          token,
          RiderID: statusModalRider.RiderID,
          Account_Status: targetStatus,
          Reason: statusReason,
        },
        'admin'
      );
      if (!json.success) throw new Error(json.message);
      setStatusModalRider(null);
      setStatusReason('');
      await loadAccounts({ preserveMessages: true });
      setSuccessMsg(json.message);
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Status update failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleForceReset = async (riderId: string, confirmed = false) => {
    if (!confirmed) {
      setPendingConfirmAction({ type: 'FORCE_RESET', riderId });
      return;
    }
    try {
      setLoading(true);
      setErrorMsg('');
      setPendingConfirmAction(null);
      const json = await callFledxApi<any>(
        'adminForceRiderPasswordReset',
        { token, RiderID: riderId },
        'admin'
      );
      if (!json.success) throw new Error(json.message);
      setIssuedResetResult(json.data);
      await loadAccounts({ preserveMessages: true });
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Force reset failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogoutAll = async (riderId: string, confirmed = false) => {
    if (!confirmed) {
      setPendingConfirmAction({ type: 'LOGOUT_ALL', riderId });
      return;
    }
    try {
      setLoading(true);
      setErrorMsg('');
      setPendingConfirmAction(null);
      const json = await callFledxApi<any>(
        'adminLogoutRiderAllDevices',
        { token, RiderID: riderId },
        'admin'
      );
      if (!json.success) throw new Error(json.message);
      await loadAccounts({ preserveMessages: true });
      setSuccessMsg(json.message);
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Logout failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleProcessResetRequest = async (resetId: string, decision: 'APPROVE' | 'REJECT') => {
    try {
      setLoading(true);
      setErrorMsg('');
      const json = await callFledxApi<any>(
        'adminApprovePasswordResetRequest',
        {
          token,
          Reset_ID: resetId,
          Decision: decision,
        },
        'admin'
      );
      if (!json.success) throw new Error(json.message);
      await loadAccounts({ preserveMessages: true });
      if (decision === 'APPROVE' && json.data?.OneTimeResetCode) {
        setIssuedResetResult(json.data);
      } else {
        setSuccessMsg(json.message);
      }
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Action failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-500" /> Rider Account Security & Lifecycle Management
          </h2>
          <p className="text-xs text-slate-500">Manage rider statuses, multi-device session revocation, and secure PIN resets.</p>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-xs font-medium flex items-center justify-between">
          <span>{successMsg}</span>
          <button onClick={() => setSuccessMsg('')} className="font-bold px-2">×</button>
        </div>
      )}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 text-xs font-medium flex items-center justify-between">
          <span>{errorMsg}</span>
          <button onClick={() => setErrorMsg('')} className="font-bold px-2">×</button>
        </div>
      )}
      {pendingConfirmAction && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-200 text-xs flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold">
            {pendingConfirmAction.type === 'FORCE_RESET'
              ? `Confirm force PIN reset for rider ${pendingConfirmAction.riderId}? This revokes active sessions.`
              : `Confirm terminating all active sessions for rider ${pendingConfirmAction.riderId}?`}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                pendingConfirmAction.type === 'FORCE_RESET'
                  ? handleForceReset(pendingConfirmAction.riderId, true)
                  : handleLogoutAll(pendingConfirmAction.riderId, true)
              }
              className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold transition"
            >
              Confirm
            </button>
            <button
              type="button"
              onClick={() => setPendingConfirmAction(null)}
              className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold transition"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Password Reset Requests Queue */}
      {resetRequests.filter((r) => r.Status === 'PENDING_ADMIN_APPROVAL').length > 0 && (
        <div className="p-5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 space-y-3">
          <h3 className="text-xs font-bold text-amber-800 dark:text-amber-300 uppercase tracking-wider flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" /> Pending Password Reset Requests
          </h3>
          <div className="space-y-2">
            {resetRequests
              .filter((r) => r.Status === 'PENDING_ADMIN_APPROVAL')
              .map((r) => (
                <div key={r.Reset_ID} className="flex justify-between items-center p-3 rounded-xl bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-900 text-xs">
                  <div>
                    <span className="font-bold text-slate-900 dark:text-white">{r.Rider_Name} ({r.Rider_ID})</span>
                    <span className="text-slate-500 ml-2">Mobile: {r.Mobile} · Requested: {r.Created_At}</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleProcessResetRequest(r.Reset_ID, 'APPROVE')}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition"
                    >
                      Approve & Issue Code
                    </button>
                    <button
                      onClick={() => handleProcessResetRequest(r.Reset_ID, 'REJECT')}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold transition"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="flex flex-wrap items-center gap-3 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search rider ID, name, mobile, bike..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
        >
          <option value="ALL">All Account Statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="Suspended">Suspended</option>
          <option value="Removed">Removed</option>
        </select>
      </div>

      {/* Accounts Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200 dark:border-slate-800">
              <th className="py-3 px-4">Rider ID & Name</th>
              <th className="py-3 px-4">Mobile & Project</th>
              <th className="py-3 px-4">Account Status</th>
              <th className="py-3 px-4">Active Sessions</th>
              <th className="py-3 px-4 text-right">Security Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {accounts.map((acc) => {
              const st = acc.Account_Status || 'Active';
              return (
                <tr key={acc.RiderID} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
                  <td className="py-3 px-4 font-mono">
                    <div className="font-bold text-slate-900 dark:text-white">{acc.FullName} ({acc.RiderID})</div>
                    <div className="text-[10px] text-slate-400">Bike: {acc.BikeNumber || 'Unassigned'}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-800 dark:text-slate-200">{acc.Mobile}</div>
                    <div className="text-[10px] text-slate-400">{acc.Project}</div>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      st === 'Active' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300' :
                      st === 'Suspended' ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300' :
                      'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300'
                    }`}>
                      {st}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono">
                    {acc.Active_Session_Count} device(s)
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button
                      onClick={() => {
                        setStatusModalRider(acc);
                        setTargetStatus(st === 'Active' ? 'Suspended' : 'Active');
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 font-bold transition"
                    >
                      Status
                    </button>
                    <button
                      onClick={() => handleForceReset(acc.RiderID)}
                      className="px-2.5 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 hover:bg-blue-100 font-bold transition"
                    >
                      Reset PIN
                    </button>
                    <button
                      onClick={() => handleLogoutAll(acc.RiderID)}
                      className="px-2.5 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950 text-rose-600 dark:text-rose-400 hover:bg-rose-100 font-bold transition"
                    >
                      Logout All
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Status Change Modal */}
      {statusModalRider && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Change Rider Account Status</h3>
            <p className="text-xs text-slate-500">Rider: <span className="font-bold text-slate-800 dark:text-slate-200">{statusModalRider.FullName} ({statusModalRider.RiderID})</span></p>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">New Status</label>
              <select
                value={targetStatus}
                onChange={(e) => setTargetStatus(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              >
                <option value="Active">Active (Approved)</option>
                <option value="Inactive">Inactive</option>
                <option value="Suspended">Suspended</option>
                <option value="Removed">Removed (Soft Delete)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Reason / Remarks</label>
              <input
                type="text"
                placeholder="e.g. Temporary suspension due to document expiration..."
                value={statusReason}
                onChange={(e) => setStatusReason(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setStatusModalRider(null)} className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold">Cancel</button>
              <button onClick={handleUpdateStatus} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold">Update Status</button>
            </div>
          </div>
        </div>
      )}

      {/* One-Time Reset Code Modal */}
      {issuedResetResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 space-y-4 text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center mx-auto">
              <Key className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">One-Time PIN Reset Code Generated</h3>
            <p className="text-xs text-slate-500">Share this code securely with Rider <span className="font-bold text-slate-800 dark:text-slate-200">{issuedResetResult.Rider_ID}</span>. Valid for 30 minutes.</p>
            <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800 font-mono text-2xl font-black text-blue-600 tracking-widest">
              {issuedResetResult.OneTimeResetCode}
            </div>
            <button
              onClick={() => setIssuedResetResult(null)}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition"
            >
              Done / Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
