import React, { useState, useEffect, useRef } from 'react';
import {
  FileText,
  DollarSign,
  ShieldAlert,
  CheckCircle,
  Download,
  Printer,
  Share2,
  Eye,
  Camera,
  Upload,
  AlertTriangle,
  X,
  RefreshCw,
} from 'lucide-react';
import { FineInvoiceModal } from './FineInvoiceModal.tsx';
import { callFledxApi } from '../services/fledxClient.ts';
import { useFledxLanguage } from '../hooks/useFledxLanguage.tsx';

interface RiderFinesSectionProps {
  token: string;
  isRtl?: boolean;
}

export const RiderFinesSection: React.FC<RiderFinesSectionProps> = ({ token, isRtl: propRtl = false }) => {
  const { t, isRtl: ctxRtl } = useFledxLanguage();
  const isRtl = propRtl || ctxRtl;
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [modalErrorMsg, setModalErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [finesList, setFinesList] = useState<any[]>([]);
  const [disputesList, setDisputesList] = useState<any[]>([]);
  const [summary, setSummary] = useState({ totalFines: 0, pendingAmount: 0, paidAmount: 0, totalBlackPoints: 0 });
  const [assignedBike, setAssignedBike] = useState<{ BikeID: string; RegistrationNumber: string; BikeBrand: string } | null>(null);

  // Invoice Modal State
  const [selectedInvoiceVm, setSelectedInvoiceVm] = useState<any>(null);
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [activeFineForModal, setActiveFineForModal] = useState<any>(null);

  // Payment Proof Modal State
  const [paymentModalFine, setPaymentModalFine] = useState<any>(null);
  const [paidAmountInput, setPaidAmountInput] = useState('');
  const [paymentDateInput, setPaymentDateInput] = useState(new Date().toISOString().slice(0, 10));
  const [paymentRefInput, setPaymentRefInput] = useState('');
  const [paymentNotesInput, setPaymentNotesInput] = useState('');
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptBase64, setReceiptBase64] = useState('');
  const receiptInputRef = useRef<HTMLInputElement>(null);

  // Dispute / Report Issue Modal State
  const [disputeModalFine, setDisputeModalFine] = useState<any>(null);
  const [disputeReasonInput, setDisputeReasonInput] = useState('');
  const [disputePhotos, setDisputePhotos] = useState<Array<{ FileName: string; MimeType: string; Base64Data: string }>>([]);
  const disputePhotoInputRef = useRef<HTMLInputElement>(null);

  const loadMyFines = async (opts?: { preserveMessages?: boolean }) => {
    try {
      setLoading(true);
      if (!opts?.preserveMessages) setErrorMsg('');
      const [json, dispJson] = await Promise.all([
        callFledxApi<any>('riderGetMyFines', { token }, 'rider'),
        callFledxApi<{ disputes: any[] }>('riderGetMyDisputes', { token }, 'rider').catch(() => null),
      ]);
      if (!json.success) throw new Error(json.message);
      setFinesList(json.data.fines || []);
      setSummary(json.data.summary || { totalFines: 0, pendingAmount: 0, paidAmount: 0, totalBlackPoints: 0 });
      setAssignedBike(json.data.assignedBike || null);
      if (dispJson?.success && dispJson.data?.disputes) {
        setDisputesList(dispJson.data.disputes);
      }
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Failed to load your fines.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadMyFines();
    }
  }, [token]);

  const handleOpenInvoice = (f: any) => {
    setActiveFineForModal(f);
    setSelectedInvoiceVm(f.Invoice_ViewModel);
    setInvoiceModalOpen(true);
  };

  const handleReceiptFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setModalErrorMsg('');
    setReceiptFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      setReceiptBase64(String(reader.result || ''));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitPaymentProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentModalFine || !receiptBase64) {
      setModalErrorMsg('Please attach your payment receipt photo.');
      return;
    }
    try {
      setLoading(true);
      setModalErrorMsg('');
      const json = await callFledxApi<any>(
        'riderSubmitFinePayment',
        {
          token,
          Fine_ID: paymentModalFine.Fine_ID,
          Paid_Amount: Number(paidAmountInput || paymentModalFine.Total_Amount_After_Discount),
          Payment_Date: paymentDateInput,
          Payment_Reference: paymentRefInput,
          Notes: paymentNotesInput,
          Base64Data: receiptBase64,
          MimeType: receiptFile?.type || 'image/jpeg',
          FileName: receiptFile?.name || 'receipt.jpg',
        },
        'rider'
      );
      if (!json.success) throw new Error(json.message);
      setPaymentModalFine(null);
      setPaidAmountInput('');
      setPaymentRefInput('');
      setPaymentNotesInput('');
      setReceiptFile(null);
      setReceiptBase64('');
      setInvoiceModalOpen(false);
      await loadMyFines({ preserveMessages: true });
      setSuccessMsg('Payment receipt submitted for Admin verification.');
    } catch (e) {
      setModalErrorMsg(e instanceof Error ? e.message : 'Payment submission failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDisputePhotosChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 4);
    if (files.length === 0) return;
    Promise.all(
      files.map(
        (file) =>
          new Promise<{ FileName: string; MimeType: string; Base64Data: string }>((resolve) => {
            const reader = new FileReader();
            reader.onload = () =>
              resolve({
                FileName: file.name,
                MimeType: file.type || 'image/jpeg',
                Base64Data: String(reader.result || ''),
              });
            reader.readAsDataURL(file);
          })
      )
    ).then((encoded) => setDisputePhotos((prev) => [...prev, ...encoded].slice(0, 4)));
  };

  const handleSubmitDispute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!disputeModalFine || !disputeReasonInput.trim()) {
      setModalErrorMsg('Please enter your dispute reason.');
      return;
    }
    try {
      setLoading(true);
      setModalErrorMsg('');
      const json = await callFledxApi<any>(
        'riderSubmitFineDispute',
        {
          token,
          Fine_ID: disputeModalFine.Fine_ID,
          Reason: disputeReasonInput,
          Explanation: disputeReasonInput,
          SupportingPhotos: disputePhotos,
        },
        'rider'
      );
      if (!json.success) throw new Error(json.message);
      setDisputeModalFine(null);
      setDisputeReasonInput('');
      setDisputePhotos([]);
      setInvoiceModalOpen(false);
      await loadMyFines({ preserveMessages: true });
      setSuccessMsg('Dispute submitted to Fleet Admin.');
    } catch (e) {
      setModalErrorMsg(e instanceof Error ? e.message : 'Dispute failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-12" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Header & KPI Summary Cards */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{t('rider.myFines')}</h2>
            <p className="text-xs text-slate-500">
              {assignedBike?.RegistrationNumber
                ? `Showing fines for your assigned bike (${assignedBike.RegistrationNumber}) and rider account.`
                : 'Inspect your corporate PDF invoices, black points, and submit self-payment receipts.'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {finesList.length > 0 && (
              <button
                type="button"
                onClick={() => setDisputeModalFine(finesList[0])}
                className="px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold flex items-center gap-1.5"
              >
                <AlertTriangle className="w-3.5 h-3.5" /> {t('rider.reportIssue')}
              </button>
            )}
            <button
              onClick={() => loadMyFines()}
              aria-label="Refresh fines"
              className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 transition"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="text-[11px] font-semibold text-slate-500">Total Fines</div>
            <div className="text-2xl font-black text-slate-900 dark:text-white font-mono mt-1">{summary.totalFines}</div>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="text-[11px] font-semibold text-slate-500">Pending Amount</div>
            <div className="text-2xl font-black text-amber-600 dark:text-amber-400 font-mono mt-1">{summary.pendingAmount.toFixed(2)} AED</div>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="text-[11px] font-semibold text-slate-500">Paid Amount</div>
            <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono mt-1">{summary.paidAmount.toFixed(2)} AED</div>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="text-[11px] font-semibold text-slate-500">Total Black Points</div>
            <div className="text-2xl font-black text-rose-600 dark:text-rose-400 font-mono mt-1">{summary.totalBlackPoints} Pts</div>
          </div>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-xs font-medium">
          {successMsg}
        </div>
      )}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 text-xs font-medium">
          {errorMsg}
        </div>
      )}

      {/* Individual Fine Cards */}
      <div className="space-y-4">
        {finesList.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 text-xs">
            {assignedBike?.RegistrationNumber
              ? `No traffic fines found for your assigned bike (${assignedBike.RegistrationNumber}). Great job driving safely!`
              : 'No traffic fines found assigned to your account. Great job driving safely!'}
          </div>
        ) : (
          finesList.map((f) => {
            const isPaid = String(f.FLEDX_Payment_Status || '').toLowerCase() === 'paid';
            const isPending = String(f.FLEDX_Payment_Status || '').toLowerCase().includes('pending');
            const payableAmt = Number(f.Total_Amount_After_Discount ?? f.Total_Amount ?? 0);
            return (
              <div key={f.Fine_ID} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-mono font-bold text-slate-900 dark:text-white">{f.Fine_Number}</span>
                      <span className="text-xs text-slate-500">({f.Source})</span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">Date: {f.Original_Fine_Date} · Bike: <span className="font-semibold text-slate-800 dark:text-slate-200">{f.Bike_Number || f.Plate_Number}</span></div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      isPaid ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300' :
                      isPending ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300' :
                      'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}>
                      {f.FLEDX_Payment_Status || 'Unpaid'}
                    </span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 flex flex-wrap justify-between items-center gap-3 text-xs">
                  <div>
                    <span className="text-slate-500 block">Payable Amount</span>
                    <span className="font-mono font-black text-blue-600 dark:text-blue-400 text-base">{payableAmt.toFixed(2)} AED</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Black Points</span>
                    <span className="font-mono font-bold text-rose-600 text-sm">{f.Black_Points || 0} Pts</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Transfer Status</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{f.Transfer_Status || 'Pending'}</span>
                  </div>
                </div>

                {f.Fine_Description && (
                  <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                    {f.Fine_Description}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200 dark:border-slate-800 justify-end">
                  <button
                    onClick={() => handleOpenInvoice(f)}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center gap-1.5"
                  >
                    <FileText className="w-4 h-4" /> View Invoice & PDF
                  </button>
                  {!isPaid && !isPending && (
                    <button
                      onClick={() => {
                        setPaymentModalFine(f);
                        setPaidAmountInput(String(payableAmt));
                      }}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center gap-1.5"
                    >
                      <CheckCircle className="w-4 h-4" /> I Paid This Fine
                    </button>
                  )}
                  {isPending && (
                    <span className="text-xs text-amber-600 font-semibold px-3 py-2 bg-amber-50 dark:bg-amber-950/40 rounded-xl">
                      Payment Verification Pending
                    </span>
                  )}
                  <button
                    onClick={() => setDisputeModalFine(f)}
                    className="px-3 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-300 transition"
                  >
                    Dispute
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Corporate A4 Invoice Modal */}
      <FineInvoiceModal
        isOpen={invoiceModalOpen}
        onClose={() => setInvoiceModalOpen(false)}
        viewModel={selectedInvoiceVm}
        token={token}
        isRiderMode={true}
        onOpenPaymentModal={() => {
          setPaymentModalFine(activeFineForModal);
          setPaidAmountInput(String(activeFineForModal?.Total_Amount_After_Discount ?? 0));
          setInvoiceModalOpen(false);
        }}
        onOpenDisputeModal={() => {
          setDisputeModalFine(activeFineForModal);
          setInvoiceModalOpen(false);
        }}
      />

      {/* Self-Payment Proof Submission Modal */}
      {paymentModalFine && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm overflow-y-auto">
          <form onSubmit={handleSubmitPaymentProof} className="w-full max-w-lg bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-emerald-500" /> Submit Fine Payment Proof
              </h3>
              <button type="button" onClick={() => { setPaymentModalFine(null); setModalErrorMsg(''); }} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500">Fine No: <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{paymentModalFine.Fine_Number}</span></p>
            {modalErrorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs font-medium">
                {modalErrorMsg}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Paid Amount (AED)</label>
                <input
                  type="number"
                  step="0.01"
                  value={paidAmountInput}
                  onChange={(e) => setPaidAmountInput(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono font-bold"
                  required
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Payment Date</label>
                <input
                  type="date"
                  value={paymentDateInput}
                  onChange={(e) => setPaymentDateInput(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Transaction / Reference Number</label>
              <input
                type="text"
                placeholder="e.g. RTA-TRX-99883344 or Bank Transfer Ref"
                value={paymentRefInput}
                onChange={(e) => setPaymentRefInput(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Payment Receipt Photo (Camera or Gallery)</label>
              <div
                onClick={() => receiptInputRef.current?.click()}
                className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-emerald-500 rounded-xl p-6 text-center cursor-pointer bg-slate-50 dark:bg-slate-900/50"
              >
                <input
                  ref={receiptInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={handleReceiptFileChange}
                />
                <Camera className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {receiptFile ? receiptFile.name : 'Tap to snap receipt photo or upload image'}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Additional Notes (Optional)</label>
              <input
                type="text"
                placeholder="Any remarks for admin..."
                value={paymentNotesInput}
                onChange={(e) => setPaymentNotesInput(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setPaymentModalFine(null)} className="px-4 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold">Cancel</button>
              <button type="submit" disabled={loading} className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow">Submit Receipt</button>
            </div>
          </form>
        </div>
      )}

      {/* My Disputes & Status Section */}
      <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-amber-500" /> {t('rider.myDisputes')} ({disputesList.length})
        </h3>
        {disputesList.length === 0 ? (
          <div className="p-6 text-center rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 text-xs text-slate-500">
            {t('rider.noDisputes')}
          </div>
        ) : (
          <div className="space-y-2.5">
            {disputesList.map((d) => (
              <div key={String(d.Dispute_ID)} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs space-y-2">
                <div className="flex flex-wrap justify-between items-center gap-2">
                  <div>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">{String(d.Dispute_ID)}</span>
                    <span className="text-slate-500 ml-2">Fine #{String(d.Fine_Number)}</span>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    d.Status === 'Approved' ? 'bg-emerald-100 text-emerald-800' :
                    d.Status === 'Rejected' ? 'bg-rose-100 text-rose-800' :
                    d.Status === 'Resolved' ? 'bg-blue-100 text-blue-800' :
                    d.Status === 'Under Review' ? 'bg-amber-100 text-amber-800' :
                    'bg-slate-100 text-slate-700'
                  }`}>
                    {t(`dispute.${String(d.Status || 'Pending')}`, String(d.Status || 'Pending'))}
                  </span>
                </div>
                <p className="text-slate-600 dark:text-slate-300">{String(d.Explanation || d.Reason || '')}</p>
                {d.Admin_Reply && (
                  <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300">
                    <strong>{t('rider.adminReply')}:</strong> {String(d.Admin_Reply)}
                  </div>
                )}
                <div className="text-[10px] text-slate-400 font-mono">{String(d.created_at || '')}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Dispute / Report Issue Modal */}
      {disputeModalFine && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <form onSubmit={handleSubmitDispute} className="w-full max-w-md bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">{t('rider.reportIssue')}</h3>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">{t('rider.selectFine')}</label>
              <select
                value={disputeModalFine.Fine_ID}
                onChange={(e) => {
                  const chosen = finesList.find((f) => f.Fine_ID === e.target.value);
                  if (chosen) setDisputeModalFine(chosen);
                }}
                className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs border border-slate-200 dark:border-slate-700"
              >
                {finesList.map((f) => (
                  <option key={f.Fine_ID} value={f.Fine_ID}>
                    {f.Fine_Number} · {f.Original_Fine_Date} · {Number(f.Total_Amount_After_Discount ?? f.Total_Amount ?? 0).toFixed(2)} AED
                  </option>
                ))}
              </select>
            </div>
            {modalErrorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs font-medium">
                {modalErrorMsg}
              </div>
            )}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">{t('rider.explanation')}</label>
              <textarea
                rows={4}
                placeholder="Explain why you are disputing this fine (e.g., bike was not assigned to me on this date)..."
                value={disputeReasonInput}
                onChange={(e) => setDisputeReasonInput(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">{t('rider.supportingPhotos')} ({disputePhotos.length}/4)</label>
              <input
                ref={disputePhotoInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleDisputePhotosChange}
              />
              <button
                type="button"
                onClick={() => disputePhotoInputRef.current?.click()}
                className="w-full p-3 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center justify-center gap-2 hover:border-blue-500"
              >
                <Upload className="w-4 h-4" /> Attach Supporting Photos
              </button>
              {disputePhotos.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {disputePhotos.map((p, idx) => (
                    <span key={idx} className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[10px] font-medium flex items-center gap-1">
                      {p.FileName}
                      <button
                        type="button"
                        onClick={() => setDisputePhotos((prev) => prev.filter((_, i) => i !== idx))}
                        className="text-rose-500"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => { setDisputeModalFine(null); setDisputePhotos([]); }} className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold">{t('common.cancel')}</button>
              <button type="submit" disabled={loading} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold">{t('rider.submitDispute')}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
