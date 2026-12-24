import React, { useState } from 'react';
import {
  X,
  Download,
  Printer,
  Share2,
  CheckCircle,
  AlertTriangle,
  Building2,
  UserCheck,
  FileText,
  DollarSign,
  ShieldAlert,
  CreditCard,
} from 'lucide-react';
import type { FineInvoiceViewModel } from '../utils/fineInvoiceData.ts';

interface FineInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  viewModel: FineInvoiceViewModel | null;
  token: string;
  isRiderMode?: boolean;
  onOpenPaymentModal?: () => void;
  onOpenDisputeModal?: () => void;
}

export const FineInvoiceModal: React.FC<FineInvoiceModalProps> = ({
  isOpen,
  onClose,
  viewModel,
  token,
  isRiderMode = false,
  onOpenPaymentModal,
  onOpenDisputeModal,
}) => {
  const [sharing, setSharing] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  if (!isOpen || !viewModel) return null;

  const pdfDownloadUrl = `/api/fines/${encodeURIComponent(viewModel.fineId)}/invoice.pdf?download=1&token=${encodeURIComponent(token)}`;
  const pdfViewUrl = `/api/fines/${encodeURIComponent(viewModel.fineId)}/invoice.pdf?token=${encodeURIComponent(token)}`;

  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        setSharing(true);
        await navigator.share({
          title: `FLEDX Invoice ${viewModel.invoiceNumber}`,
          text: `Traffic Fine Invoice for ${viewModel.fineNumber} - Total ${viewModel.totalAmountAfterDiscount.toFixed(2)} AED`,
          url: window.location.origin + pdfViewUrl,
        });
      } else {
        await navigator.clipboard.writeText(window.location.origin + pdfViewUrl);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2500);
      }
    } catch {
      // User cancelled share
    } finally {
      setSharing(false);
    }
  };

  const isPaid = viewModel.fledxPaymentStatus.toLowerCase() === 'paid';
  const isVerificationPending = viewModel.fledxPaymentStatus.toLowerCase().includes('pending');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-2 sm:p-4 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-white dark:bg-[#0B1220] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[92vh]">
        {/* Modal Header Actions */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                FLEDX Corporate Traffic Fine Invoice
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                {viewModel.invoiceNumber} · Fine No: {viewModel.fineNumber}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={pdfDownloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition"
            >
              <Download className="w-4 h-4" /> Download PDF
            </a>
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition"
            >
              <Printer className="w-4 h-4" /> Print
            </button>
            <button
              onClick={handleShare}
              disabled={sharing}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition"
            >
              <Share2 className="w-4 h-4" /> {copiedLink ? 'Link Copied' : 'Share'}
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Invoice Printable Preview Container */}
        <div className="p-6 sm:p-10 overflow-y-auto space-y-6 text-slate-800 dark:text-slate-200">
          {/* Top Brand Banner */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-6 border-b border-slate-200 dark:border-slate-800 gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-[#102139] flex items-center justify-center text-[#16C5AC] font-bold text-xl shadow">
                F
              </div>
              <div>
                <h1 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">FLEDX</h1>
                <p className="text-xs font-medium text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                  Traffic Fine Invoice & Financial Statement
                </p>
              </div>
            </div>
            <div className="text-right sm:text-right w-full sm:w-auto bg-slate-50 dark:bg-slate-900/60 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800">
              <div className="text-xs font-semibold text-slate-500">INVOICE NUMBER</div>
              <div className="text-sm font-mono font-bold text-slate-900 dark:text-white">{viewModel.invoiceNumber}</div>
              <div className="text-xs text-slate-500 mt-1">Reporting Period: <span className="font-semibold text-slate-800 dark:text-slate-200">{viewModel.reportingPeriod}</span></div>
            </div>
          </div>

          {/* Section A & B: Company & Rider Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Section A */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wide">
                <Building2 className="w-4 h-4" /> Section A – Company Information
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">{viewModel.companyName}</div>
              <div className="text-xs text-slate-600 dark:text-slate-400 space-y-0.5">
                <p>{viewModel.companyAddress}</p>
                <p>{viewModel.companyContactInfo}</p>
                <p>{viewModel.companyEmail}</p>
              </div>
            </div>

            {/* Section B */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wide">
                <UserCheck className="w-4 h-4" /> Section B – Rider Information
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                {viewModel.riderFullName} <span className="text-xs font-mono font-normal text-slate-500">({viewModel.riderId})</span>
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400 space-y-0.5">
                <p>Mobile: <span className="font-semibold">{viewModel.riderMobile}</span></p>
                <p>Bike: <span className="font-semibold">{viewModel.bikeNumber}</span> ({viewModel.bikeBrand})</p>
                <p>Project: <span className="font-semibold">{viewModel.projectName}</span></p>
              </div>
            </div>
          </div>

          {/* Section C: Traffic Fine Details */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
              <FileText className="w-4 h-4 text-emerald-500" /> Section C – Traffic Fine Details
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <span className="text-slate-500 block">Fine Number</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">{viewModel.fineNumber}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Authority Source</span>
                <span className="font-semibold text-slate-900 dark:text-white">{viewModel.authoritySource}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Fine Date & Time</span>
                <span className="font-semibold text-slate-900 dark:text-white">{viewModel.fineDate} {viewModel.fineTime}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Plate Number</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">{viewModel.plateNumber} ({viewModel.plateSource})</span>
              </div>
              <div>
                <span className="text-slate-500 block">Ticket Type</span>
                <span className="font-semibold text-slate-900 dark:text-white">{viewModel.ticketType}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Plate Color / Kind</span>
                <span className="font-semibold text-slate-900 dark:text-white">{viewModel.plateColor} / {viewModel.plateKind}</span>
              </div>
              <div className="col-span-2">
                <span className="text-slate-500 block">Fine Location</span>
                <span className="font-semibold text-slate-900 dark:text-white">{viewModel.fineLocation}</span>
              </div>
            </div>
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-xs">
              <span className="text-slate-500 block mb-0.5">Fine Description</span>
              <p className="font-medium text-slate-900 dark:text-white">{viewModel.fineDescription}</p>
            </div>
          </div>

          {/* Section D: Financial Breakdown Table */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
              <DollarSign className="w-4 h-4 text-blue-500" /> Section D – Financial Breakdown (AED)
            </div>
            <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 font-bold border-b border-slate-200 dark:border-slate-800">
                    <th className="py-2.5 px-4">Description</th>
                    <th className="py-2.5 px-4 text-right">Amount (AED)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  <tr>
                    <td className="py-2.5 px-4 text-slate-600 dark:text-slate-400">Original Fine Amount (Authority)</td>
                    <td className="py-2.5 px-4 text-right font-mono font-semibold">{viewModel.originalAmount.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 text-slate-600 dark:text-slate-400">Authority Discount Rate</td>
                    <td className="py-2.5 px-4 text-right font-mono font-semibold text-emerald-600 dark:text-emerald-400">{viewModel.discountRate}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 text-slate-600 dark:text-slate-400">Late Charges</td>
                    <td className="py-2.5 px-4 text-right font-mono font-semibold">{viewModel.lateCharges.toFixed(2)}</td>
                  </tr>
                  <tr className="bg-slate-50 dark:bg-slate-900/50">
                    <td className="py-2.5 px-4 font-bold text-slate-900 dark:text-white">Total Fine Amount (Before Discount)</td>
                    <td className="py-2.5 px-4 text-right font-mono font-bold text-slate-900 dark:text-white">{viewModel.totalFineAmount.toFixed(2)}</td>
                  </tr>
                  <tr className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-bold text-sm">
                    <td className="py-3 px-4">Total Amount After Discount (Payable Reference)</td>
                    <td className="py-3 px-4 text-right font-mono">{viewModel.totalAmountAfterDiscount.toFixed(2)} AED</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Section E & F: Black Points & Payment Status */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Section E: Black Points */}
            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wide">
                <ShieldAlert className="w-4 h-4" /> Section E – Black Points
              </div>
              <div className="flex justify-between items-center text-xs pt-1">
                <span className="text-slate-600 dark:text-slate-400">Black Points Assigned:</span>
                <span className="font-bold text-amber-800 dark:text-amber-300 font-mono text-sm">{viewModel.blackPoints} Pts</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-600 dark:text-slate-400">Expiry Date:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{viewModel.blackPointsExpiryDate}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-600 dark:text-slate-400">Transfer Eligibility:</span>
                <span className="font-semibold text-blue-600 dark:text-blue-400">{viewModel.transferEligibility}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-600 dark:text-slate-400">Transfer Status:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{viewModel.transferStatus}</span>
              </div>
            </div>

            {/* Section F: Payment Information */}
            <div className="p-4 rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-900/50 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-teal-700 dark:text-teal-400 uppercase tracking-wide">
                <CreditCard className="w-4 h-4" /> Section F – Payment Information
              </div>
              <div className="flex justify-between items-center text-xs pt-1">
                <span className="text-slate-600 dark:text-slate-400">Authority Status:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{viewModel.authorityStatus}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-600 dark:text-slate-400">FLEDX Payment Status:</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  isPaid ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300' :
                  isVerificationPending ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300' :
                  'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300'
                }`}>
                  {viewModel.fledxPaymentStatus}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-600 dark:text-slate-400">Payment Verification:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{viewModel.paymentVerificationStatus}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-600 dark:text-slate-400">Paid Amount / Date:</span>
                <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                  {viewModel.paymentAmount > 0 ? `${viewModel.paymentAmount.toFixed(2)} AED (${viewModel.paymentDate})` : '—'}
                </span>
              </div>
            </div>
          </div>

          {/* Rider Self-Payment & Dispute Actions when in Rider Mode */}
          {isRiderMode && (
            <div className="flex flex-wrap gap-3 pt-4 border-t border-slate-200 dark:border-slate-800 justify-end">
              {!isPaid && !isVerificationPending && onOpenPaymentModal && (
                <button
                  onClick={onOpenPaymentModal}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md transition"
                >
                  <CheckCircle className="w-4 h-4" /> I PAID THIS FINE (Upload Receipt)
                </button>
              )}
              {isVerificationPending && (
                <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 text-xs font-semibold">
                  <AlertTriangle className="w-4 h-4" /> Payment verification is currently pending review by Admin.
                </div>
              )}
              {onOpenDisputeModal && (
                <button
                  onClick={onOpenDisputeModal}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition"
                >
                  Submit Dispute
                </button>
              )}
            </div>
          )}

          {/* Footer note */}
          <div className="text-[11px] text-slate-500 dark:text-slate-400 text-center pt-4 border-t border-slate-200 dark:border-slate-800">
            {viewModel.invoiceFooterText}
          </div>
        </div>
      </div>
    </div>
  );
};
