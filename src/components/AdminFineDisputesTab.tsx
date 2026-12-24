import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  MessageSquare,
  RefreshCw,
  ShieldAlert,
  X,
} from 'lucide-react';
import { callFledxApi, getSecureFileUrl } from '../services/fledxClient.ts';
import { useFledxLanguage } from '../hooks/useFledxLanguage.tsx';
import { FINE_DISPUTE_STATUSES, type FineDisputeStatus } from '../utils/fledxV2Helpers.ts';

interface AdminFineDisputesTabProps {
  token: string;
}

export const AdminFineDisputesTab: React.FC<AdminFineDisputesTabProps> = ({ token }) => {
  const { t, isRtl } = useFledxLanguage();
  const [disputes, setDisputes] = useState<Array<Record<string, any>>>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [active, setActive] = useState<Record<string, any> | null>(null);
  const [nextStatus, setNextStatus] = useState<FineDisputeStatus>('Under Review');
  const [adminReply, setAdminReply] = useState('');
  const [internalNotes, setInternalNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const loadDisputes = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await callFledxApi<{
        disputes: Array<Record<string, any>>;
        counts: Record<string, number>;
      }>('adminGetFineDisputes', { token, status: statusFilter }, 'admin');
      if (!res.success || !res.data) {
        setErrorMsg(res.message || 'Failed to load disputes.');
        return;
      }
      setDisputes(res.data.disputes || []);
      setCounts(res.data.counts || {});
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Unable to load disputes.');
    } finally {
      setLoading(false);
    }
  }, [token, statusFilter]);

  useEffect(() => {
    void loadDisputes();
  }, [loadDisputes]);

  const openReview = (d: Record<string, any>) => {
    setActive(d);
    setNextStatus((d.Status as FineDisputeStatus) || 'Under Review');
    setAdminReply(String(d.Admin_Reply || ''));
    setInternalNotes(String(d.Internal_Notes || ''));
  };

  const handleSaveDecision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!active) return;
    setSaving(true);
    setErrorMsg('');
    try {
      const res = await callFledxApi(
        'adminReviewFineDispute',
        {
          token,
          Dispute_ID: active.Dispute_ID,
          Status: nextStatus,
          Admin_Reply: adminReply,
          Internal_Notes: internalNotes,
        },
        'admin'
      );
      if (!res.success) {
        setErrorMsg(res.message || 'Update failed.');
      } else {
        setSuccessMsg(res.message || 'Dispute updated and rider notified.');
        setActive(null);
        await loadDisputes();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {['ALL', ...FINE_DISPUTE_STATUSES].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                statusFilter === st
                  ? 'bg-[#102139] text-white border-[#102139]'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {st === 'ALL' ? `${t('common.all')} (${counts.total || 0})` : `${t(`dispute.${st}`, st)} (${counts[st] || 0})`}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => void loadDisputes()}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          {t('common.refresh')}
        </button>
      </div>

      {successMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex justify-between">
          <span>{successMsg}</span>
          <button type="button" onClick={() => setSuccessMsg('')}><X className="w-4 h-4" /></button>
        </div>
      )}
      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
          {errorMsg}
        </div>
      )}

      {disputes.length === 0 ? (
        <div className="p-10 text-center rounded-2xl bg-white border border-slate-200 text-xs text-slate-500">
          {loading ? t('common.loading') : 'No fine disputes in this queue.'}
        </div>
      ) : (
        <div className="space-y-3">
          {disputes.map((d) => (
            <div key={String(d.Dispute_ID)} className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2.5">
              <div className="flex flex-wrap justify-between items-start gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-amber-600" />
                    <span className="font-mono font-bold text-xs text-[#102139]">{String(d.Dispute_ID)}</span>
                    <span className="text-xs text-slate-500">Fine #{String(d.Fine_Number || d.Fine_ID)}</span>
                  </div>
                  <div className="text-xs text-slate-600 mt-0.5">
                    <strong>{String(d.Rider_Name || d.Rider_ID)}</strong> ({String(d.Rider_ID)}) · {String(d.Rider_Mobile || '—')} · {String(d.Project_Name || '—')} · Bike: <strong>{String(d.Plate_Number || '—')}</strong>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                    d.Status === 'Approved' ? 'bg-emerald-100 text-emerald-800' :
                    d.Status === 'Rejected' ? 'bg-rose-100 text-rose-800' :
                    d.Status === 'Resolved' ? 'bg-blue-100 text-blue-800' :
                    d.Status === 'Under Review' ? 'bg-amber-100 text-amber-800' :
                    'bg-slate-100 text-slate-700'
                  }`}>
                    {t(`dispute.${String(d.Status || 'Pending')}`, String(d.Status || 'Pending'))}
                  </span>
                  <button
                    type="button"
                    onClick={() => openReview(d)}
                    className="px-3 py-1.5 rounded-xl bg-[#102139] text-white text-xs font-bold hover:bg-[#1a3357]"
                  >
                    {t('admin.reviewDispute')}
                  </button>
                </div>
              </div>
              <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl">{String(d.Explanation || d.Reason || '')}</p>
              {Array.isArray(d.Supporting_Photo_URLs) && d.Supporting_Photo_URLs.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {d.Supporting_Photo_URLs.map((u: string, i: number) => {
                    const fid = String(d.Supporting_Photo_FileIDs || '').split(',')[i]?.trim() || '';
                    return (
                      <a
                        key={`${u}-${i}`}
                        href={fid ? getSecureFileUrl(fid, 'admin') : u}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] font-semibold text-blue-600 underline"
                      >
                        Evidence Photo #{i + 1}
                      </a>
                    );
                  })}
                </div>
              )}
              {d.Admin_Reply && (
                <div className="text-xs text-emerald-800 bg-emerald-50 p-2.5 rounded-xl flex items-start gap-2">
                  <MessageSquare className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  <span><strong>{t('rider.adminReply')}:</strong> {String(d.Admin_Reply)}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {active && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleSaveDecision} className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-base font-bold text-[#102139]">{t('admin.reviewDispute')} · {String(active.Dispute_ID)}</h3>
                <p className="text-xs text-slate-500">Fine #{String(active.Fine_Number)} · {Number(active.Fine_Amount_AED || 0).toFixed(2)} AED</p>
              </div>
              <button type="button" onClick={() => setActive(null)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>

            <div className="text-xs bg-slate-50 p-3 rounded-xl space-y-1">
              <div><strong>Rider:</strong> {String(active.Rider_Name)} ({String(active.Rider_ID)})</div>
              <div><strong>Mobile:</strong> {String(active.Rider_Mobile || '—')} · <strong>Project:</strong> {String(active.Project_Name || '—')}</div>
              <div><strong>Explanation:</strong> {String(active.Explanation || active.Reason)}</div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">{t('common.status')}</label>
              <select
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value as FineDisputeStatus)}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold"
              >
                {FINE_DISPUTE_STATUSES.map((s) => (
                  <option key={s} value={s}>{t(`dispute.${s}`, s)}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">{t('rider.adminReply')}</label>
              <textarea
                rows={3}
                value={adminReply}
                onChange={(e) => setAdminReply(e.target.value)}
                placeholder="Write a reply visible to the rider..."
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">{t('admin.internalNotes')}</label>
              <textarea
                rows={2}
                value={internalNotes}
                onChange={(e) => setInternalNotes(e.target.value)}
                placeholder="Internal audit notes (never shown to rider)..."
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            {Array.isArray(active.Status_History) && active.Status_History.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-slate-600 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> History
                </div>
                {active.Status_History.map((h: any, idx: number) => (
                  <div key={idx} className="text-[11px] p-2 rounded-lg bg-slate-50 border border-slate-100 flex justify-between gap-2">
                    <span><strong>{h.status}</strong> — {h.note}</span>
                    <span className="font-mono text-slate-400 shrink-0">{h.at}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setActive(null)} className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-semibold">{t('common.cancel')}</button>
              <button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">
                <CheckCircle2 className="w-4 h-4" />
                {t('admin.saveDecision')}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
