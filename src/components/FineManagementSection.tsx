import React, { useState, useEffect, useRef } from 'react';
import {
  BarChart3,
  Upload,
  FileText,
  Calendar,
  CheckCircle2,
  ShieldAlert,
  ArrowRightLeft,
  AlertOctagon,
  History,
  Settings,
  Search,
  Filter,
  Download,
  Eye,
  Check,
  X,
  Plus,
  RefreshCw,
  Building,
  User,
  AlertTriangle,
  FileSpreadsheet,
  Trash2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { type FineSettingsConfig } from '../utils/fineInvoiceData.ts';
import { MONTH_NAMES } from '../utils/fineImportParser.ts';
import { FineInvoiceModal } from './FineInvoiceModal.tsx';
import { AdminFineDisputesTab } from './AdminFineDisputesTab.tsx';
import { callFledxApi } from '../services/fledxClient.ts';

interface FineManagementSectionProps {
  token: string;
  isRtl?: boolean;
  isSuperAdmin?: boolean;
}

type FineSubTab =
  | 'dashboard'
  | 'upload'
  | 'records'
  | 'matched'
  | 'reports'
  | 'invoices'
  | 'payments'
  | 'blackpoints'
  | 'transfers'
  | 'unmatched'
  | 'disputes'
  | 'history'
  | 'settings';

const FINE_SUBTAB_STORAGE_KEY = 'fledx_fines_subtab';
const VALID_FINE_SUBTABS: FineSubTab[] = [
  'dashboard',
  'upload',
  'records',
  'matched',
  'reports',
  'invoices',
  'payments',
  'blackpoints',
  'transfers',
  'unmatched',
  'disputes',
  'history',
  'settings',
];

function isFineMatchedRecord(f: any): boolean {
  const ms = String(f?.Match_Status || '').toUpperCase();
  return ms === 'MATCHED' || ms === 'MANUALLY_MATCHED' || Boolean(String(f?.Rider_ID || '').trim());
}

function readInitialFineSubTab(): FineSubTab {
  try {
    const saved = sessionStorage.getItem(FINE_SUBTAB_STORAGE_KEY) as FineSubTab | null;
    if (saved && VALID_FINE_SUBTABS.includes(saved)) return saved;
  } catch {
    // Ignore storage unavailability
  }
  return 'dashboard';
}

const COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#6366F1'];

export const FineManagementSection: React.FC<FineManagementSectionProps> = ({ token, isRtl = false, isSuperAdmin = false }) => {
  const [activeSubTab, setActiveSubTab] = useState<FineSubTab>(readInitialFineSubTab);

  const selectSubTab = (tab: FineSubTab) => {
    setActiveSubTab(tab);
    try {
      sessionStorage.setItem(FINE_SUBTAB_STORAGE_KEY, tab);
    } catch {
      // Ignore storage error
    }
  };

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Dashboard Data
  const [dashboardData, setDashboardData] = useState<any>(null);

  // All Fines Data & Filters
  const [finesList, setFinesList] = useState<any[]>([]);
  const [matchedCount, setMatchedCount] = useState(0);
  const [unmatchedCount, setUnmatchedCount] = useState(0);
  const [rematchingAll, setRematchingAll] = useState(false);
  const [facets, setFacets] = useState<any>({ companies: [], projects: [], sources: [], brands: [], authorityStatuses: [], years: [] });
  const [importHistory, setImportHistory] = useState<any[]>([]);
  const [unmatchedList, setUnmatchedList] = useState<any[]>([]);
  const [invoicesList, setInvoicesList] = useState<any[]>([]);
  const [blackPointsList, setBlackPointsList] = useState<any[]>([]);
  const [transferHistoryList, setTransferHistoryList] = useState<any[]>([]);
  const [auditLogsList, setAuditLogsList] = useState<any[]>([]);
  const [paymentsList, setPaymentsList] = useState<any[]>([]);
  const [fineSettings, setFineSettings] = useState<FineSettingsConfig | null>(null);

  // Filter States
  const [filters, setFilters] = useState({
    search: '',
    reportingMonth: 'all',
    reportingYear: 'all',
    company: 'all',
    project: 'all',
    source: 'all',
    authorityStatus: 'all',
    fledxPaymentStatus: 'all',
    verificationStatus: 'all',
    hasBlackPoints: 'ALL',
    transferEligibility: 'all',
    transferStatus: 'all',
    matchStatus: 'all',
  });

  // Bulk Selection
  const [selectedFineIds, setSelectedFineIds] = useState<string[]>([]);
  const [bulkActionType, setBulkActionType] = useState('EXPORT_SELECTED');
  const [bulkActionValue, setBulkActionValue] = useState('');
  const [confirmBulkArchive, setConfirmBulkArchive] = useState(false);
  const [confirmDeleteFineId, setConfirmDeleteFineId] = useState<string | null>(null);

  // Bulk Upload State
  const [uploadMonth, setUploadMonth] = useState<string>(() => MONTH_NAMES[new Date().getMonth()] || 'December');
  const [uploadYear, setUploadYear] = useState(String(new Date().getFullYear()));
  const [duplicateMode, setDuplicateMode] = useState('SKIP');
  const [previewResult, setPreviewResult] = useState<any>(null);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadBase64, setUploadBase64] = useState('');
  const [committingUpload, setCommittingUpload] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Invoice Modal State
  const [selectedInvoiceVm, setSelectedInvoiceVm] = useState<any>(null);
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);

  // Payment Verification Modal / Action State
  const [verifyingPayment, setVerifyingPayment] = useState<any>(null);
  const [paymentDecisionReason, setPaymentDecisionReason] = useState('');

  // Unmatched Resolver State
  const [resolvingUnmatched, setResolvingUnmatched] = useState<any>(null);
  const [resolveRiderId, setResolveRiderId] = useState('');
  const [resolveRemarks, setResolveRemarks] = useState('');

  // Black Points Update Modal State
  const [editingBpFine, setEditingBpFine] = useState<any>(null);
  const [bpEligibility, setBpEligibility] = useState('Under Review');
  const [bpStatus, setBpStatus] = useState('Pending');
  const [bpRef, setBpRef] = useState('');
  const [bpRemarks, setBpRemarks] = useState('');

  // Fine Settings Form
  const [settingsForm, setSettingsForm] = useState({
    companyName: '',
    companyAddress: '',
    companyContactInfo: '',
    companyEmail: '',
    invoiceFooterText: '',
    smsWebhookUrl: '',
    smsEnabled: false,
  });
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoBase64, setLogoBase64] = useState('');

  const loadAllData = async (opts?: { preserveMessages?: boolean }) => {
    try {
      setLoading(true);
      if (!opts?.preserveMessages) {
        setErrorMsg('');
      }

      const effectiveFilters =
        activeSubTab === 'matched' ? { ...filters, matchStatus: 'matched' } : filters;

      const [dashJson, finesJson, payJson, setJson] = await Promise.all([
        callFledxApi<any>('adminGetFineDashboard', { token, filters }, 'admin'),
        callFledxApi<any>('adminGetFines', { token, filters: effectiveFilters }, 'admin'),
        callFledxApi<any>('adminGetFinePayments', { token }, 'admin'),
        callFledxApi<any>('adminGetFineSettings', { token }, 'admin'),
      ]);

      const firstErr = [dashJson, finesJson, payJson, setJson].find((r) => !r.success);
      if (firstErr && firstErr.message) {
        setErrorMsg(firstErr.message);
      }

      if (dashJson.success) setDashboardData(dashJson.data);
      if (finesJson.success && finesJson.data) {
        const recs = finesJson.data.records || [];
        setFinesList(recs);
        setMatchedCount(
          typeof finesJson.data.matchedCount === 'number'
            ? finesJson.data.matchedCount
            : recs.filter(isFineMatchedRecord).length
        );
        setUnmatchedCount(
          typeof finesJson.data.unmatchedCount === 'number'
            ? finesJson.data.unmatchedCount
            : recs.filter((f: any) => !isFineMatchedRecord(f)).length
        );
        setFacets(finesJson.data.facets || { companies: [], projects: [], sources: [], brands: [], authorityStatuses: [], years: [] });
        setImportHistory(finesJson.data.importHistory || []);
        setUnmatchedList(finesJson.data.unmatched || []);
        setInvoicesList(finesJson.data.invoices || []);
        setBlackPointsList(finesJson.data.blackPoints || []);
        setTransferHistoryList(finesJson.data.transferHistory || []);
        setAuditLogsList(finesJson.data.auditLogs || []);
      }
      if (payJson.success && payJson.data) {
        setPaymentsList(payJson.data.payments || []);
      }
      if (setJson.success && setJson.data) {
        setFineSettings(setJson.data);
        setSettingsForm({
          companyName: setJson.data.companyName || '',
          companyAddress: setJson.data.companyAddress || '',
          companyContactInfo: setJson.data.companyContactInfo || '',
          companyEmail: setJson.data.companyEmail || '',
          invoiceFooterText: setJson.data.invoiceFooterText || '',
          smsWebhookUrl: setJson.data.smsWebhookUrl || '',
          smsEnabled: Boolean(setJson.data.smsEnabled),
        });
      }
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Failed to load Fine Management data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, [filters, activeSubTab === 'matched']);

  const runPreviewUpload = async (fileName: string, base64Data: string, month: string, year: number) => {
    if (!base64Data || !fileName) {
      setErrorMsg('Please select an Abu Dhabi Excel (.xlsx) or CSV file first.');
      return;
    }
    try {
      setLoading(true);
      setErrorMsg('');
      setSuccessMsg('');
      const json = await callFledxApi<any>(
        'adminPreviewFineImport',
        {
          token,
          FileName: fileName,
          Base64Data: base64Data,
          ReportingMonth: month,
          ReportingYear: year,
        },
        'admin'
      );
      if (!json.success) throw new Error(json.message);
      setPreviewResult(json.data);
      const validRowsCount = Number(json.data?.summary?.totalRows || 0) - Number(json.data?.summary?.invalidCount || 0);
      if (validRowsCount === 0) {
        setErrorMsg(
          `0 valid fine rows detected in "${fileName}". Ensure the file has Fine Number, Plate Number, and Date columns.`
        );
      } else {
        setSuccessMsg(
          `Preview ready for "${fileName}": ${json.data?.summary?.matchedCount ?? 0} matched, ${json.data?.summary?.unmatchedCount ?? 0} unmatched. Click "Commit & Save Fines" to save permanently.`
        );
      }
    } catch (e) {
      setPreviewResult(null);
      setErrorMsg(e instanceof Error ? e.message : 'Preview failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadFile(file);
    setPreviewResult(null);
    setErrorMsg('');
    setSuccessMsg('');
    const reader = new FileReader();
    reader.onload = () => {
      const b64 = String(reader.result || '');
      setUploadBase64(b64);
      if (b64) {
        void runPreviewUpload(file.name, b64, uploadMonth, Number(uploadYear));
      }
    };
    reader.onerror = () => {
      setErrorMsg('Failed to read the selected file.');
    };
    reader.readAsDataURL(file);
  };

  const handlePreviewUpload = async () => {
    if (!uploadBase64 || !uploadFile) {
      setErrorMsg('Please select an Abu Dhabi Excel (.xlsx) or CSV file first.');
      return;
    }
    await runPreviewUpload(uploadFile.name, uploadBase64, uploadMonth, Number(uploadYear));
  };

  const handleCommitUpload = async () => {
    if (!uploadBase64 || !uploadFile) {
      setErrorMsg('Please select an Abu Dhabi Excel (.xlsx) or CSV file first.');
      return;
    }
    if (committingUpload) return;
    try {
      setCommittingUpload(true);
      setLoading(true);
      setErrorMsg('');
      setSuccessMsg('');
      const json = await callFledxApi<any>(
        'adminCommitFineImport',
        {
          token,
          FileName: uploadFile.name,
          Base64Data: uploadBase64,
          ReportingMonth: uploadMonth,
          ReportingYear: Number(uploadYear),
          DuplicateMode: duplicateMode,
        },
        'admin'
      );
      if (!json.success) throw new Error(json.message);

      setPreviewResult(null);
      setUploadFile(null);
      setUploadBase64('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      await loadAllData({ preserveMessages: true });
      const sheetSync = json.data?.sheetSync;
      if (sheetSync?.configured && !sheetSync?.pushedToSheet && sheetSync?.error) {
        setErrorMsg(`Fines saved in Cloud DB, but Front Google Sheet sync hit an issue: ${sheetSync.error}`);
      } else {
        setSuccessMsg(json.message || 'Fines saved & synced with Front Google Sheet.');
      }
      selectSubTab('records');
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Failed to save uploaded fines.');
    } finally {
      setCommittingUpload(false);
      setLoading(false);
    }
  };

  const handleOpenInvoice = async (fineId: string) => {
    try {
      setLoading(true);
      setErrorMsg('');
      const json = await callFledxApi<any>('getFineInvoiceDetail', { token, Fine_ID: fineId }, 'admin');
      if (!json.success) throw new Error(json.message);
      setSelectedInvoiceVm(json.data.viewModel);
      setInvoiceModalOpen(true);
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Failed to load invoice.');
    } finally {
      setLoading(false);
    }
  };

  const handleExecuteBulkAction = async (confirmedArchive = false) => {
    if (selectedFineIds.length === 0) {
      setErrorMsg('Please select at least one fine record.');
      return;
    }
    if (bulkActionType === 'APPROVE_PAYMENTS' || bulkActionType === 'MARK_PAID') {
      setErrorMsg('Policy block: Rider payments cannot be bulk approved without receipt verification.');
      return;
    }
    if ((bulkActionType === 'ARCHIVE_SOFT_DELETE' || bulkActionType === 'PERMANENT_DELETE') && !confirmedArchive) {
      setConfirmBulkArchive(true);
      return;
    }

    try {
      setLoading(true);
      setErrorMsg('');
      setConfirmBulkArchive(false);
      const json = await callFledxApi<any>(
        'adminBulkFineAction',
        {
          token,
          Fine_IDs: selectedFineIds,
          BulkAction: bulkActionType,
          Value: bulkActionValue,
        },
        'admin'
      );
      if (!json.success) throw new Error(json.message);
      setSelectedFineIds([]);
      await loadAllData({ preserveMessages: true });
      setSuccessMsg(json.message);
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Bulk action failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyPayment = async (paymentId: string, decision: 'APPROVE' | 'REJECT') => {
    if (decision === 'REJECT' && !paymentDecisionReason.trim()) {
      setErrorMsg('Rejection reason is mandatory when rejecting a payment submission.');
      return;
    }
    try {
      setLoading(true);
      setErrorMsg('');
      const json = await callFledxApi<any>(
        'adminVerifyFinePayment',
        {
          token,
          Payment_ID: paymentId,
          Decision: decision,
          Rejection_Reason: paymentDecisionReason,
        },
        'admin'
      );
      if (!json.success) throw new Error(json.message);
      setVerifyingPayment(null);
      setPaymentDecisionReason('');
      await loadAllData({ preserveMessages: true });
      setSuccessMsg(json.message);
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Payment verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleResolveUnmatched = async () => {
    if (!resolvingUnmatched || !resolveRiderId.trim()) {
      setErrorMsg('Please enter a target Rider ID.');
      return;
    }
    try {
      setLoading(true);
      setErrorMsg('');
      const json = await callFledxApi<any>(
        'adminResolveUnmatchedFine',
        {
          token,
          Fine_ID: resolvingUnmatched.Fine_ID,
          Rider_ID: resolveRiderId.trim(),
          Remarks: resolveRemarks,
        },
        'admin'
      );
      if (!json.success) throw new Error(json.message);
      setResolvingUnmatched(null);
      setResolveRiderId('');
      setResolveRemarks('');
      await loadAllData({ preserveMessages: true });
      setSuccessMsg(json.message);
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Resolution failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleRematchAllUnmatched = async () => {
    if (rematchingAll) return;
    try {
      setRematchingAll(true);
      setLoading(true);
      setErrorMsg('');
      setSuccessMsg('');
      const json = await callFledxApi<{ matchedNow: number; stillUnmatched: number }>(
        'adminRematchUnmatchedFines',
        { token },
        'admin'
      );
      if (!json.success) throw new Error(json.message);
      await loadAllData({ preserveMessages: true });
      setSuccessMsg(json.message);
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Failed to re-match unmatched fines.');
    } finally {
      setRematchingAll(false);
      setLoading(false);
    }
  };

  const handleDeleteSingleFine = async (fineId: string, fineNumber: string) => {
    try {
      setLoading(true);
      setErrorMsg('');
      setSuccessMsg('');
      const json = await callFledxApi<any>(
        'softDeleteRecord',
        {
          token,
          moduleName: 'Fine_Records',
          recordId: fineId,
          reason: `Deleted Fine ${fineNumber} from Fine Management`,
        },
        'admin'
      );
      if (!json.success) throw new Error(json.message);
      setConfirmDeleteFineId(null);
      setSelectedFineIds((prev) => prev.filter((id) => id !== fineId));
      await loadAllData({ preserveMessages: true });
      setSuccessMsg(`Fine ${fineNumber} moved to Recycle Bin (restore or permanently delete anytime).`);
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Failed to delete fine.');
    } finally {
      setLoading(false);
    }
  };

  const handlePermanentDeleteSingleFine = async (fineId: string, fineNumber: string) => {
    try {
      setLoading(true);
      setErrorMsg('');
      setSuccessMsg('');
      const json = await callFledxApi<any>(
        'permanentDeleteRecord',
        {
          token,
          moduleName: 'Fine_Records',
          recordId: fineId,
          reason: `Permanently deleted Fine ${fineNumber} from Fine Management`,
        },
        'admin'
      );
      if (!json.success) throw new Error(json.message);
      setConfirmDeleteFineId(null);
      setSelectedFineIds((prev) => prev.filter((id) => id !== fineId));
      await loadAllData({ preserveMessages: true });
      setSuccessMsg(`Fine ${fineNumber} permanently deleted.`);
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Failed to permanently delete fine.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateBlackPoints = async () => {
    if (!editingBpFine) return;
    try {
      setLoading(true);
      setErrorMsg('');
      const json = await callFledxApi<any>(
        'adminUpdateBlackPoints',
        {
          token,
          Fine_ID: editingBpFine.Fine_ID,
          Transfer_Eligibility: bpEligibility,
          Transfer_Status: bpStatus,
          Transfer_Reference: bpRef,
          Transfer_Remarks: bpRemarks,
        },
        'admin'
      );
      if (!json.success) throw new Error(json.message);
      setEditingBpFine(null);
      await loadAllData({ preserveMessages: true });
      setSuccessMsg(json.message);
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Update failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setErrorMsg('');
      const json = await callFledxApi<any>(
        'adminSaveFineSettings',
        {
          token,
          ...settingsForm,
          LogoBase64Data: logoBase64,
          LogoMimeType: logoFile?.type || '',
          LogoFileName: logoFile?.name || '',
        },
        'admin'
      );
      if (!json.success) throw new Error(json.message);
      await loadAllData({ preserveMessages: true });
      setSuccessMsg('Fine & Invoice settings saved successfully.');
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Failed to save settings.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Submenu Navigation Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-thin border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 pt-3 rounded-2xl shadow-sm">
        {[
          { key: 'dashboard', label: 'Dashboard', icon: BarChart3 },
          { key: 'upload', label: 'Bulk Upload', icon: Upload },
          { key: 'records', label: 'All Records', icon: FileText, badge: finesList.length },
          { key: 'reports', label: 'Monthly Reports', icon: Calendar },
          { key: 'invoices', label: 'Invoices', icon: FileSpreadsheet },
          { key: 'payments', label: 'Payment Verification', icon: CheckCircle2, badge: paymentsList.filter(p => p.Verification_Status === 'Verification Pending').length },
          { key: 'blackpoints', label: 'Black Points', icon: ShieldAlert },
          { key: 'transfers', label: 'Transfer History', icon: ArrowRightLeft },
          { key: 'matched', label: 'Matched Fines', icon: CheckCircle2, badge: matchedCount },
          { key: 'unmatched', label: 'Unmatched Fines', icon: AlertOctagon, badge: unmatchedCount || unmatchedList.length },
          { key: 'disputes', label: 'Fine Disputes', icon: ShieldAlert },
          { key: 'history', label: 'Import History', icon: History },
          { key: 'settings', label: 'Settings', icon: Settings },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => selectSubTab(tab.key as FineSubTab)}
              className={`relative inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
              {typeof tab.badge === 'number' && tab.badge > 0 && (
                <span className={`ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-bold ${isActive ? 'bg-white text-blue-600' : tab.key === 'matched' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300' : tab.key === 'records' ? 'bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-100' : 'bg-red-500 text-white'}`}>
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Global Success / Error Banners */}
      {successMsg && (
        <div className="flex items-center justify-between p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300 text-xs shadow-sm">
          <div className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4 shrink-0" /> {successMsg}
          </div>
          <button onClick={() => setSuccessMsg('')} className="text-emerald-600 hover:text-emerald-900 font-bold px-2">×</button>
        </div>
      )}
      {errorMsg && (
        <div className="flex items-center justify-between p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-800 dark:text-red-300 text-xs shadow-sm">
          <div className="flex items-center gap-2 font-medium">
            <AlertTriangle className="w-4 h-4 shrink-0" /> {errorMsg}
          </div>
          <button onClick={() => setErrorMsg('')} className="text-red-600 hover:text-red-900 font-bold px-2">×</button>
        </div>
      )}

      {/* SUBTAB: FINE DISPUTES */}
      {activeSubTab === 'disputes' && (
        <AdminFineDisputesTab token={token} />
      )}

      {/* SUBTAB 1: FINE DASHBOARD */}
      {activeSubTab === 'dashboard' && dashboardData && (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
              <div className="text-xs font-semibold text-slate-500">Total Fines</div>
              <div className="text-2xl font-black text-slate-900 dark:text-white font-mono">{dashboardData.kpis.totalFines}</div>
              <div className="text-[11px] text-emerald-600 font-medium">Matched: {dashboardData.kpis.matchedCount} · Unmatched: {dashboardData.kpis.unmatchedCount}</div>
            </div>
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
              <div className="text-xs font-semibold text-slate-500">Total Amount (Discounted)</div>
              <div className="text-2xl font-black text-blue-600 dark:text-blue-400 font-mono">{dashboardData.kpis.totalDiscountedAmount.toLocaleString()} AED</div>
              <div className="text-[11px] text-slate-500">Original: {dashboardData.kpis.totalOriginalAmount.toLocaleString()} AED</div>
            </div>
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
              <div className="text-xs font-semibold text-slate-500">Pending Amount</div>
              <div className="text-2xl font-black text-amber-600 dark:text-amber-400 font-mono">{dashboardData.kpis.pendingAmount.toLocaleString()} AED</div>
              <div className="text-[11px] text-slate-500">Paid: {dashboardData.kpis.paidAmount.toLocaleString()} AED</div>
            </div>
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
              <div className="text-xs font-semibold text-slate-500">Total Black Points</div>
              <div className="text-2xl font-black text-rose-600 dark:text-rose-400 font-mono">{dashboardData.kpis.totalBlackPoints} Pts</div>
              <div className="text-[11px] text-amber-600 font-medium">Pending Verifications: {dashboardData.kpis.verificationPendingCount}</div>
            </div>
          </div>

          {/* Recharts Visuals */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Monthly Fine Amount (AED)</h3>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dashboardData.charts.monthlyChart}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                    <XAxis dataKey="period" stroke="#94A3B8" fontSize={11} />
                    <YAxis stroke="#94A3B8" fontSize={11} />
                    <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px', color: '#FFF' }} />
                    <Bar dataKey="amount" fill="#3B82F6" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Payment Status Distribution</h3>
              <div className="h-72 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={dashboardData.charts.paymentStatusChart}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={85}
                      label={({ name, percent }: { name?: string; percent?: number }) => `${name} (${((percent || 0) * 100).toFixed(0)}%)`}
                      fontSize={11}
                    >
                      {dashboardData.charts.paymentStatusChart.map((_: any, idx: number) => (
                        <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px', color: '#FFF' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 2: BULK FINE UPLOAD */}
      {activeSubTab === 'upload' && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Upload Original Abu Dhabi Traffic Fine Excel / CSV</h3>
              <p className="text-xs text-slate-500">Supports the official 22-column Abu Dhabi format ("report" worksheet or CSV) and standard Fine/Plate CSV headers.</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => selectSubTab('records')}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                All Records ({finesList.length})
              </button>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Reporting Month</label>
                <select
                  value={uploadMonth}
                  onChange={(e) => setUploadMonth(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                >
                  {MONTH_NAMES.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Reporting Year</label>
                <select
                  value={uploadYear}
                  onChange={(e) => setUploadYear(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                >
                  {[2024, 2025, 2026, 2027, 2028].map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-4">
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-400 rounded-2xl p-8 text-center cursor-pointer transition bg-slate-50 dark:bg-slate-900/40"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx, .xls, .csv"
                  className="hidden"
                  onChange={handleFileChange}
                />
                <FileSpreadsheet className="w-12 h-12 text-blue-500 mx-auto mb-3" />
                <div className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  {uploadFile ? uploadFile.name : 'Click to select Abu Dhabi Traffic Fine file (.xlsx or .csv)'}
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {uploadFile
                    ? 'File loaded. Click "Commit & Save Fines" below to save permanently to the database.'
                    : 'Reads worksheet "report" or CSV headers automatically, then matches bikes and riders.'}
                </p>
              </div>

              {uploadFile && !previewResult && !loading && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-300 text-xs font-medium">
                  Not saved yet — click &ldquo;Commit &amp; Save Fines&rdquo; below before navigating away to store these fines in the database.
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Import / Replace Mode</label>
                  <select
                    value={duplicateMode}
                    onChange={(e) => setDuplicateMode(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  >
                    <option value="SKIP">Skip Duplicates</option>
                    <option value="UPDATE_EXISTING">Update Existing Authority Details (Preserve Payments)</option>
                    <option value="REPLACE_EXISTING">Replace Existing Sheet Data (Full Re-import &amp; Re-match)</option>
                  </select>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handlePreviewUpload}
                    disabled={!uploadBase64 || loading || committingUpload}
                    className="px-4 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition disabled:opacity-50"
                  >
                    Preview Import
                  </button>
                  <button
                    type="button"
                    onClick={handleCommitUpload}
                    disabled={!uploadBase64 || loading || committingUpload}
                    className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md transition disabled:opacity-50"
                  >
                    {committingUpload
                      ? 'Saving Fines...'
                      : duplicateMode === 'REPLACE_EXISTING'
                      ? 'Replace & Save Fines'
                      : 'Commit & Save Fines'}
                  </button>
                </div>
              </div>

              {duplicateMode === 'REPLACE_EXISTING' && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                  <span>
                    <b>Replace Mode Active:</b> Matching fines in this sheet will be overwritten and re-matched to Riders by plate number. Unpaid fines from <b>{uploadMonth} {uploadYear}</b> that are missing from this file will be archived (already Paid receipts are preserved).
                  </span>
                </div>
              )}
            </div>

            {/* Preview Summary Card */}
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Import Period & Summary</h4>
              {previewResult ? (
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between"><span className="text-slate-500">Status:</span> <span className="font-bold text-amber-600">Preview Ready (Click Save)</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Reporting Period:</span> <span className="font-bold text-blue-600">{previewResult.summary.reportingPeriod}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Worksheet:</span> <span className="font-mono">{previewResult.summary.worksheetName}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Total Rows:</span> <span className="font-mono font-bold">{previewResult.summary.totalRows}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Matched to Riders:</span> <span className="font-mono font-bold text-emerald-600">{previewResult.summary.matchedCount}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Unmatched Fines:</span> <span className="font-mono font-bold text-amber-600">{previewResult.summary.unmatchedCount}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Duplicates:</span> <span className="font-mono font-bold text-rose-600">{previewResult.summary.duplicateCount}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Total Payable:</span> <span className="font-mono font-bold">{previewResult.summary.totalAfterDiscount.toLocaleString()} AED</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Total Black Points:</span> <span className="font-mono font-bold text-amber-600">{previewResult.summary.totalBlackPoints} Pts</span></div>

                  {Array.isArray(previewResult.rows) && previewResult.rows.some((r: any) => r.match?.matched) && (
                    <div className="pt-2 mt-2 border-t border-slate-200 dark:border-slate-700 space-y-1.5">
                      <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                        Matched Rider Preview ({previewResult.rows.filter((r: any) => r.match?.matched).length})
                      </div>
                      <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
                        {previewResult.rows
                          .filter((r: any) => r.match?.matched)
                          .slice(0, 12)
                          .map((r: any, idx: number) => (
                            <div
                              key={`${r.fineNumber || idx}-${idx}`}
                              className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-emerald-200 dark:border-emerald-900/60 text-[11px]"
                            >
                              <div className="flex justify-between gap-2 font-mono font-bold text-slate-800 dark:text-slate-100">
                                <span>{r.plateNumber || r.match?.bikeNumber}</span>
                                <span className="text-blue-600 dark:text-blue-400">{Number(r.totalAmountAfterDiscount || r.amount || 0).toFixed(0)} AED</span>
                              </div>
                              <div className="text-emerald-700 dark:text-emerald-300 font-semibold truncate">
                                {r.match?.riderName} ({r.match?.riderId})
                              </div>
                              <div className="text-[10px] text-slate-500 truncate">
                                {[r.match?.riderMobile, r.match?.bikeBrand, r.match?.projectName].filter(Boolean).join(' · ')}
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">Select an Excel (.xlsx) or CSV file to auto-preview bike/rider matches, then click &ldquo;Commit &amp; Save Fines&rdquo; to store permanently.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 3: ALL FINE RECORDS */}
      {activeSubTab === 'records' && (
        <div className="space-y-4">
          {/* Filters Bar */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search fine no, plate, rider name..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>
            <select
              value={filters.company}
              onChange={(e) => setFilters({ ...filters, company: e.target.value })}
              className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
            >
              <option value="all">All Companies</option>
              {facets.companies.map((c: string) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select
              value={filters.project}
              onChange={(e) => setFilters({ ...filters, project: e.target.value })}
              className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
            >
              <option value="all">All Projects</option>
              {facets.projects.map((p: string) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            <select
              value={filters.fledxPaymentStatus}
              onChange={(e) => setFilters({ ...filters, fledxPaymentStatus: e.target.value })}
              className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
            >
              <option value="all">All Payment Statuses</option>
              <option value="Unpaid">Unpaid</option>
              <option value="Verification Pending">Verification Pending</option>
              <option value="Paid">Paid</option>
              <option value="Rejected">Rejected</option>
            </select>
            <select
              value={filters.matchStatus}
              onChange={(e) => setFilters({ ...filters, matchStatus: e.target.value })}
              className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
            >
              <option value="all">All Match Statuses</option>
              <option value="matched">Matched ({matchedCount})</option>
              <option value="unmatched">Unmatched ({unmatchedCount})</option>
            </select>
            <div className="flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700">
              {[
                { key: 'all', label: 'All' },
                { key: 'matched', label: `Matched (${matchedCount})` },
                { key: 'unmatched', label: `Unmatched (${unmatchedCount})` },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setFilters({ ...filters, matchStatus: opt.key })}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                    filters.matchStatus === opt.key
                      ? opt.key === 'matched'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : opt.key === 'unmatched'
                        ? 'bg-amber-500 text-white shadow-sm'
                        : 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Bulk Actions Bar */}
          {selectedFineIds.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 text-xs">
              <span className="font-bold text-blue-800 dark:text-blue-300">
                {selectedFineIds.length} fine(s) selected
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={bulkActionType}
                  onChange={(e) => {
                    setBulkActionType(e.target.value);
                    setConfirmBulkArchive(false);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 text-xs font-semibold border border-blue-300 dark:border-blue-700"
                >
                  <option value="EXPORT_SELECTED">Export Selected</option>
                  <option value="GENERATE_INVOICES">Generate Invoices</option>
                  <option value="MARK_UNDER_REVIEW">Mark Under Review</option>
                  <option value="ARCHIVE_SOFT_DELETE">Archive / Soft Delete</option>
                  {isSuperAdmin && <option value="PERMANENT_DELETE">Permanent Delete Forever</option>}
                </select>
                {confirmBulkArchive ? (
                  <>
                    <span className="font-bold text-rose-700 dark:text-rose-300">
                      {bulkActionType === 'PERMANENT_DELETE'
                        ? `Permanently delete ${selectedFineIds.length} fine(s)? Cannot be undone.`
                        : `Confirm archive ${selectedFineIds.length} fine(s)?`}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleExecuteBulkAction(true)}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold transition"
                    >
                      {bulkActionType === 'PERMANENT_DELETE' ? 'Delete Permanently' : 'Confirm Archive'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmBulkArchive(false)}
                      className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold transition"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleExecuteBulkAction(false)}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold transition"
                  >
                    Apply Bulk Action
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Records Table */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200 dark:border-slate-800">
                  <th className="py-3 px-4">
                    <input
                      type="checkbox"
                      onChange={(e) => {
                        if (e.target.checked) setSelectedFineIds(finesList.map(f => f.Fine_ID));
                        else setSelectedFineIds([]);
                      }}
                      checked={selectedFineIds.length === finesList.length && finesList.length > 0}
                    />
                  </th>
                  <th className="py-3 px-4">Fine # / Period</th>
                  <th className="py-3 px-4">Rider & Bike</th>
                  <th className="py-3 px-4">Authority Source</th>
                  <th className="py-3 px-4">Payable AED</th>
                  <th className="py-3 px-4">Black Points</th>
                  <th className="py-3 px-4">Payment Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {finesList.map((f) => {
                  const isChecked = selectedFineIds.includes(f.Fine_ID);
                  const isPaid = String(f.FLEDX_Payment_Status || '').toLowerCase() === 'paid';
                  return (
                    <tr key={f.Fine_ID} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
                      <td className="py-3 px-4">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            if (e.target.checked) setSelectedFineIds([...selectedFineIds, f.Fine_ID]);
                            else setSelectedFineIds(selectedFineIds.filter(id => id !== f.Fine_ID));
                          }}
                        />
                      </td>
                      <td className="py-3 px-4 font-mono">
                        <div className="font-bold text-slate-900 dark:text-white">{f.Fine_Number}</div>
                        <div className="text-[10px] text-slate-400">{f.Reporting_Period} · {f.Original_Fine_Date}</div>
                      </td>
                      <td className="py-3 px-4 min-w-[230px]">
                        {isFineMatchedRecord(f) ? (
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300">
                                Matched
                              </span>
                              <span className="font-bold text-slate-900 dark:text-white">{f.Rider_Name || f.Rider_ID}</span>
                              {f.Rider_ID && <span className="font-mono text-[10px] text-blue-600 dark:text-blue-400">({f.Rider_ID})</span>}
                            </div>
                            <div className="text-[10px] text-slate-600 dark:text-slate-300 font-mono">
                              {[f.Rider_Mobile, f.Rider_Email].filter(Boolean).join(' · ') || 'No phone/email'}
                            </div>
                            <div className="text-[10px] text-slate-500 font-mono">
                              Bike: {f.Bike_ID || f.Bike_Number || f.Plate_Number} · Plate: {f.Plate_Number || f.Bike_Number}
                              {f.Bike_Brand ? ` (${f.Bike_Brand})` : ''}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {[f.Project_Name, f.Rider_Location, f.Rider_Status].filter(Boolean).join(' · ')}
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-0.5">
                            <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300">
                              Unmatched
                            </span>
                            <div className="text-[10px] text-slate-500 font-mono">
                              Plate: {f.Plate_Number || f.Bike_Number || '—'}
                            </div>
                            {f.Unmatched_Reason && (
                              <div className="text-[10px] text-rose-600 dark:text-rose-400">{f.Unmatched_Reason}</div>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-800 dark:text-slate-200">{f.Source}</div>
                        <div className="text-[10px] text-slate-400">{f.Status}</div>
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-blue-600 dark:text-blue-400">
                        {Number(f.Total_Amount_After_Discount ?? f.Total_Amount ?? 0).toFixed(2)} AED
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-amber-600">
                        {f.Black_Points || 0} Pts
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isPaid ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}>
                          {f.FLEDX_Payment_Status || 'Unpaid'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenInvoice(f.Fine_ID)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 hover:bg-blue-100 font-bold transition"
                          >
                            <Eye className="w-3.5 h-3.5" /> Invoice
                          </button>
                          {!isPaid && (
                            confirmDeleteFineId === f.Fine_ID ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteSingleFine(f.Fine_ID, String(f.Fine_Number || f.Fine_ID))}
                                  className="px-2 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-bold transition"
                                >
                                  Recycle Bin
                                </button>
                                {isSuperAdmin && (
                                  <button
                                    type="button"
                                    onClick={() => handlePermanentDeleteSingleFine(f.Fine_ID, String(f.Fine_Number || f.Fine_ID))}
                                    className="px-2 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-bold transition"
                                  >
                                    Delete Forever
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteFineId(null)}
                                  className="px-2 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-bold"
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteFineId(f.Fine_ID)}
                                title="Delete Fine (Move to Recycle Bin)"
                                className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUBTAB 4: MONTHLY REPORTS */}
      {activeSubTab === 'reports' && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Monthly Fine Reports</h3>
          <p className="text-xs text-slate-500">Cross-month breakdown of traffic fine counts, payable amounts, and black points.</p>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800 text-slate-500 uppercase text-[10px]">
                  <th className="py-3 px-4">Period</th>
                  <th className="py-3 px-4">Fine Count</th>
                  <th className="py-3 px-4">Original Amount</th>
                  <th className="py-3 px-4">Discounted Total</th>
                  <th className="py-3 px-4">Paid Amount</th>
                  <th className="py-3 px-4">Pending Amount</th>
                  <th className="py-3 px-4">Black Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {/* Dynamically grouped from records */}
                {Object.values(
                  finesList.reduce((acc: any, f) => {
                    const p = f.Reporting_Period || 'Unassigned';
                    if (!acc[p]) acc[p] = { period: p, count: 0, orig: 0, disc: 0, paid: 0, pending: 0, bp: 0 };
                    acc[p].count++;
                    acc[p].orig += Number(f.Amount || 0);
                    acc[p].disc += Number(f.Total_Amount_After_Discount ?? f.Total_Amount ?? 0);
                    const isPaid = String(f.FLEDX_Payment_Status || '').toLowerCase() === 'paid';
                    if (isPaid) acc[p].paid += Number(f.Paid_Amount || f.Total_Amount_After_Discount || 0);
                    acc[p].pending = Math.max(0, acc[p].disc - acc[p].paid);
                    acc[p].bp += Number(f.Black_Points || 0);
                    return acc;
                  }, {})
                ).map((r: any) => (
                  <tr key={r.period}>
                    <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{r.period}</td>
                    <td className="py-3 px-4 font-mono">{r.count}</td>
                    <td className="py-3 px-4 font-mono">{r.orig.toFixed(2)} AED</td>
                    <td className="py-3 px-4 font-mono font-bold text-blue-600">{r.disc.toFixed(2)} AED</td>
                    <td className="py-3 px-4 font-mono text-emerald-600">{r.paid.toFixed(2)} AED</td>
                    <td className="py-3 px-4 font-mono text-amber-600">{r.pending.toFixed(2)} AED</td>
                    <td className="py-3 px-4 font-mono text-rose-600">{r.bp} Pts</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUBTAB 5: INVOICES */}
      {activeSubTab === 'invoices' && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Corporate PDF Fine Invoices</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {invoicesList.map((inv) => (
              <div key={inv.Invoice_ID} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="text-xs font-mono font-bold text-slate-900 dark:text-white">{inv.Invoice_Number}</div>
                    <div className="text-[11px] text-slate-500">Fine No: {inv.Fine_Number}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
                    {inv.Reporting_Period}
                  </span>
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 space-y-0.5">
                  <p>Rider: <span className="font-semibold">{inv.Rider_Name}</span></p>
                  <p>Payable: <span className="font-mono font-bold text-slate-900 dark:text-white">{Number(inv.Total_After_Discount_AED || 0).toFixed(2)} AED</span></p>
                </div>
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => handleOpenInvoice(inv.Fine_ID)}
                    className="flex-1 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center justify-center gap-1.5"
                  >
                    <FileText className="w-3.5 h-3.5" /> View A4 Invoice
                  </button>
                  <a
                    href={inv.PDF_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition"
                  >
                    <Download className="w-4 h-4" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB 6: PAYMENT VERIFICATION */}
      {activeSubTab === 'payments' && (
        <div className="space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Rider Payment Receipt Verification</h3>
          <div className="space-y-3">
            {paymentsList.map((p) => {
              const isPending = String(p.Verification_Status || '').toLowerCase() === 'verification pending';
              return (
                <div key={p.Payment_ID} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-slate-900 dark:text-white">Fine: {p.Fine_Number}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        isPending ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {p.Verification_Status}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400">
                      Rider: <span className="font-semibold text-slate-800 dark:text-slate-200">{p.Rider_Name} ({p.Rider_ID})</span> · Paid Amount: <span className="font-mono font-bold text-blue-600">{Number(p.Paid_Amount).toFixed(2)} AED</span>
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono">
                      Ref / Tx: {p.Payment_Reference} · Date: {p.Payment_Date}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                    <a
                      href={p.Receipt_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 text-xs font-bold transition flex items-center gap-1.5"
                    >
                      <Eye className="w-4 h-4" /> View Receipt Photo
                    </a>
                    {isPending && (
                      <>
                        <button
                          onClick={() => handleVerifyPayment(p.Payment_ID, 'APPROVE')}
                          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow transition"
                        >
                          Approve Payment
                        </button>
                        <button
                          onClick={() => setVerifyingPayment(p)}
                          className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow transition"
                        >
                          Reject
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUBTAB 7: BLACK POINTS MANAGEMENT */}
      {activeSubTab === 'blackpoints' && (
        <div className="space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Black Points & Transfer Management</h3>
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800 text-slate-500 uppercase text-[10px]">
                  <th className="py-3 px-4">Fine # / Period</th>
                  <th className="py-3 px-4">Rider</th>
                  <th className="py-3 px-4">Black Points</th>
                  <th className="py-3 px-4">Expiry Date</th>
                  <th className="py-3 px-4">Transfer Eligibility</th>
                  <th className="py-3 px-4">Transfer Status</th>
                  <th className="py-3 px-4 text-right">Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {blackPointsList.map((bp) => (
                  <tr key={bp.BP_ID}>
                    <td className="py-3 px-4 font-mono font-bold text-slate-900 dark:text-white">
                      {bp.Fine_Number} <span className="text-[10px] text-slate-400 font-normal">({bp.Reporting_Period})</span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800 dark:text-slate-200">{bp.Rider_Name} ({bp.Rider_ID})</td>
                    <td className="py-3 px-4 font-mono font-bold text-rose-600">{bp.Black_Points} Pts</td>
                    <td className="py-3 px-4 font-mono">{bp.Black_Points_Expiry_Date || '—'}</td>
                    <td className="py-3 px-4 font-semibold text-blue-600">{bp.Transfer_Eligibility}</td>
                    <td className="py-3 px-4 font-semibold">{bp.Transfer_Status}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => {
                          setEditingBpFine(bp);
                          setBpEligibility(bp.Transfer_Eligibility || 'Under Review');
                          setBpStatus(bp.Transfer_Status || 'Pending');
                          setBpRef(bp.Transfer_Reference || '');
                          setBpRemarks(bp.Transfer_Remarks || '');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-600 font-bold hover:bg-blue-100 transition"
                      >
                        Edit Status
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUBTAB 8: TRANSFER MANAGEMENT (AUDIT HISTORY) */}
      {activeSubTab === 'transfers' && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Black Points Transfer Audit History</h3>
          <div className="space-y-3">
            {transferHistoryList.map((tr) => (
              <div key={tr.Transfer_ID} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex justify-between items-center text-xs">
                <div>
                  <div className="font-mono font-bold text-slate-900 dark:text-white">Fine: {tr.Fine_Number} · {tr.Black_Points} Black Points</div>
                  <div className="text-slate-600 dark:text-slate-400">Rider: <span className="font-semibold">{tr.Rider_Name}</span> · State: {tr.Previous_State} → <span className="text-blue-600 font-bold">{tr.Transfer_Eligibility} / {tr.Transfer_Status}</span></div>
                  {tr.Remarks && <div className="text-[11px] text-slate-500 mt-1">Remarks: {tr.Remarks}</div>}
                </div>
                <div className="text-right text-[11px] text-slate-400 font-mono">
                  <div>{tr.Created_At}</div>
                  <div>By: {tr.Updated_By}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB: MATCHED FINES (WITH FULL RIDER DETAILS) */}
      {activeSubTab === 'matched' && (() => {
        const matchedRows = finesList.filter(isFineMatchedRecord);
        const totalPayable = matchedRows.reduce(
          (s, f) => s + Number(f.Total_Amount_After_Discount ?? f.Total_Amount ?? 0),
          0
        );
        const totalPts = matchedRows.reduce((s, f) => s + Number(f.Black_Points || 0), 0);
        return (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Matched Fines &amp; Rider Details</h3>
                <p className="text-xs text-slate-500">
                  Every plate number matched to a Rider with live name, ID, contact, location, project, and bike details.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs font-mono font-bold">
                <span className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900">
                  Matched: {matchedRows.length}
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900">
                  Payable: {totalPayable.toLocaleString()} AED
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900">
                  Black Points: {totalPts} Pts
                </span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search matched rider name, ID, mobile, plate, fine no..."
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
              <button
                type="button"
                onClick={handleRematchAllUnmatched}
                disabled={rematchingAll || loading}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${rematchingAll ? 'animate-spin' : ''}`} />
                {rematchingAll ? 'Re-Matching...' : 'Re-Match Unmatched Plates'}
              </button>
            </div>

            {matchedRows.length === 0 ? (
              <div className="p-10 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500">
                No matched fines found for the current filters. Upload a fine sheet or click &ldquo;Re-Match Unmatched Plates&rdquo;.
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {matchedRows.map((f) => {
                  const isPaid = String(f.FLEDX_Payment_Status || '').toLowerCase() === 'paid';
                  return (
                    <div
                      key={f.Fine_ID}
                      className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                        <div className="flex items-start gap-3">
                          <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                            <User className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-bold text-slate-900 dark:text-white">{f.Rider_Name || f.Rider_ID}</span>
                              <span className="font-mono text-[11px] font-bold text-blue-600 dark:text-blue-400">{f.Rider_ID}</span>
                              {f.Rider_Status && (
                                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                                  {f.Rider_Status}
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                              {[f.Rider_Mobile, f.Rider_Email].filter(Boolean).join(' · ') || 'No contact on file'}
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1.5 flex-wrap">
                              <Building className="w-3 h-3 text-slate-400" />
                              <span>{[f.Project_Name || 'No Project', f.Rider_Location || 'No Location'].join(' · ')}</span>
                            </div>
                          </div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                            isPaid
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300'
                          }`}
                        >
                          {f.FLEDX_Payment_Status || 'Unpaid'}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                        <div>
                          <div className="text-[10px] text-slate-400 uppercase font-semibold">Fine #</div>
                          <div className="font-mono font-bold text-slate-900 dark:text-white">{f.Fine_Number}</div>
                          <div className="text-[10px] text-slate-500">{f.Original_Fine_Date || f.Reporting_Period}</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-400 uppercase font-semibold">Bike / Plate</div>
                          <div className="font-mono font-bold text-slate-900 dark:text-white">{f.Plate_Number || f.Bike_Number}</div>
                          <div className="text-[10px] text-slate-500">{[f.Bike_ID, f.Bike_Brand].filter(Boolean).join(' · ')}</div>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-400 uppercase font-semibold">Payable / Points</div>
                          <div className="font-mono font-bold text-blue-600 dark:text-blue-400">
                            {Number(f.Total_Amount_After_Discount ?? f.Total_Amount ?? 0).toFixed(2)} AED
                          </div>
                          <div className="text-[10px] font-mono text-amber-600 font-bold">{f.Black_Points || 0} Black Pts</div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px]">
                        <span className="text-slate-500 truncate">{f.Source}{f.Fine_Location ? ` · ${f.Fine_Location}` : ''}</span>
                        <div className="inline-flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleOpenInvoice(f.Fine_ID)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 hover:bg-blue-100 font-bold transition"
                          >
                            <Eye className="w-3.5 h-3.5" /> Invoice
                          </button>
                          {!isPaid && (
                            confirmDeleteFineId === f.Fine_ID ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteSingleFine(f.Fine_ID, String(f.Fine_Number || f.Fine_ID))}
                                  className="px-2 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-bold"
                                >
                                  Recycle Bin
                                </button>
                                {isSuperAdmin && (
                                  <button
                                    type="button"
                                    onClick={() => handlePermanentDeleteSingleFine(f.Fine_ID, String(f.Fine_Number || f.Fine_ID))}
                                    className="px-2 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-bold"
                                  >
                                    Delete Forever
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteFineId(null)}
                                  className="px-2 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-bold"
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteFineId(f.Fine_ID)}
                                title="Delete Fine (Move to Recycle Bin)"
                                className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })()}

      {/* SUBTAB 9: UNMATCHED FINES */}
      {activeSubTab === 'unmatched' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Unmatched Fines (Manual Rider Assignment)</h3>
              <p className="text-xs text-slate-500">Re-run automatic plate matching or manually assign any fine to a Rider.</p>
            </div>
            <button
              type="button"
              onClick={handleRematchAllUnmatched}
              disabled={rematchingAll || loading}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${rematchingAll ? 'animate-spin' : ''}`} />
              {rematchingAll ? 'Re-Matching...' : 'Re-Match All by Plate Number'}
            </button>
          </div>
          {unmatchedList.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500">
              All fines are currently matched to riders.
            </div>
          ) : (
            <div className="space-y-3">
              {unmatchedList.map((unm) => (
                <div key={unm.Unmatched_ID} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="space-y-1">
                    <div className="text-xs font-mono font-bold text-slate-900 dark:text-white">Fine No: {unm.Fine_Number} ({unm.Source})</div>
                    <div className="text-xs text-rose-600 font-medium">Reason: {unm.Reason}</div>
                    <div className="text-xs text-slate-500 font-mono">Plate: {unm.Plate_Number} · Date: {unm.Original_Fine_Date} · Amount: {unm.Amount_After_Discount_AED} AED</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => setResolvingUnmatched(unm)}
                      className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition"
                    >
                      Assign to Rider Manually
                    </button>
                    {confirmDeleteFineId === unm.Fine_ID ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handleDeleteSingleFine(String(unm.Fine_ID), String(unm.Fine_Number || unm.Fine_ID))}
                          className="px-2.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold"
                        >
                          Recycle Bin
                        </button>
                        {isSuperAdmin && (
                          <button
                            type="button"
                            onClick={() => handlePermanentDeleteSingleFine(String(unm.Fine_ID), String(unm.Fine_Number || unm.Fine_ID))}
                            className="px-2.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
                          >
                            Delete Forever
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteFineId(null)}
                          className="px-2.5 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteFineId(String(unm.Fine_ID))}
                        title="Delete Unmatched Fine (Move to Recycle Bin)"
                        className="p-2 rounded-xl text-rose-600 border border-rose-200 dark:border-rose-900 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 10: IMPORT HISTORY */}
      {activeSubTab === 'history' && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Fine Import History Audit Log</h3>
          <div className="space-y-3">
            {importHistory.map((imp) => (
              <div key={imp.Import_ID} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex justify-between items-center text-xs">
                <div>
                  <div className="font-mono font-bold text-slate-900 dark:text-white">{imp.File_Name} ({imp.Reporting_Period})</div>
                  <div className="text-slate-600 dark:text-slate-400">
                    Matched: <span className="font-bold text-emerald-600">{imp.Matched_Count}</span>
                    {' · '}Unmatched: <span className="font-bold text-amber-600">{imp.Unmatched_Count}</span>
                    {' · '}Skipped Duplicates: {imp.Duplicate_Skipped_Count}
                    {Number(imp.Duplicate_Updated_Count || 0) > 0 && ` · Updated: ${imp.Duplicate_Updated_Count}`}
                    {Number(imp.Replaced_Archived_Count || 0) > 0 && ` · Replaced/Archived: ${imp.Replaced_Archived_Count}`}
                  </div>
                </div>
                <div className="text-right text-[11px] text-slate-400 font-mono">
                  <div>{imp.Created_At}</div>
                  <div>By: {imp.Uploaded_By}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB 11: SETTINGS */}
      {activeSubTab === 'settings' && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm max-w-2xl">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">Fine & Invoice Corporate Settings</h3>
          <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Company Name</label>
              <input
                type="text"
                value={settingsForm.companyName}
                onChange={(e) => setSettingsForm({ ...settingsForm, companyName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Company Email</label>
                <input
                  type="email"
                  value={settingsForm.companyEmail}
                  onChange={(e) => setSettingsForm({ ...settingsForm, companyEmail: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Contact Info</label>
                <input
                  type="text"
                  value={settingsForm.companyContactInfo}
                  onChange={(e) => setSettingsForm({ ...settingsForm, companyContactInfo: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Company Address</label>
              <input
                type="text"
                value={settingsForm.companyAddress}
                onChange={(e) => setSettingsForm({ ...settingsForm, companyAddress: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Invoice Footer Text</label>
              <textarea
                rows={2}
                value={settingsForm.invoiceFooterText}
                onChange={(e) => setSettingsForm({ ...settingsForm, invoiceFooterText: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white">SMS OTP Gateway Integration (Optional)</h4>
                  <p className="text-[11px] text-slate-500">Enable real automated SMS OTP dispatch for rider password resets.</p>
                </div>
                <input
                  type="checkbox"
                  checked={settingsForm.smsEnabled}
                  onChange={(e) => setSettingsForm({ ...settingsForm, smsEnabled: e.target.checked })}
                  className="w-4 h-4 rounded text-blue-600"
                />
              </div>
              {settingsForm.smsEnabled && (
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">SMS Gateway Webhook URL</label>
                  <input
                    type="url"
                    placeholder="https://api.smsgateway.ae/send"
                    value={settingsForm.smsWebhookUrl}
                    onChange={(e) => setSettingsForm({ ...settingsForm, smsWebhookUrl: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono text-[11px]"
                  />
                </div>
              )}
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow transition"
              >
                Save Fine Settings
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Corporate A4 Invoice Modal */}
      <FineInvoiceModal
        isOpen={invoiceModalOpen}
        onClose={() => setInvoiceModalOpen(false)}
        viewModel={selectedInvoiceVm}
        token={token}
      />

      {/* Reject Payment Reason Modal */}
      {verifyingPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Reject Payment Proof</h3>
            <p className="text-xs text-slate-500">Please provide a mandatory reason for rejecting this payment submission.</p>
            <textarea
              rows={3}
              placeholder="e.g. Receipt image is blurry or transaction reference number does not match bank deposit..."
              value={paymentDecisionReason}
              onChange={(e) => setPaymentDecisionReason(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setVerifyingPayment(null)} className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold">Cancel</button>
              <button onClick={() => handleVerifyPayment(verifyingPayment.Payment_ID, 'REJECT')} className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold">Confirm Rejection</button>
            </div>
          </div>
        </div>
      )}

      {/* Manual Unmatched Fine Assignment Modal */}
      {resolvingUnmatched && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Manually Assign Unmatched Fine</h3>
            <p className="text-xs text-slate-500">Fine No: <span className="font-mono font-bold">{resolvingUnmatched.Fine_Number}</span> · Plate: {resolvingUnmatched.Plate_Number}</p>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Target Rider ID</label>
              <input
                type="text"
                placeholder="e.g. FLD-1001"
                value={resolveRiderId}
                onChange={(e) => setResolveRiderId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Admin Remarks</label>
              <input
                type="text"
                placeholder="e.g. Verified plate ownership from paper handover log"
                value={resolveRemarks}
                onChange={(e) => setResolveRemarks(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setResolvingUnmatched(null)} className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold">Cancel</button>
              <button onClick={handleResolveUnmatched} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold">Assign Fine</button>
            </div>
          </div>
        </div>
      )}

      {/* Black Points Edit Modal */}
      {editingBpFine && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Update Black Points & Transfer Status</h3>
            <p className="text-xs text-slate-500">Fine: <span className="font-mono font-bold">{editingBpFine.Fine_Number}</span> · Points: {editingBpFine.Black_Points}</p>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Transfer Eligibility</label>
              <select
                value={bpEligibility}
                onChange={(e) => setBpEligibility(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              >
                <option value="Transferable">Transferable</option>
                <option value="Not Transferable">Not Transferable</option>
                <option value="Under Review">Under Review</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Transfer Status</label>
              <select
                value={bpStatus}
                onChange={(e) => setBpStatus(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              >
                <option value="Pending">Pending</option>
                <option value="Transferred">Transferred</option>
                <option value="Not Transferred">Not Transferred</option>
                <option value="Transfer Rejected">Transfer Rejected</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Transfer Reference / Notice Number</label>
              <input
                type="text"
                value={bpRef}
                onChange={(e) => setBpRef(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Remarks</label>
              <input
                type="text"
                value={bpRemarks}
                onChange={(e) => setBpRemarks(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setEditingBpFine(null)} className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold">Cancel</button>
              <button onClick={handleUpdateBlackPoints} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold">Save Changes</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
