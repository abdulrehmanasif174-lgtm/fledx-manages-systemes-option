import { parseAbuDhabiFineFile, buildReportingPeriod, normalizeFineDate } from '../utils/fineImportParser.ts';
import {
  detectDuplicateFine,
  getRiderActiveAssignedBikes,
  isRiderAuthorizedForFine,
  matchFineToBikeAndRider,
} from '../utils/fineMatching.ts';
import {
  buildFineInvoiceViewModel,
  DEFAULT_FINE_SETTINGS,
  type FineSettingsConfig,
  type TransferEligibility,
  type TransferStatus,
} from '../utils/fineInvoiceData.ts';
import type { EngineContext } from './riderAccountService.ts';
import {
  appendDisputeHistory,
  FINE_DISPUTE_STATUSES,
  mapDisputeStatusToFineStatus,
  normalizeDisputeStatus,
  parseDisputeHistory,
  type FineDisputeStatus,
} from '../utils/fledxV2Helpers.ts';
import { recordSyncDeletion, validateDeletionAllowed } from './syncEngine.ts';

export interface FineEngineContext extends EngineContext {
  savePrivateFileWithDriveSync: (
    db: Record<string, any>,
    folderPath: string,
    subFolder: string,
    fileName: string,
    mimeType: string,
    base64Data: string,
    ownerType: string,
    ownerId: string,
    regMeta?: Record<string, any>
  ) => Promise<{
    fileId: string;
    fileName: string;
    mimeType: string;
    fileUrl: string;
    uploadDate: string;
    driveFileId: string;
    driveSyncStatus: string;
    uploadError: string;
  }>;
  storageFolders: {
    FINE_PAYMENTS: string;
    OTHER_DOCUMENTS: string;
  };
}

export function getFineSettingsFromDb(db: Record<string, any>): FineSettingsConfig {
  const row = (db.Settings || []).find((s: Record<string, any>) => String(s.Key) === 'FINE_SETTINGS_JSON');
  if (!row || !row.Value) return { ...DEFAULT_FINE_SETTINGS };
  try {
    return { ...DEFAULT_FINE_SETTINGS, ...JSON.parse(String(row.Value)) };
  } catch {
    return { ...DEFAULT_FINE_SETTINGS };
  }
}

function appendFineAudit(
  db: Record<string, any>,
  entry: {
    fineId: string;
    fineNumber?: string;
    action: string;
    performedBy: string;
    details: string;
    previousValue?: string;
    newValue?: string;
    ts: string;
  }
) {
  if (!Array.isArray(db.Fine_Audit_Log)) db.Fine_Audit_Log = [];
  db.Fine_Audit_Log.unshift({
    Audit_ID: `FAUD-${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
    Fine_ID: entry.fineId,
    Fine_Number: entry.fineNumber || '',
    Action: entry.action,
    Performed_By: entry.performedBy,
    Details: entry.details,
    Previous_Value: entry.previousValue || '',
    New_Value: entry.newValue || '',
    Created_At: entry.ts,
  });
}

function upsertBlackPointsRecord(db: Record<string, any>, fine: Record<string, any>, ts: string, updatedBy: string) {
  if (!Array.isArray(db.Fine_BlackPoints)) db.Fine_BlackPoints = [];
  const existing = db.Fine_BlackPoints.find((bp: Record<string, any>) => String(bp.Fine_ID) === String(fine.Fine_ID));
  const payload = {
    BP_ID: existing?.BP_ID || `FBP-${String(fine.Fine_ID).replace(/^FIN-/, '')}`,
    Fine_ID: fine.Fine_ID,
    Fine_Number: fine.Fine_Number || '',
    Invoice_Number: fine.Invoice_Number || '',
    Rider_ID: fine.Rider_ID || '',
    Rider_Name: fine.Rider_Name || '',
    Bike_ID: fine.Bike_ID || '',
    Bike_Number: fine.Bike_Number || fine.Plate_Number || '',
    Company_Name: fine.Company_Name || '',
    Project_Name: fine.Project_Name || '',
    Reporting_Period: fine.Reporting_Period || '',
    Original_Fine_Date: fine.Original_Fine_Date || '',
    Black_Points: Number(fine.Black_Points || 0),
    Black_Points_Expiry_Date: fine.Black_Points_Expiry_Date || '',
    Transfer_Eligibility: fine.Transfer_Eligibility || 'Under Review',
    Transfer_Status: fine.Transfer_Status || 'Pending',
    Transfer_Date: fine.Transfer_Date || '',
    Transfer_Reference: fine.Transfer_Reference || '',
    Transfer_Remarks: fine.Transfer_Remarks || '',
    Updated_By: updatedBy,
    Updated_At: ts,
  };
  if (existing) {
    Object.assign(existing, payload);
  } else {
    db.Fine_BlackPoints.unshift(payload);
  }
}

function ensureInvoiceForFine(db: Record<string, any>, fine: Record<string, any>, ts: string) {
  if (!Array.isArray(db.Fine_Invoices)) db.Fine_Invoices = [];
  const settings = getFineSettingsFromDb(db);
  const existing = db.Fine_Invoices.find((inv: Record<string, any>) => String(inv.Fine_ID) === String(fine.Fine_ID));
  const invNo =
    String(fine.Invoice_Number || existing?.Invoice_Number || '') ||
    `INV-FIN-${String(fine.Reporting_Year || new Date().getFullYear())}-${String(db.Fine_Invoices.length + 1001)}`;

  fine.Invoice_Number = invNo;
  const invData = {
    Invoice_ID: existing?.Invoice_ID || `FINV-${String(fine.Fine_ID).replace(/^FIN-/, '')}`,
    Invoice_Number: invNo,
    Fine_ID: fine.Fine_ID,
    Fine_Number: fine.Fine_Number || '',
    Import_ID: fine.Import_ID || '',
    Reporting_Month: fine.Reporting_Month || '',
    Reporting_Year: fine.Reporting_Year || '',
    Reporting_Period: fine.Reporting_Period || '',
    Original_Fine_Date: fine.Original_Fine_Date || '',
    Company_Name: fine.Company_Name || settings.companyName,
    Rider_ID: fine.Rider_ID || '',
    Rider_Name: fine.Rider_Name || '',
    Rider_Mobile: fine.Rider_Mobile || '',
    Bike_ID: fine.Bike_ID || '',
    Bike_Number: fine.Bike_Number || fine.Plate_Number || '',
    Bike_Brand: fine.Bike_Brand || '',
    Project_Name: fine.Project_Name || '',
    Original_Amount_AED: Number(fine.Amount || 0),
    Discount_Rate: fine.Discount_Rate || '',
    Late_Charges_AED: Number(fine.Late_Charges || 0),
    Total_Amount_AED: Number(fine.Total_Amount || 0),
    Total_After_Discount_AED: Number(fine.Total_Amount_After_Discount ?? fine.Total_Amount ?? 0),
    Black_Points: Number(fine.Black_Points || 0),
    Black_Points_Expiry_Date: fine.Black_Points_Expiry_Date || '',
    Transfer_Eligibility: fine.Transfer_Eligibility || 'Under Review',
    Transfer_Status: fine.Transfer_Status || 'Pending',
    Authority_Status: fine.Status || '',
    FLEDX_Payment_Status: fine.FLEDX_Payment_Status || 'Unpaid',
    PDF_URL: `/api/fines/${encodeURIComponent(String(fine.Fine_ID))}/invoice.pdf`,
    Created_At: existing?.Created_At || ts,
    Updated_At: ts,
  };
  if (existing) {
    Object.assign(existing, invData);
  } else {
    db.Fine_Invoices.unshift(invData);
  }
  return invData;
}

function decodeBase64Upload(base64Data: string): Uint8Array {
  const clean = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;
  return new Uint8Array(Buffer.from(clean, 'base64'));
}

function filterFinesList(rows: Array<Record<string, any>>, filters: Record<string, any>) {
  const clean = (v: unknown) => String(v ?? '').trim().toLowerCase();
  const fSearch = clean(filters.search);
  const fMonth = clean(filters.reportingMonth);
  const fYear = clean(filters.reportingYear);
  const fPeriod = clean(filters.reportingPeriod);
  const fDateFrom = String(filters.fineDateFrom || '').trim();
  const fDateTo = String(filters.fineDateTo || '').trim();
  const fCompany = clean(filters.company);
  const fProject = clean(filters.project);
  const fRiderId = clean(filters.riderId);
  const fRiderName = clean(filters.riderName);
  const fBike = clean(filters.bikeNumber);
  const fBrand = clean(filters.bikeBrand);
  const fSource = clean(filters.source);
  const fAuthStatus = clean(filters.authorityStatus);
  const fPayStatus = clean(filters.fledxPaymentStatus);
  const fVerifyStatus = clean(filters.verificationStatus);
  const fHasBp = String(filters.hasBlackPoints || 'ALL').trim().toUpperCase();
  const fEligibility = clean(filters.transferEligibility);
  const fTransferStatus = clean(filters.transferStatus);
  const fMatchStatus = clean(filters.matchStatus);
  const minAmt = filters.minAmount !== undefined && filters.minAmount !== '' ? Number(filters.minAmount) : null;
  const maxAmt = filters.maxAmount !== undefined && filters.maxAmount !== '' ? Number(filters.maxAmount) : null;

  return rows.filter((r) => {
    if (String(r.Is_Deleted || '').toUpperCase() === 'TRUE') return false;
    if (fMonth && fMonth !== 'all' && clean(r.Reporting_Month) !== fMonth) return false;
    if (fYear && fYear !== 'all' && String(r.Reporting_Year || '') !== fYear) return false;
    if (fPeriod && fPeriod !== 'all' && clean(r.Reporting_Period) !== fPeriod) return false;

    const origDate = String(r.Original_Fine_Date || '');
    if (fDateFrom && (!origDate || origDate < fDateFrom)) return false;
    if (fDateTo && (!origDate || origDate > fDateTo)) return false;

    if (fCompany && fCompany !== 'all' && clean(r.Company_Name) !== fCompany) return false;
    if (fProject && fProject !== 'all' && clean(r.Project_Name) !== fProject) return false;
    if (fRiderId && !clean(r.Rider_ID).includes(fRiderId)) return false;
    if (fRiderName && !clean(r.Rider_Name).includes(fRiderName)) return false;
    if (fBike && !clean(r.Bike_Number).includes(fBike) && !clean(r.Plate_Number).includes(fBike)) return false;
    if (fBrand && fBrand !== 'all' && clean(r.Bike_Brand) !== fBrand) return false;
    if (fSource && fSource !== 'all' && clean(r.Source) !== fSource) return false;
    if (fAuthStatus && fAuthStatus !== 'all' && clean(r.Status) !== fAuthStatus) return false;
    if (fPayStatus && fPayStatus !== 'all' && clean(r.FLEDX_Payment_Status) !== fPayStatus) return false;
    if (fVerifyStatus && fVerifyStatus !== 'all' && clean(r.Payment_Verification_Status) !== fVerifyStatus) return false;

    const bp = Number(r.Black_Points || 0);
    if (fHasBp === 'WITH_POINTS' && bp <= 0) return false;
    if (fHasBp === 'ZERO' && bp > 0) return false;

    if (fEligibility && fEligibility !== 'all' && clean(r.Transfer_Eligibility) !== fEligibility) return false;
    if (fTransferStatus && fTransferStatus !== 'all' && clean(r.Transfer_Status) !== fTransferStatus) return false;
    if (fMatchStatus && fMatchStatus !== 'all') {
      const ms = clean(r.Match_Status);
      const isMatched = ms === 'matched' || ms === 'manually_matched' || Boolean(String(r.Rider_ID || '').trim());
      if (fMatchStatus === 'matched' && !isMatched) return false;
      if (fMatchStatus === 'unmatched' && isMatched) return false;
      if (fMatchStatus !== 'matched' && fMatchStatus !== 'unmatched' && ms !== fMatchStatus) return false;
    }

    const effAmt = Number(r.Total_Amount_After_Discount ?? r.Total_Amount ?? 0);
    if (minAmt !== null && Number.isFinite(minAmt) && effAmt < minAmt) return false;
    if (maxAmt !== null && Number.isFinite(maxAmt) && effAmt > maxAmt) return false;

    if (fSearch) {
      const hay = [
        r.Fine_ID,
        r.Fine_Number,
        r.Invoice_Number,
        r.Plate_Number,
        r.Bike_Number,
        r.Rider_ID,
        r.Rider_Name,
        r.Company_Name,
        r.Project_Name,
        r.Fine_Description,
        r.Fine_Location,
        r.Source,
      ]
        .map((x) => String(x || '').toLowerCase())
        .join(' ');
      if (!hay.includes(fSearch)) return false;
    }
    return true;
  });
}

export async function handleFineAction(
  ctx: FineEngineContext,
  action: string,
  payload: Record<string, any>
): Promise<any | null> {
  switch (action) {
    case 'adminPreviewFineImport': {
      const db = ctx.loadDb();
      ctx.requireAdmin(db, payload.token, ['SUPER_ADMIN', 'ADMIN']);
      const fileName = String(payload.FileName || 'fines.xlsx').trim();
      const base64Data = String(payload.Base64Data || '').trim();
      if (!base64Data) return ctx.err('Please upload a valid Abu Dhabi Excel (.xlsx) or .csv file.');

      const period = buildReportingPeriod(String(payload.ReportingMonth || ''), payload.ReportingYear);
      const parsed = await parseAbuDhabiFineFile({
        fileBuffer: decodeBase64Upload(base64Data),
        fileName,
      });

      const existingFines = (db.Fine_Records || []) as Array<Record<string, any>>;
      const seenInFile = new Set<string>();
      const previewRows = parsed.rows.map((row) => {
        const fileKey = `${row.fineNumber.toUpperCase()}||${row.source.toUpperCase()}`;
        const inFileDuplicate = row.fineNumber ? seenInFile.has(fileKey) : false;
        if (row.fineNumber) seenInFile.add(fileKey);

        const dup = inFileDuplicate
          ? {
              isDuplicate: true,
              existingFineId: 'IN_SAME_FILE',
              existingFineNumber: row.fineNumber,
              existingSource: row.source,
              previousImportId: 'CURRENT_FILE',
              existingInvoiceNumber: '',
            }
          : detectDuplicateFine(existingFines, row.fineNumber, row.source);

        const match = matchFineToBikeAndRider(db, row);
        let classification: 'MATCHED' | 'UNMATCHED' | 'DUPLICATE' | 'INVALID' = 'MATCHED';
        if (!row.isValid) classification = 'INVALID';
        else if (dup.isDuplicate) classification = 'DUPLICATE';
        else if (!match.matched) classification = 'UNMATCHED';

        return {
          ...row,
          classification,
          duplicate: dup,
          match,
        };
      });

      const summary = {
        worksheetName: parsed.worksheetName,
        reportingMonth: period.reportingMonth,
        reportingYear: period.reportingYear,
        reportingPeriod: period.reportingPeriod,
        detectedColumns: parsed.detectedColumns,
        missingColumns: parsed.missingColumns,
        totalRows: previewRows.length,
        matchedCount: previewRows.filter((r) => r.classification === 'MATCHED').length,
        unmatchedCount: previewRows.filter((r) => r.classification === 'UNMATCHED').length,
        duplicateCount: previewRows.filter((r) => r.classification === 'DUPLICATE').length,
        invalidCount: previewRows.filter((r) => r.classification === 'INVALID').length,
        totalOriginalAmount: previewRows.reduce((s, r) => s + r.amount, 0),
        totalAfterDiscount: previewRows.reduce((s, r) => s + r.totalAmountAfterDiscount, 0),
        totalBlackPoints: previewRows.reduce((s, r) => s + r.blackPoints, 0),
      };

      return ctx.ok('Fine import preview generated.', { summary, rows: previewRows });
    }

    case 'adminCommitFineImport': {
      return await ctx.withLock(async () => {
        const db = ctx.loadDb();
        const { admin } = ctx.requireAdmin(db, payload.token, ['SUPER_ADMIN', 'ADMIN']);
        const fileName = String(payload.FileName || 'fines.xlsx').trim();
        const base64Data = String(payload.Base64Data || '').trim();
        const duplicateMode = String(payload.DuplicateMode || 'SKIP').toUpperCase(); // 'SKIP' | 'UPDATE_EXISTING'
        if (!base64Data) return ctx.err('Upload file content is missing.');

        const period = buildReportingPeriod(String(payload.ReportingMonth || ''), payload.ReportingYear);
        const parsed = await parseAbuDhabiFineFile({
          fileBuffer: decodeBase64Upload(base64Data),
          fileName,
        });

        if (parsed.rows.length === 0) {
          return ctx.err(
            `No data rows found in "${fileName}". Detected columns: ${parsed.detectedColumns.slice(0, 8).join(', ') || 'None'}.`
          );
        }

        if (parsed.validRows === 0) {
          const firstErr = parsed.rows[0]?.validationErrors?.join(', ') || 'Missing required columns';
          return ctx.err(
            `0 valid fine rows could be parsed (${firstErr}). Ensure the file contains Fine Number, Plate Number, and Date columns. Detected: ${parsed.detectedColumns.slice(0, 8).join(', ')}.`
          );
        }

        if (!Array.isArray(db.Fine_Records)) db.Fine_Records = [];
        if (!Array.isArray(db.Fine_Import_History)) db.Fine_Import_History = [];
        if (!Array.isArray(db.Fine_Unmatched)) db.Fine_Unmatched = [];
        if (!Array.isArray(db.Fine_Invoices)) db.Fine_Invoices = [];

        const ts = ctx.nowDubai();
        const adminActor = String(admin.AdminEmail || admin.AdminID);
        const importId = ctx.generateId('FIMP');
        const settings = getFineSettingsFromDb(db);

        let insertedCount = 0;
        let updatedCount = 0;
        let unmatchedCount = 0;
        let duplicateSkippedCount = 0;
        let invalidCount = 0;
        const createdFines: Array<Record<string, any>> = [];
        const duplicateDetails: Array<Record<string, any>> = [];
        const notifiedRiderIds = new Set<string>();
        const seenInFile = new Set<string>();

        for (const row of parsed.rows) {
          if (!row.isValid) {
            invalidCount++;
            continue;
          }

          const fileKey = `${row.fineNumber.toUpperCase()}||${row.source.toUpperCase()}`;
          if (seenInFile.has(fileKey)) {
            duplicateSkippedCount++;
            continue;
          }
          seenInFile.add(fileKey);

          const dup = detectDuplicateFine(db.Fine_Records, row.fineNumber, row.source);
          if (dup.isDuplicate) {
            duplicateDetails.push({
              Fine_Number: row.fineNumber,
              Source: row.source,
              Previous_Import_ID: dup.previousImportId,
              Existing_Fine_ID: dup.existingFineId,
              Existing_Invoice_Number: dup.existingInvoiceNumber,
            });
            if ((duplicateMode === 'UPDATE_EXISTING' || duplicateMode === 'REPLACE_EXISTING') && dup.existingFineId) {
              const target = db.Fine_Records.find((f: Record<string, any>) => f.Fine_ID === dup.existingFineId);
              if (target) {
                target.Is_Deleted = 'FALSE';
                target.Status = row.authorityStatus || target.Status;
                target.Authority_Status = row.authorityStatus || target.Authority_Status;
                target.Discount_Rate = row.discountRate || target.Discount_Rate;
                target.Discount_Expiry_Date = row.discountExpiryDate || target.Discount_Expiry_Date;
                target.Amount = row.amount;
                target.Late_Charges = row.lateCharges;
                target.Total_Amount = row.totalAmount;
                target.Total_Amount_After_Discount = row.totalAmountAfterDiscount;
                target.Black_Points = row.blackPoints;
                target.Black_Points_Expiry_Date = row.blackPointsExpiryDate || target.Black_Points_Expiry_Date;
                target.Plate_Number = row.plateNumber || target.Plate_Number;
                target.Fine_Location = row.fineLocation || target.Fine_Location;
                target.Fine_Description = row.fineDescription || target.Fine_Description;
                target.Reporting_Month = period.reportingMonth;
                target.Reporting_Year = period.reportingYear;
                target.Reporting_Period = period.reportingPeriod;
                if (duplicateMode === 'REPLACE_EXISTING') {
                  const rematch = matchFineToBikeAndRider(db, row);
                  target.Match_Status = rematch.matched ? 'MATCHED' : rematch.matchStatus;
                  target.Unmatched_Reason = rematch.unmatchedReason;
                  target.Bike_ID = rematch.bikeId;
                  target.Bike_Number = rematch.bikeNumber;
                  target.Bike_Brand = rematch.bikeBrand;
                  target.Rider_ID = rematch.riderId;
                  target.Rider_Name = rematch.riderName;
                  target.Rider_Mobile = rematch.riderMobile;
                  target.Company_Name = rematch.companyName || settings.companyName;
                  target.Project_Name = rematch.projectName;
                  if (rematch.matched) {
                    const openUnm = (db.Fine_Unmatched || []).find(
                      (u: Record<string, any>) => u.Fine_ID === target.Fine_ID && u.Resolution_Status === 'OPEN'
                    );
                    if (openUnm) {
                      openUnm.Resolution_Status = 'RESOLVED';
                      openUnm.Resolved_Rider_ID = rematch.riderId;
                      openUnm.Resolved_Bike_ID = rematch.bikeId;
                      openUnm.Resolved_By = adminActor;
                      openUnm.Resolved_At = ts;
                    }
                  }
                }
                target.Updated_At = ts;
                target.Last_Import_ID = importId;
                ensureInvoiceForFine(db, target, ts);
                upsertBlackPointsRecord(db, target, ts, adminActor);
                appendFineAudit(db, {
                  fineId: String(target.Fine_ID),
                  fineNumber: String(target.Fine_Number),
                  action: duplicateMode === 'REPLACE_EXISTING' ? 'FINE_REPLACED_FROM_SHEET' : 'DUPLICATE_CONTROLLED_UPDATE',
                  performedBy: adminActor,
                  details: `${duplicateMode === 'REPLACE_EXISTING' ? 'Replaced fine fields and re-matched rider/bike' : 'Updated authority status/amounts'} during import ${importId} while preserving payment history.`,
                  ts,
                });
                updatedCount++;
              }
            } else {
              duplicateSkippedCount++;
            }
            continue;
          }

          const match = matchFineToBikeAndRider(db, row);
          const fineId = ctx.generateId('FIN');
          const invNo = `INV-FIN-${period.reportingYear}-${String(db.Fine_Invoices.length + 1001)}`;

          const fineRecord: Record<string, any> = {
            Fine_ID: fineId,
            Import_ID: importId,
            Invoice_Number: invNo,
            Reporting_Month: period.reportingMonth,
            Reporting_Year: period.reportingYear,
            Reporting_Period: period.reportingPeriod,
            Original_Fine_Date: row.originalFineDate,
            // Exact 22 Abu Dhabi Fields
            Fine_Number: row.fineNumber,
            Status: row.authorityStatus,
            Authority_Status: row.authorityStatus,
            Black_Points: row.blackPoints,
            Black_Points_Expiry_Date: row.blackPointsExpiryDate,
            Source: row.source,
            Plate_Number: row.plateNumber,
            Original_Plate_Number: row.plateNumber,
            Plate_Source: row.plateSource,
            Plate_Color: row.plateColor,
            Plate_Kind: row.plateKind,
            Ticket_Type: row.ticketType,
            Ticket_Time: row.ticketTime,
            Discount_Rate: row.discountRate,
            Discount_Expiry_Date: row.discountExpiryDate,
            Amount: row.amount,
            Late_Charges: row.lateCharges,
            Total_Amount: row.totalAmount,
            Total_Amount_After_Discount: row.totalAmountAfterDiscount,
            Fine_Location: row.fineLocation,
            Fine_Description: row.fineDescription,
            Driver_Traffic_File_Number: row.driverTrafficFileNumber,
            Vehicle_Owner_Traffic_File_Number: row.vehicleOwnerTrafficFileNumber,
            // Matching & Assignment Fields
            Match_Status: match.matched ? 'MATCHED' : match.matchStatus,
            Unmatched_Reason: match.unmatchedReason,
            Bike_ID: match.bikeId,
            Bike_Number: match.bikeNumber,
            Bike_Brand: match.bikeBrand,
            Rider_ID: match.riderId,
            Rider_Name: match.riderName,
            Rider_Mobile: match.riderMobile,
            Company_Name: match.companyName || settings.companyName,
            Project_Name: match.projectName,
            Assignment_Start_Date: match.assignmentStartDate,
            Assignment_End_Date: match.assignmentEndDate,
            // Operational Payment & Black Points Workflow Fields
            FLEDX_Payment_Status: 'Unpaid',
            Payment_Verification_Status: 'Not Submitted',
            Paid_Amount: 0,
            Payment_Date: '',
            Payment_Reference: '',
            Payment_Rejection_Reason: '',
            Transfer_Eligibility: row.blackPoints > 0 ? 'Under Review' : 'Not Transferable',
            Transfer_Status: row.blackPoints > 0 ? 'Pending' : 'Not Transferred',
            Transfer_Date: '',
            Transfer_Reference: '',
            Transfer_Remarks: '',
            Dispute_Status: 'NONE',
            Dispute_Reason: '',
            Admin_Remarks: '',
            Is_Deleted: 'FALSE',
            Created_By: adminActor,
            Created_At: ts,
            Updated_At: ts,
          };

          db.Fine_Records.unshift(fineRecord);
          ensureInvoiceForFine(db, fineRecord, ts);
          upsertBlackPointsRecord(db, fineRecord, ts, adminActor);
          appendFineAudit(db, {
            fineId,
            fineNumber: row.fineNumber,
            action: 'FINE_IMPORTED',
            performedBy: adminActor,
            details: `Imported in ${importId} (${period.reportingPeriod}) · Match: ${fineRecord.Match_Status}`,
            ts,
          });
          createdFines.push(fineRecord);

          if (!match.matched) {
            unmatchedCount++;
            db.Fine_Unmatched.unshift({
              Unmatched_ID: ctx.generateId('FUNM'),
              Fine_ID: fineId,
              Import_ID: importId,
              Fine_Number: row.fineNumber,
              Source: row.source,
              Plate_Number: row.plateNumber,
              Original_Fine_Date: row.originalFineDate,
              Reporting_Period: period.reportingPeriod,
              Amount_After_Discount_AED: row.totalAmountAfterDiscount,
              Black_Points: row.blackPoints,
              Match_Status: match.matchStatus,
              Reason: match.unmatchedReason,
              Resolution_Status: 'OPEN',
              Resolved_Rider_ID: '',
              Resolved_Bike_ID: '',
              Resolved_By: '',
              Resolved_At: '',
              Created_At: ts,
            });
          } else {
            insertedCount++;
            if (match.riderId && !notifiedRiderIds.has(match.riderId)) {
              notifiedRiderIds.add(match.riderId);
            }
          }
        }

        // When REPLACE_EXISTING is chosen, archive unpaid fines from this same reporting period that are not in the new sheet
        let replacedArchivedCount = 0;
        if (duplicateMode === 'REPLACE_EXISTING' && seenInFile.size > 0) {
          for (const existingFine of db.Fine_Records as Array<Record<string, any>>) {
            if (String(existingFine.Is_Deleted || '').toUpperCase() === 'TRUE') continue;
            if (String(existingFine.Reporting_Period || '') !== period.reportingPeriod) continue;
            const key = `${String(existingFine.Fine_Number || '').toUpperCase()}||${String(existingFine.Source || '').toUpperCase()}`;
            if (seenInFile.has(key)) continue;
            if (String(existingFine.FLEDX_Payment_Status || '').toLowerCase() === 'paid') continue;
            existingFine.Is_Deleted = 'TRUE';
            existingFine.Updated_At = ts;
            existingFine.Admin_Remarks = 'Archived automatically during REPLACE_EXISTING sheet upload';
            replacedArchivedCount++;
            const unm = (db.Fine_Unmatched || []).find((u: Record<string, any>) => u.Fine_ID === existingFine.Fine_ID && u.Resolution_Status === 'OPEN');
            if (unm) unm.Resolution_Status = 'REPLACED';
          }
        }

        // Notify each affected Rider concisely
        for (const rid of notifiedRiderIds) {
          const riderFines = createdFines.filter((f) => f.Rider_ID === rid);
          const sumAmt = riderFines.reduce((s, f) => s + Number(f.Total_Amount_After_Discount || 0), 0);
          ctx.addNotification(
            db,
            rid,
            `New Traffic Fine${riderFines.length > 1 ? 's' : ''} Posted (${period.reportingPeriod})`,
            `${riderFines.length} traffic fine(s) totaling ${sumAmt.toFixed(2)} AED were posted under ${period.reportingPeriod}. Open MY FINES to inspect your PDF invoice or submit payment proof.`,
            'TRAFFIC_FINE'
          );
        }

        const importEntry = {
          Import_ID: importId,
          File_Name: fileName,
          Worksheet_Name: parsed.worksheetName,
          Reporting_Month: period.reportingMonth,
          Reporting_Year: period.reportingYear,
          Reporting_Period: period.reportingPeriod,
          Total_Rows: parsed.rows.length,
          Matched_Count: insertedCount,
          Unmatched_Count: unmatchedCount,
          Duplicate_Skipped_Count: duplicateSkippedCount,
          Duplicate_Updated_Count: updatedCount,
          Replaced_Archived_Count: replacedArchivedCount,
          Invalid_Count: invalidCount,
          Uploaded_By: adminActor,
          Created_At: ts,
        };
        db.Fine_Import_History.unshift(importEntry);
        ctx.logActivity(
          db,
          'ADMIN',
          adminActor,
          'FINE_BULK_IMPORT',
          `${importId} (${period.reportingPeriod}): ${insertedCount} matched, ${unmatchedCount} unmatched, ${duplicateSkippedCount} skipped, ${updatedCount} updated${replacedArchivedCount > 0 ? `, ${replacedArchivedCount} replaced/archived` : ''}.`
        );
        ctx.saveDb(db);
        if (!payload._skipBackgroundSyncTrigger) {
          ctx.triggerSync();
        }

        const totalPersistedFines = db.Fine_Records.filter(
          (f: Record<string, any>) => String(f?.Is_Deleted || '').toUpperCase() !== 'TRUE'
        ).length;

        return ctx.ok(
          `Saved ${insertedCount} matched and ${unmatchedCount} unmatched fines (${updatedCount} updated, ${duplicateSkippedCount} duplicate skipped${replacedArchivedCount > 0 ? `, ${replacedArchivedCount} replaced/archived` : ''}) for ${period.reportingPeriod}.`,
          {
            importEntry,
            matchedCount: insertedCount,
            unmatchedCount,
            duplicateSkippedCount,
            updatedCount,
            replacedArchivedCount,
            invalidCount,
            duplicateDetails,
            totalPersistedFines,
          }
        );
      });
    }

    case 'adminGetFineDashboard': {
      const db = ctx.loadDb();
      ctx.requireAdmin(db, payload.token);
      const allFines = filterFinesList(db.Fine_Records || [], payload.filters || {});

      const totalFines = allFines.length;
      const matchedCount = allFines.filter((f) => {
        const ms = String(f.Match_Status || '').toUpperCase();
        return ms === 'MATCHED' || ms === 'MANUALLY_MATCHED' || Boolean(String(f.Rider_ID || '').trim());
      }).length;
      const unmatchedCount = totalFines - matchedCount;
      const totalOriginalAmount = allFines.reduce((s, f) => s + Number(f.Total_Amount || f.Amount || 0), 0);
      const totalDiscountedAmount = allFines.reduce((s, f) => s + Number(f.Total_Amount_After_Discount ?? f.Total_Amount ?? 0), 0);
      const paidFines = allFines.filter((f) => String(f.FLEDX_Payment_Status || '').toLowerCase() === 'paid');
      const paidAmount = paidFines.reduce((s, f) => s + Number(f.Paid_Amount || f.Total_Amount_After_Discount || 0), 0);
      const pendingAmount = Math.max(0, Math.round((totalDiscountedAmount - paidAmount) * 100) / 100);
      const totalBlackPoints = allFines.reduce((s, f) => s + Number(f.Black_Points || 0), 0);
      const verificationPendingCount = (db.Fine_Payments || []).filter(
        (p: Record<string, any>) => String(p.Verification_Status || '').toLowerCase() === 'verification pending'
      ).length;

      // Aggregate charts
      const byMonth = new Map<string, { period: string; amount: number; count: number; blackPoints: number }>();
      const byCompany = new Map<string, { company: string; amount: number; count: number }>();
      const byProject = new Map<string, { project: string; count: number; amount: number }>();
      const byRider = new Map<string, { rider: string; count: number; amount: number; blackPoints: number }>();
      const byPayStatus = new Map<string, number>();
      const bpBuckets = { '0 Pts': 0, '1–4 Pts': 0, '5–8 Pts': 0, '9+ Pts': 0 };

      for (const f of allFines) {
        const amt = Number(f.Total_Amount_After_Discount ?? f.Total_Amount ?? 0);
        const bp = Number(f.Black_Points || 0);
        const period = String(f.Reporting_Period || 'Unassigned');
        const company = String(f.Company_Name || 'Unassigned');
        const project = String(f.Project_Name || 'Unassigned');
        const riderLabel = f.Rider_ID ? `${f.Rider_Name || f.Rider_ID} (${f.Rider_ID})` : 'Unmatched';
        const payStatus = String(f.FLEDX_Payment_Status || 'Unpaid');

        const mObj = byMonth.get(period) || { period, amount: 0, count: 0, blackPoints: 0 };
        mObj.amount = Math.round((mObj.amount + amt) * 100) / 100;
        mObj.count += 1;
        mObj.blackPoints += bp;
        byMonth.set(period, mObj);

        const cObj = byCompany.get(company) || { company, amount: 0, count: 0 };
        cObj.amount = Math.round((cObj.amount + amt) * 100) / 100;
        cObj.count += 1;
        byCompany.set(company, cObj);

        const pObj = byProject.get(project) || { project, count: 0, amount: 0 };
        pObj.count += 1;
        pObj.amount = Math.round((pObj.amount + amt) * 100) / 100;
        byProject.set(project, pObj);

        const rObj = byRider.get(riderLabel) || { rider: riderLabel, count: 0, amount: 0, blackPoints: 0 };
        rObj.count += 1;
        rObj.amount = Math.round((rObj.amount + amt) * 100) / 100;
        rObj.blackPoints += bp;
        byRider.set(riderLabel, rObj);

        byPayStatus.set(payStatus, (byPayStatus.get(payStatus) || 0) + 1);

        if (bp <= 0) bpBuckets['0 Pts']++;
        else if (bp <= 4) bpBuckets['1–4 Pts']++;
        else if (bp <= 8) bpBuckets['5–8 Pts']++;
        else bpBuckets['9+ Pts']++;
      }

      return ctx.ok('Fine dashboard analytics loaded.', {
        kpis: {
          totalFines,
          matchedCount,
          unmatchedCount,
          totalOriginalAmount: Math.round(totalOriginalAmount * 100) / 100,
          totalDiscountedAmount: Math.round(totalDiscountedAmount * 100) / 100,
          paidAmount: Math.round(paidAmount * 100) / 100,
          pendingAmount,
          totalBlackPoints,
          verificationPendingCount,
          invoicesCount: (db.Fine_Invoices || []).length,
        },
        charts: {
          monthlyChart: Array.from(byMonth.values()),
          companyChart: Array.from(byCompany.values()).sort((a, b) => b.amount - a.amount).slice(0, 10),
          projectChart: Array.from(byProject.values()).sort((a, b) => b.count - a.count).slice(0, 10),
          riderChart: Array.from(byRider.values()).sort((a, b) => b.count - a.count).slice(0, 10),
          paymentStatusChart: Array.from(byPayStatus.entries()).map(([name, value]) => ({ name, value })),
          blackPointsChart: Object.entries(bpBuckets).map(([name, value]) => ({ name, value })),
        },
      });
    }

    case 'adminGetFines': {
      const db = ctx.loadDb();
      ctx.requireAdmin(db, payload.token);
      const allNonDeleted = (db.Fine_Records || []).filter(
        (f: Record<string, any>) => String(f.Is_Deleted || '').toUpperCase() !== 'TRUE'
      );
      const filtered = filterFinesList(allNonDeleted, payload.filters || {});
      const facets = {
        companies: Array.from(new Set(allNonDeleted.map((f: any) => String(f.Company_Name || '')).filter(Boolean))).sort(),
        projects: Array.from(new Set(allNonDeleted.map((f: any) => String(f.Project_Name || '')).filter(Boolean))).sort(),
        sources: Array.from(new Set(allNonDeleted.map((f: any) => String(f.Source || '')).filter(Boolean))).sort(),
        brands: Array.from(new Set(allNonDeleted.map((f: any) => String(f.Bike_Brand || '')).filter(Boolean))).sort(),
        authorityStatuses: Array.from(new Set(allNonDeleted.map((f: any) => String(f.Status || '')).filter(Boolean))).sort(),
        years: Array.from(new Set(allNonDeleted.map((f: any) => String(f.Reporting_Year || '')).filter(Boolean))).sort(),
      };
      const riderById = new Map<string, Record<string, any>>();
      for (const r of (db.Riders || []) as Array<Record<string, any>>) {
        riderById.set(String(r.RiderID || '').trim().toUpperCase(), r);
      }
      const bikeById = new Map<string, Record<string, any>>();
      for (const b of (db.Bikes || []) as Array<Record<string, any>>) {
        bikeById.set(String(b.BikeID || '').trim().toUpperCase(), b);
      }
      const enrichFine = (f: Record<string, any>) => {
        const ridKey = String(f.Rider_ID || '').trim().toUpperCase();
        const bidKey = String(f.Bike_ID || '').trim().toUpperCase();
        const rider = ridKey ? riderById.get(ridKey) : undefined;
        const bike = bidKey ? bikeById.get(bidKey) : undefined;
        return {
          ...f,
          Rider_Name: f.Rider_Name || rider?.FullName || '',
          Rider_Mobile: f.Rider_Mobile || rider?.Mobile || '',
          Rider_Email: rider?.Email || '',
          Rider_Location: rider?.WorkLocation || bike?.WorkLocation || '',
          Rider_Status: rider?.Status || '',
          Project_Name: f.Project_Name || rider?.Project || '',
          Bike_Brand: f.Bike_Brand || bike?.BikeBrand || '',
          Bike_Number: f.Bike_Number || bike?.RegistrationNumber || f.Plate_Number || '',
        };
      };
      const enrichedRecords = filtered.map(enrichFine);
      const matchedCount = allNonDeleted.filter((f: any) => {
        const ms = String(f.Match_Status || '').toUpperCase();
        return ms === 'MATCHED' || ms === 'MANUALLY_MATCHED' || Boolean(String(f.Rider_ID || '').trim());
      }).length;
      const unmatchedCount = allNonDeleted.length - matchedCount;
      return ctx.ok('Fine records loaded.', {
        records: enrichedRecords,
        totalCount: allNonDeleted.length,
        filteredCount: enrichedRecords.length,
        matchedCount,
        unmatchedCount,
        facets,
        importHistory: db.Fine_Import_History || [],
        unmatched: (db.Fine_Unmatched || []).filter((u: any) => String(u.Resolution_Status || 'OPEN') === 'OPEN'),
        invoices: db.Fine_Invoices || [],
        blackPoints: db.Fine_BlackPoints || [],
        transferHistory: db.Fine_Transfer_History || [],
        auditLogs: (db.Fine_Audit_Log || []).slice(0, 200),
      });
    }

    case 'adminGetMonthlyFineReports': {
      const db = ctx.loadDb();
      ctx.requireAdmin(db, payload.token);
      const allFines = filterFinesList(db.Fine_Records || [], payload.filters || {});
      const groups = new Map<string, Record<string, any>>();

      for (const f of allFines) {
        const key = `${f.Reporting_Year || ''}||${f.Reporting_Month || ''}`;
        const cur = groups.get(key) || {
          Reporting_Month: f.Reporting_Month || '',
          Reporting_Year: f.Reporting_Year || '',
          Reporting_Period: f.Reporting_Period || 'Unassigned',
          Fine_Count: 0,
          Original_Amount_AED: 0,
          Total_Amount_AED: 0,
          Discounted_Total_AED: 0,
          Paid_Amount_AED: 0,
          Pending_Amount_AED: 0,
          Total_Black_Points: 0,
          Payable_Count: 0,
          Unpayable_Count: 0,
        };
        const effAmt = Number(f.Total_Amount_After_Discount ?? f.Total_Amount ?? 0);
        const isPaid = String(f.FLEDX_Payment_Status || '').toLowerCase() === 'paid';
        const paidAmt = isPaid ? Number(f.Paid_Amount || effAmt) : 0;
        cur.Fine_Count += 1;
        cur.Original_Amount_AED = Math.round((cur.Original_Amount_AED + Number(f.Amount || 0)) * 100) / 100;
        cur.Total_Amount_AED = Math.round((cur.Total_Amount_AED + Number(f.Total_Amount || 0)) * 100) / 100;
        cur.Discounted_Total_AED = Math.round((cur.Discounted_Total_AED + effAmt) * 100) / 100;
        cur.Paid_Amount_AED = Math.round((cur.Paid_Amount_AED + paidAmt) * 100) / 100;
        cur.Pending_Amount_AED = Math.round(Math.max(0, cur.Discounted_Total_AED - cur.Paid_Amount_AED) * 100) / 100;
        cur.Total_Black_Points += Number(f.Black_Points || 0);
        if (String(f.Status || '').toLowerCase().includes('unpayable')) cur.Unpayable_Count += 1;
        else cur.Payable_Count += 1;
        groups.set(key, cur);
      }

      return ctx.ok('Monthly fine reports generated.', { reports: Array.from(groups.values()) });
    }

    case 'adminBulkFineAction': {
      return await ctx.withLock(async () => {
        const db = ctx.loadDb();
        const { admin } = ctx.requireAdmin(db, payload.token, ['SUPER_ADMIN', 'ADMIN']);
        const fineIds = Array.isArray(payload.Fine_IDs) ? payload.Fine_IDs.map(String) : [];
        const bulkType = String(payload.BulkAction || '').trim().toUpperCase();
        const value = payload.Value;

        if (fineIds.length === 0) return ctx.err('Please select at least one fine record.');
        if (bulkType === 'APPROVE_PAYMENTS' || bulkType === 'MARK_PAID') {
          return ctx.err('Policy block: Rider payments cannot be bulk-approved without individual receipt verification.');
        }
        if (bulkType === 'PERMANENT_DELETE' && String(admin.Role || '').toUpperCase() !== 'SUPER_ADMIN') {
          return ctx.err('Only SUPER_ADMIN can permanently delete traffic fines.');
        }

        const ts = ctx.nowDubai();
        const actor = String(admin.AdminEmail || admin.AdminID);
        let succeeded = 0;
        let failed = 0;
        const errors: string[] = [];
        const exportedRows: Array<Record<string, any>> = [];

        for (const fid of fineIds) {
          const fine = (db.Fine_Records || []).find((f: Record<string, any>) => f.Fine_ID === fid);
          if (!fine) {
            failed++;
            errors.push(`${fid}: Record not found.`);
            continue;
          }
          try {
            switch (bulkType) {
              case 'EXPORT_SELECTED':
                exportedRows.push(fine);
                succeeded++;
                break;
              case 'GENERATE_INVOICES':
                ensureInvoiceForFine(db, fine, ts);
                succeeded++;
                break;
              case 'ASSIGN_COMPANY':
                if (!String(value || '').trim()) throw new Error('Company name required.');
                fine.Company_Name = String(value).trim();
                fine.Updated_At = ts;
                ensureInvoiceForFine(db, fine, ts);
                succeeded++;
                break;
              case 'ASSIGN_PROJECT':
                if (!String(value || '').trim()) throw new Error('Project name required.');
                fine.Project_Name = String(value).trim();
                fine.Updated_At = ts;
                ensureInvoiceForFine(db, fine, ts);
                succeeded++;
                break;
              case 'MARK_UNDER_REVIEW':
                fine.Transfer_Eligibility = 'Under Review';
                fine.Dispute_Status = 'UNDER_REVIEW';
                fine.Updated_At = ts;
                upsertBlackPointsRecord(db, fine, ts, actor);
                succeeded++;
                break;
              case 'UPDATE_TRANSFER_ELIGIBILITY':
                if (!['Transferable', 'Not Transferable', 'Under Review'].includes(String(value || ''))) {
                  throw new Error('Invalid Transfer Eligibility value.');
                }
                fine.Transfer_Eligibility = String(value);
                fine.Updated_At = ts;
                upsertBlackPointsRecord(db, fine, ts, actor);
                succeeded++;
                break;
              case 'ADD_REMARKS':
                fine.Admin_Remarks = String(value || '').trim();
                fine.Updated_At = ts;
                succeeded++;
                break;
              case 'ARCHIVE_SOFT_DELETE':
                fine.Is_Deleted = 'TRUE';
                fine.Deleted_At = ts;
                fine.Deleted_By = actor;
                fine.Updated_At = ts;
                recordSyncDeletion(db, {
                  moduleName: 'Fine_Records',
                  recordId: fid,
                  deletedBy: actor,
                  sourceSystem: 'ADMIN_PANEL',
                  deletionMode: 'SOFT_DELETE',
                  reason: String(value || 'Bulk archived by Admin').trim(),
                  snapshotBeforeDelete: fine,
                  nowTs: ts,
                  generateIdFn: ctx.generateId,
                });
                if (Array.isArray(db.Fine_Unmatched)) {
                  for (const unm of db.Fine_Unmatched as Array<Record<string, any>>) {
                    if (String(unm.Fine_ID || '').toUpperCase() === fid.toUpperCase() && String(unm.Resolution_Status || 'OPEN') === 'OPEN') {
                      unm.Resolution_Status = 'DELETED';
                    }
                  }
                }
                succeeded++;
                break;
              case 'PERMANENT_DELETE': {
                const guard = validateDeletionAllowed(db, 'Fine_Records', fine);
                if (!guard.allowed) {
                  throw new Error(guard.reason || 'Paid/verified fine is protected from permanent deletion.');
                }
                recordSyncDeletion(db, {
                  moduleName: 'Fine_Records',
                  recordId: fid,
                  deletedBy: actor,
                  sourceSystem: 'ADMIN_PANEL',
                  deletionMode: 'HARD_DELETE',
                  reason: String(value || 'Bulk permanently deleted by SUPER_ADMIN').trim(),
                  snapshotBeforeDelete: fine,
                  nowTs: ts,
                  generateIdFn: ctx.generateId,
                });
                db.Fine_Records = (db.Fine_Records || []).filter((f: Record<string, any>) => String(f.Fine_ID || '') !== fid);
                if (Array.isArray(db.Fine_Unmatched)) {
                  db.Fine_Unmatched = db.Fine_Unmatched.filter(
                    (u: Record<string, any>) => String(u.Fine_ID || '').toUpperCase() !== fid.toUpperCase()
                  );
                }
                succeeded++;
                break;
              }
              case 'SYNC_TO_SHEETS':
                succeeded++;
                break;
              default:
                throw new Error(`Unsupported bulk action: ${bulkType}`);
            }
            appendFineAudit(db, {
              fineId: fid,
              fineNumber: String(fine.Fine_Number || ''),
              action: `BULK_${bulkType}`,
              performedBy: actor,
              details: value ? `Value: ${String(value)}` : bulkType,
              ts,
            });
          } catch (e) {
            failed++;
            errors.push(`${fid}: ${e instanceof Error ? e.message : 'Failed'}`);
          }
        }

        ctx.saveDb(db);
        if (!payload._skipBackgroundSyncTrigger) {
          ctx.triggerSync();
        }
        return ctx.ok(`Bulk action completed: ${succeeded} succeeded, ${failed} failed.`, {
          total: fineIds.length,
          succeeded,
          failed,
          errors,
          exportedRows,
        });
      });
    }

    case 'adminRematchUnmatchedFines': {
      return await ctx.withLock(async () => {
        const db = ctx.loadDb();
        const { admin } = ctx.requireAdmin(db, payload.token, ['SUPER_ADMIN', 'ADMIN']);
        const ts = ctx.nowDubai();
        const actor = String(admin.AdminEmail || admin.AdminID);
        let matchedNow = 0;
        let stillUnmatched = 0;

        for (const fine of (db.Fine_Records || []) as Array<Record<string, any>>) {
          if (String(fine.Is_Deleted || '').toUpperCase() === 'TRUE') continue;
          const ms = String(fine.Match_Status || '').toUpperCase();
          if (ms === 'MATCHED' || ms === 'MANUALLY_MATCHED') continue;
          const rematch = matchFineToBikeAndRider(db, {
            plateNumber: String(fine.Plate_Number || fine.Original_Plate_Number || ''),
            originalFineDate: String(fine.Original_Fine_Date || ''),
            fineNumber: String(fine.Fine_Number || ''),
          } as never);
          if (rematch.matched) {
            fine.Match_Status = 'MATCHED';
            fine.Unmatched_Reason = '';
            fine.Bike_ID = rematch.bikeId;
            fine.Bike_Number = rematch.bikeNumber;
            fine.Bike_Brand = rematch.bikeBrand;
            fine.Rider_ID = rematch.riderId;
            fine.Rider_Name = rematch.riderName;
            fine.Rider_Mobile = rematch.riderMobile;
            fine.Project_Name = rematch.projectName || fine.Project_Name || '';
            fine.Company_Name = rematch.companyName || fine.Company_Name || '';
            fine.Assignment_Start_Date = rematch.assignmentStartDate || fine.Assignment_Start_Date || '';
            fine.Assignment_End_Date = rematch.assignmentEndDate || fine.Assignment_End_Date || '';
            fine.Updated_At = ts;
            const unm = (db.Fine_Unmatched || []).find(
              (u: Record<string, any>) => u.Fine_ID === fine.Fine_ID && u.Resolution_Status === 'OPEN'
            );
            if (unm) {
              unm.Resolution_Status = 'RESOLVED';
              unm.Resolved_Rider_ID = rematch.riderId;
              unm.Resolved_Bike_ID = rematch.bikeId;
              unm.Resolved_By = actor;
              unm.Resolved_At = ts;
            }
            ensureInvoiceForFine(db, fine, ts);
            upsertBlackPointsRecord(db, fine, ts, actor);
            matchedNow++;
          } else {
            stillUnmatched++;
          }
        }

        if (matchedNow > 0) {
          ctx.logActivity(
            db,
            'ADMIN',
            actor,
            'FINE_AUTO_REMATCH',
            `Re-matched ${matchedNow} fine(s) to riders by plate number (${stillUnmatched} remain unmatched).`
          );
          ctx.saveDb(db);
          if (!payload._skipBackgroundSyncTrigger) {
            ctx.triggerSync();
          }
        }
        return ctx.ok(
          matchedNow > 0
            ? `Re-matched ${matchedNow} fine(s) to riders with full details. ${stillUnmatched} remain unmatched.`
            : `No new matches found (${stillUnmatched} still unmatched). Check bike plate numbers and active assignments.`,
          { matchedNow, stillUnmatched }
        );
      });
    }

    case 'adminResolveUnmatchedFine': {
      return await ctx.withLock(async () => {
        const db = ctx.loadDb();
        const { admin } = ctx.requireAdmin(db, payload.token, ['SUPER_ADMIN', 'ADMIN']);
        const fineId = String(payload.Fine_ID || '').trim();
        const riderId = String(payload.Rider_ID || '').trim().toUpperCase();
        const bikeId = String(payload.Bike_ID || '').trim().toUpperCase();
        const remarks = String(payload.Remarks || '').trim();

        const fine = (db.Fine_Records || []).find((f: Record<string, any>) => f.Fine_ID === fineId);
        if (!fine) return ctx.err('Fine record not found.');
        const rider = (db.Riders || []).find((r: Record<string, any>) => String(r.RiderID || '').toUpperCase() === riderId);
        if (!rider) return ctx.err('Selected Rider not found.');
        const bike = bikeId
          ? (db.Bikes || []).find((b: Record<string, any>) => String(b.BikeID || '').toUpperCase() === bikeId)
          : null;

        const ts = ctx.nowDubai();
        const actor = String(admin.AdminEmail || admin.AdminID);
        // Preserve Original_Plate_Number untouched!
        fine.Original_Plate_Number = fine.Original_Plate_Number || fine.Plate_Number;
        fine.Rider_ID = rider.RiderID;
        fine.Rider_Name = rider.FullName || '';
        fine.Rider_Mobile = rider.Mobile || '';
        fine.Project_Name = String(payload.Project_Name || rider.Project || fine.Project_Name || '');
        fine.Company_Name = String(payload.Company_Name || bike?.BikeOwner || rider.BikeOwner || fine.Company_Name || '');
        if (bike) {
          fine.Bike_ID = bike.BikeID;
          fine.Bike_Number = bike.RegistrationNumber || fine.Plate_Number;
          fine.Bike_Brand = bike.BikeBrand || fine.Bike_Brand || '';
        }
        fine.Match_Status = 'MANUALLY_MATCHED';
        fine.Unmatched_Reason = '';
        if (remarks) fine.Admin_Remarks = remarks;
        fine.Updated_At = ts;

        const unm = (db.Fine_Unmatched || []).find((u: Record<string, any>) => u.Fine_ID === fineId);
        if (unm) {
          unm.Resolution_Status = 'RESOLVED';
          unm.Resolved_Rider_ID = rider.RiderID;
          unm.Resolved_Bike_ID = bike?.BikeID || fine.Bike_ID || '';
          unm.Resolved_By = actor;
          unm.Resolved_At = ts;
        }

        ensureInvoiceForFine(db, fine, ts);
        upsertBlackPointsRecord(db, fine, ts, actor);
        appendFineAudit(db, {
          fineId,
          fineNumber: String(fine.Fine_Number || ''),
          action: 'UNMATCHED_RESOLVED',
          performedBy: actor,
          details: `Manually matched to ${rider.RiderID} (${rider.FullName})${bike ? ` · Bike ${bike.RegistrationNumber}` : ''}`,
          ts,
        });
        ctx.addNotification(
          db,
          String(rider.RiderID),
          `Traffic Fine Assigned (${fine.Fine_Number})`,
          `Traffic fine ${fine.Fine_Number} (${Number(fine.Total_Amount_After_Discount || 0).toFixed(2)} AED) has been linked to your account. Open MY FINES to review.`,
          'TRAFFIC_FINE'
        );
        ctx.saveDb(db);
        ctx.triggerSync();
        return ctx.ok(`Fine ${fine.Fine_Number} assigned to ${rider.FullName} (${rider.RiderID}).`, { fine });
      });
    }

    case 'adminGetFinePayments': {
      const db = ctx.loadDb();
      ctx.requireAdmin(db, payload.token);
      return ctx.ok('Fine payments loaded.', { payments: db.Fine_Payments || [] });
    }

    case 'adminVerifyFinePayment': {
      return await ctx.withLock(async () => {
        const db = ctx.loadDb();
        const { admin } = ctx.requireAdmin(db, payload.token, ['SUPER_ADMIN', 'ADMIN']);
        const paymentId = String(payload.Payment_ID || '').trim();
        const decision = String(payload.Decision || '').trim().toUpperCase(); // 'APPROVE' | 'REJECT'
        const rejectionReason = String(payload.Rejection_Reason || '').trim();
        const remarks = String(payload.Admin_Remarks || '').trim();

        const payment = (db.Fine_Payments || []).find((p: Record<string, any>) => p.Payment_ID === paymentId);
        if (!payment) return ctx.err('Payment submission not found.');
        const fine = (db.Fine_Records || []).find((f: Record<string, any>) => f.Fine_ID === payment.Fine_ID);
        if (!fine) return ctx.err('Linked Fine record not found.');

        if (decision !== 'APPROVE' && decision !== 'REJECT') {
          return ctx.err('Decision must be APPROVE or REJECT.');
        }
        if (decision === 'REJECT' && !rejectionReason) {
          return ctx.err('Rejection Reason is mandatory when rejecting a rider payment submission.');
        }

        const ts = ctx.nowDubai();
        const actor = String(admin.AdminEmail || admin.AdminID);
        payment.Verified_By = actor;
        payment.Verified_At = ts;
        payment.Admin_Remarks = remarks;
        payment.Updated_At = ts;

        if (decision === 'APPROVE') {
          payment.Verification_Status = 'Verified';
          payment.Rejection_Reason = '';
          fine.FLEDX_Payment_Status = 'Paid';
          fine.Payment_Verification_Status = 'Verified';
          fine.Paid_Amount = Number(payment.Paid_Amount || fine.Total_Amount_After_Discount || 0);
          fine.Payment_Date = payment.Payment_Date || ts.slice(0, 10);
          fine.Payment_Reference = payment.Payment_Reference || '';
          fine.Payment_Rejection_Reason = '';
          fine.Updated_At = ts;

          ctx.addNotification(
            db,
            String(payment.Rider_ID),
            `Fine Payment Verified · ${fine.Fine_Number}`,
            `Your payment submission of ${Number(fine.Paid_Amount).toFixed(2)} AED for fine ${fine.Fine_Number} has been verified and marked Paid.`,
            'FINE_PAYMENT_APPROVED'
          );
        } else {
          payment.Verification_Status = 'Rejected';
          payment.Rejection_Reason = rejectionReason;
          fine.FLEDX_Payment_Status = 'Rejected';
          fine.Payment_Verification_Status = 'Rejected';
          fine.Payment_Rejection_Reason = rejectionReason;
          fine.Updated_At = ts;

          ctx.addNotification(
            db,
            String(payment.Rider_ID),
            `Fine Payment Rejected · ${fine.Fine_Number}`,
            `Your payment submission (${paymentId}) was rejected. Reason: ${rejectionReason}. Please re-submit a clear receipt in MY FINES.`,
            'FINE_PAYMENT_REJECTED'
          );
        }

        ensureInvoiceForFine(db, fine, ts);
        appendFineAudit(db, {
          fineId: String(fine.Fine_ID),
          fineNumber: String(fine.Fine_Number),
          action: decision === 'APPROVE' ? 'PAYMENT_VERIFIED_PAID' : 'PAYMENT_REJECTED',
          performedBy: actor,
          details:
            decision === 'APPROVE'
              ? `Approved ${paymentId} (${payment.Paid_Amount} AED)`
              : `Rejected ${paymentId}: ${rejectionReason}`,
          ts,
        });
        ctx.saveDb(db);
        ctx.triggerSync();
        return ctx.ok(
          decision === 'APPROVE' ? 'Payment verified and marked Paid.' : 'Payment rejected with reason; rider notified.',
          { payment, fine }
        );
      });
    }

    case 'adminUpdateBlackPoints': {
      return await ctx.withLock(async () => {
        const db = ctx.loadDb();
        const { admin } = ctx.requireAdmin(db, payload.token, ['SUPER_ADMIN', 'ADMIN']);
        const fineId = String(payload.Fine_ID || '').trim();
        const fine = (db.Fine_Records || []).find((f: Record<string, any>) => f.Fine_ID === fineId);
        if (!fine) return ctx.err('Fine record not found.');

        const eligibility = String(payload.Transfer_Eligibility || fine.Transfer_Eligibility || 'Under Review') as TransferEligibility;
        const status = String(payload.Transfer_Status || fine.Transfer_Status || 'Pending') as TransferStatus;
        if (!['Transferable', 'Not Transferable', 'Under Review'].includes(eligibility)) {
          return ctx.err('Invalid Transfer Eligibility option.');
        }
        if (!['Pending', 'Transferred', 'Not Transferred', 'Transfer Rejected'].includes(status)) {
          return ctx.err('Invalid Transfer Status option.');
        }

        const ts = ctx.nowDubai();
        const actor = String(admin.AdminEmail || admin.AdminID);
        const prevSummary = `${fine.Transfer_Eligibility || ''} / ${fine.Transfer_Status || ''}`;

        fine.Transfer_Eligibility = eligibility;
        fine.Transfer_Status = status;
        fine.Transfer_Date = String(payload.Transfer_Date ?? fine.Transfer_Date ?? '').trim();
        fine.Transfer_Reference = String(payload.Transfer_Reference ?? fine.Transfer_Reference ?? '').trim();
        fine.Transfer_Remarks = String(payload.Transfer_Remarks ?? fine.Transfer_Remarks ?? '').trim();
        fine.Updated_At = ts;

        upsertBlackPointsRecord(db, fine, ts, actor);

        if (!Array.isArray(db.Fine_Transfer_History)) db.Fine_Transfer_History = [];
        db.Fine_Transfer_History.unshift({
          Transfer_ID: ctx.generateId('FTR'),
          Fine_ID: fineId,
          Fine_Number: fine.Fine_Number || '',
          Rider_ID: fine.Rider_ID || '',
          Rider_Name: fine.Rider_Name || '',
          Bike_Number: fine.Bike_Number || fine.Plate_Number || '',
          Black_Points: Number(fine.Black_Points || 0),
          Previous_State: prevSummary,
          Transfer_Eligibility: eligibility,
          Transfer_Status: status,
          Transfer_Date: fine.Transfer_Date,
          Transfer_Reference: fine.Transfer_Reference,
          Remarks: fine.Transfer_Remarks,
          Updated_By: actor,
          Created_At: ts,
        });

        ensureInvoiceForFine(db, fine, ts);
        appendFineAudit(db, {
          fineId,
          fineNumber: String(fine.Fine_Number || ''),
          action: 'BLACK_POINTS_TRANSFER_UPDATED',
          performedBy: actor,
          previousValue: prevSummary,
          newValue: `${eligibility} / ${status}`,
          details: `Ref: ${fine.Transfer_Reference || '—'} · ${fine.Transfer_Remarks || ''}`,
          ts,
        });

        if (fine.Rider_ID) {
          ctx.addNotification(
            db,
            String(fine.Rider_ID),
            `Black Points Update · ${fine.Fine_Number}`,
            `Black points (${fine.Black_Points || 0} pts) transfer status updated to ${status} (${eligibility}).`,
            'BLACK_POINTS_UPDATE'
          );
        }
        ctx.saveDb(db);
        ctx.triggerSync();
        return ctx.ok('Black Points & Transfer status updated.', { fine });
      });
    }

    case 'adminGetFineSettings': {
      const db = ctx.loadDb();
      ctx.requireAdmin(db, payload.token);
      return ctx.ok('Fine settings loaded.', getFineSettingsFromDb(db));
    }

    case 'adminSaveFineSettings': {
      return await ctx.withLock(async () => {
        const db = ctx.loadDb();
        const { admin } = ctx.requireAdmin(db, payload.token, ['SUPER_ADMIN', 'ADMIN']);
        const current = getFineSettingsFromDb(db);
        const actor = String(admin.AdminEmail || admin.AdminID);
        const ts = ctx.nowDubai();

        let logoUrl = String(payload.companyLogoUrl ?? current.companyLogoUrl).trim();
        let logoFileId = current.companyLogoFileId;
        if (payload.LogoBase64Data && payload.LogoMimeType) {
          const uploaded = await ctx.savePrivateFileWithDriveSync(
            db,
            ctx.storageFolders.OTHER_DOCUMENTS,
            'COMPANY_LOGO',
            String(payload.LogoFileName || 'fledx_logo.png'),
            String(payload.LogoMimeType),
            String(payload.LogoBase64Data),
            'COMPANY_LOGO',
            'ADMIN',
            { fileType: 'COMPANY_LOGO', uploadedBy: actor }
          );
          logoFileId = uploaded.fileId;
          logoUrl = `/api/files/${encodeURIComponent(uploaded.fileId)}`;
        }

        const next: FineSettingsConfig = {
          companyName: String(payload.companyName ?? current.companyName).trim() || DEFAULT_FINE_SETTINGS.companyName,
          companyLogoUrl: logoUrl || DEFAULT_FINE_SETTINGS.companyLogoUrl,
          companyLogoFileId: logoFileId || '',
          companyAddress: String(payload.companyAddress ?? current.companyAddress).trim(),
          companyContactInfo: String(payload.companyContactInfo ?? current.companyContactInfo).trim(),
          companyEmail: String(payload.companyEmail ?? current.companyEmail).trim(),
          invoiceFooterText: String(payload.invoiceFooterText ?? current.invoiceFooterText).trim(),
          smsWebhookUrl: String(payload.smsWebhookUrl ?? current.smsWebhookUrl).trim(),
          smsEnabled: Boolean(payload.smsEnabled ?? current.smsEnabled),
        };

        if (!Array.isArray(db.Settings)) db.Settings = [];
        const existing = db.Settings.find((s: Record<string, any>) => s.Key === 'FINE_SETTINGS_JSON');
        if (existing) existing.Value = JSON.stringify(next);
        else db.Settings.push({ Key: 'FINE_SETTINGS_JSON', Value: JSON.stringify(next) });

        ctx.logActivity(db, 'ADMIN', actor, 'FINE_SETTINGS_SAVED', 'Updated FLEDX Fine & Invoice settings.');
        ctx.saveDb(db);
        ctx.triggerSync();
        return ctx.ok('Fine & Invoice settings saved.', next);
      });
    }

    case 'getFineInvoiceDetail': {
      const db = ctx.loadDb();
      const fineId = String(payload.Fine_ID || '').trim();
      const fine = (db.Fine_Records || []).find((f: Record<string, any>) => f.Fine_ID === fineId);
      if (!fine || String(fine.Is_Deleted || '').toUpperCase() === 'TRUE') {
        return ctx.err('Traffic fine record not found.');
      }

      // Authorize either Admin OR owning Rider strictly
      const token = String(payload.token || '').trim();
      const sess = db.Sessions?.[token];
      if (!sess || Date.now() > sess.expiresAt) {
        return ctx.err('UNAUTHORIZED: Valid session required.');
      }
      if (sess.type === 'ADMIN') {
        ctx.requireAdmin(db, token);
      } else if (sess.type === 'RIDER') {
        const { rider } = ctx.requireRider(db, token);
        if (!isRiderAuthorizedForFine(db, fine, String(rider.RiderID))) {
          return ctx.err('FORBIDDEN: You can only view invoices for fines assigned to your bike on the fine date.');
        }
      } else {
        return ctx.err('FORBIDDEN: Unauthorized role for fine invoice.');
      }

      const invoice = (db.Fine_Invoices || []).find((i: Record<string, any>) => i.Fine_ID === fineId) || null;
      const latestPayment =
        (db.Fine_Payments || []).find((p: Record<string, any>) => p.Fine_ID === fineId) || null;
      const settings = getFineSettingsFromDb(db);
      const viewModel = buildFineInvoiceViewModel(fine, invoice, latestPayment, settings);
      return ctx.ok('Invoice detail loaded.', { fine, invoice, latestPayment, viewModel });
    }

    case 'riderGetMyFines': {
      const db = ctx.loadDb();
      const { rider } = ctx.requireRider(db, payload.token);
      const riderId = String(rider.RiderID || '').trim().toUpperCase();
      const settings = getFineSettingsFromDb(db);
      const activeBikeMatches = getRiderActiveAssignedBikes(db, riderId);
      const activeLive = (db.Live_Assigned_Bikes || []).find(
        (a: Record<string, any>) =>
          String(a.Is_Deleted || '').toUpperCase() !== 'TRUE' &&
          String(a.AssignmentStatus || '').trim().toUpperCase() === 'ACTIVE' &&
          String(a.RiderID || a.Rider_ID || '').trim().toUpperCase() === riderId
      );
      const activeBikeRow = activeLive
        ? (db.Bikes || []).find(
            (b: Record<string, any>) =>
              String(b.BikeID || '').trim().toUpperCase() === String(activeLive.BikeID || '').trim().toUpperCase()
          ) || null
        : null;
      const assignedBike = activeLive
        ? {
            BikeID: String(activeBikeRow?.BikeID || activeLive.BikeID || ''),
            RegistrationNumber: String(
              activeBikeRow?.RegistrationNumber || activeLive.RegistrationNumber || ''
            ),
            BikeBrand: String(activeBikeRow?.BikeBrand || activeLive.BikeBrand || ''),
          }
        : activeBikeMatches[0]
        ? {
            BikeID: activeBikeMatches[0].bikeId,
            RegistrationNumber: activeBikeMatches[0].plates[0] || '',
            BikeBrand: '',
          }
        : null;

      const myFines = (db.Fine_Records || [])
        .filter((f: Record<string, any>) => isRiderAuthorizedForFine(db, f, riderId))
        .map((f: Record<string, any>) => {
          const payments = (db.Fine_Payments || []).filter(
            (p: Record<string, any>) => p.Fine_ID === f.Fine_ID && String(p.Rider_ID || '').toUpperCase() === riderId
          );
          const inv = (db.Fine_Invoices || []).find((i: Record<string, any>) => i.Fine_ID === f.Fine_ID) || null;
          const displayFine = {
            ...f,
            Rider_ID: f.Rider_ID || riderId,
            Rider_Name: f.Rider_Name || rider.FullName || '',
            Rider_Mobile: f.Rider_Mobile || rider.Mobile || '',
            Bike_ID: f.Bike_ID || assignedBike?.BikeID || '',
            Bike_Number: f.Bike_Number || f.Plate_Number || assignedBike?.RegistrationNumber || '',
            Bike_Brand: f.Bike_Brand || assignedBike?.BikeBrand || '',
          };
          return {
            ...displayFine,
            Payment_History: payments,
            Latest_Payment: payments[0] || null,
            Invoice_ViewModel: buildFineInvoiceViewModel(displayFine, inv, payments[0] || null, settings),
          };
        });

      const summary = {
        totalFines: myFines.length,
        paidAmount: Math.round(
          myFines
            .filter((f: any) => String(f.FLEDX_Payment_Status || '').toLowerCase() === 'paid')
            .reduce((s: number, f: any) => s + Number(f.Paid_Amount || f.Total_Amount_After_Discount || 0), 0) * 100
        ) / 100,
        pendingAmount: Math.round(
          myFines
            .filter((f: any) => !['paid', 'cancelled', 'waived'].includes(String(f.FLEDX_Payment_Status || '').toLowerCase()))
            .reduce((s: number, f: any) => s + Number(f.Total_Amount_After_Discount ?? f.Total_Amount ?? 0), 0) * 100
        ) / 100,
        totalBlackPoints: myFines.reduce((s: number, f: any) => s + Number(f.Black_Points || 0), 0),
      };

      return ctx.ok('Rider fines loaded.', { fines: myFines, summary, assignedBike });
    }

    case 'riderSubmitFinePayment': {
      return await ctx.withLock(async () => {
        const db = ctx.loadDb();
        const { rider } = ctx.requireRider(db, payload.token);
        const riderId = String(rider.RiderID || '').toUpperCase();
        const fineId = String(payload.Fine_ID || '').trim();
        const paidAmount = Number(payload.Paid_Amount);
        const paymentDate = normalizeFineDate(payload.Payment_Date || ctx.nowDubai().slice(0, 10));
        const paymentRef = String(payload.Payment_Reference || '').trim();
        const notes = String(payload.Notes || '').trim();

        const fine = (db.Fine_Records || []).find((f: Record<string, any>) => f.Fine_ID === fineId);
        if (!fine || !isRiderAuthorizedForFine(db, fine, riderId)) {
          return ctx.err('FORBIDDEN: Fine record not found or not assigned to your rider account.');
        }
        if (String(fine.FLEDX_Payment_Status || '').toLowerCase() === 'paid') {
          return ctx.err('This fine has already been verified as Paid.');
        }
        if (!Number.isFinite(paidAmount) || paidAmount <= 0) {
          return ctx.err('Please enter a valid Paid Amount greater than 0 AED.');
        }
        if (!paymentDate) return ctx.err('Payment Date is required.');
        if (!paymentRef) return ctx.err('Payment Reference / Transaction Number is required.');

        const base64Data = String(payload.Base64Data || '').trim();
        const mimeType = String(payload.MimeType || '').trim().toLowerCase();
        const fileName = String(payload.FileName || `fine_receipt_${Date.now()}.jpg`).trim();
        if (!base64Data || !mimeType.startsWith('image/')) {
          return ctx.err('Please attach a valid payment receipt photo (JPG/PNG/WEBP).');
        }

        const uploaded = await ctx.savePrivateFileWithDriveSync(
          db,
          ctx.storageFolders.FINE_PAYMENTS,
          riderId,
          `${fineId}_${fileName}`,
          mimeType,
          base64Data,
          'FINE_PAYMENT_PROOF',
          fineId,
          {
            fileType: 'FINE_PAYMENT_PROOF',
            mimeType,
            relatedRecordId: fineId,
            relatedRiderId: riderId,
            relatedBikeId: String(fine.Bike_ID || ''),
            bikeNumber: String(fine.Bike_Number || fine.Plate_Number || ''),
            uploadedBy: riderId,
            documentStatus: 'ACTIVE',
          }
        );

        const ts = ctx.nowDubai();
        if (!Array.isArray(db.Fine_Payments)) db.Fine_Payments = [];
        const paymentId = ctx.generateId('FPAY');
        const paymentRec = {
          Payment_ID: paymentId,
          Fine_ID: fineId,
          Fine_Number: fine.Fine_Number || '',
          Invoice_Number: fine.Invoice_Number || '',
          Rider_ID: riderId,
          Rider_Name: rider.FullName || fine.Rider_Name || '',
          Bike_ID: fine.Bike_ID || '',
          Bike_Number: fine.Bike_Number || fine.Plate_Number || '',
          Paid_Amount: Math.round(paidAmount * 100) / 100,
          Payment_Date: paymentDate,
          Payment_Reference: paymentRef,
          Receipt_File_ID: uploaded.fileId,
          Receipt_Drive_File_ID: uploaded.driveFileId || '',
          Receipt_URL: `/api/files/${encodeURIComponent(uploaded.fileId)}`,
          Notes: notes,
          Verification_Status: 'Verification Pending',
          Rejection_Reason: '',
          Verified_By: '',
          Verified_At: '',
          Admin_Remarks: '',
          Created_At: ts,
          Updated_At: ts,
        };

        db.Fine_Payments.unshift(paymentRec);
        fine.FLEDX_Payment_Status = 'Verification Pending';
        fine.Payment_Verification_Status = 'Verification Pending';
        fine.Payment_Date = paymentDate;
        fine.Payment_Reference = paymentRef;
        fine.Payment_Rejection_Reason = '';
        fine.Updated_At = ts;

        ensureInvoiceForFine(db, fine, ts);
        appendFineAudit(db, {
          fineId,
          fineNumber: String(fine.Fine_Number || ''),
          action: 'RIDER_PAYMENT_SUBMITTED',
          performedBy: riderId,
          details: `Submitted ${paymentId} (${paidAmount.toFixed(2)} AED · Ref ${paymentRef})`,
          ts,
        });
        ctx.addNotification(
          db,
          'ADMIN',
          `Fine Payment Proof Submitted · ${fine.Fine_Number}`,
          `Rider ${rider.FullName || riderId} submitted payment proof (${paidAmount.toFixed(2)} AED, Ref: ${paymentRef}) for fine ${fine.Fine_Number}. Review in Payment Verification.`,
          'FINE_PAYMENT_SUBMITTED'
        );
        ctx.saveDb(db);
        ctx.triggerSync();
        return ctx.ok('Payment proof submitted for Admin verification.', { payment: paymentRec, fine });
      });
    }

    case 'riderSubmitFineDispute': {
      return await ctx.withLock(async () => {
        const db = ctx.loadDb();
        const { rider } = ctx.requireRider(db, payload.token);
        const riderId = String(rider.RiderID || '').toUpperCase();
        const fineId = String(payload.Fine_ID || '').trim();
        const reason = String(payload.Reason || payload.Explanation || '').trim();
        const explanation = String(payload.Explanation || payload.Reason || '').trim();
        if (!reason) return ctx.err('Please enter your dispute explanation.');

        const fine = (db.Fine_Records || []).find((f: Record<string, any>) => f.Fine_ID === fineId);
        if (!fine || !isRiderAuthorizedForFine(db, fine, riderId)) {
          return ctx.err('FORBIDDEN: Fine record not found or not assigned to your account.');
        }

        const ts = ctx.nowDubai();
        if (!Array.isArray(db.Fine_Disputes)) db.Fine_Disputes = [];

        // Save optional supporting photographs (up to 4)
        const photoFileIds: string[] = [];
        const rawPhotos: Array<{ Base64Data?: unknown; MimeType?: unknown; FileName?: unknown }> = [];
        if (Array.isArray(payload.SupportingPhotos)) {
          for (const p of payload.SupportingPhotos.slice(0, 4)) {
            if (p && typeof p === 'object') rawPhotos.push(p as Record<string, unknown>);
          }
        } else if (payload.Base64Data && payload.MimeType) {
          rawPhotos.push({
            Base64Data: payload.Base64Data,
            MimeType: payload.MimeType,
            FileName: payload.FileName,
          });
        }
        const disputeId = ctx.generateId('FDSP');
        for (let i = 0; i < rawPhotos.length; i++) {
          const p = rawPhotos[i];
          const b64 = String(p.Base64Data || '').trim();
          const mime = String(p.MimeType || '').trim().toLowerCase();
          if (!b64 || !mime.startsWith('image/')) continue;
          const uploaded = await ctx.savePrivateFileWithDriveSync(
            db,
            ctx.storageFolders.OTHER_DOCUMENTS,
            `FINE_DISPUTES/${riderId}`,
            `${disputeId}_${i + 1}_${String(p.FileName || 'evidence.jpg').replace(/[^\w.\-]/g, '_')}`,
            mime,
            b64,
            'FINE_DISPUTE_PHOTO',
            disputeId,
            {
              fileType: 'FINE_DISPUTE_PHOTO',
              mimeType: mime,
              relatedRecordId: disputeId,
              relatedRiderId: riderId,
              relatedBikeId: String(fine.Bike_ID || ''),
              uploadedBy: riderId,
              documentStatus: 'ACTIVE',
            }
          );
          photoFileIds.push(uploaded.fileId);
        }

        const initialHistory = appendDisputeHistory('[]', {
          status: 'Pending',
          by: riderId,
          at: ts,
          note: explanation.slice(0, 240),
        });

        const disputeRecord: Record<string, any> = {
          Dispute_ID: disputeId,
          Fine_ID: fineId,
          Fine_Number: String(fine.Fine_Number || ''),
          Plate_Number: String(fine.Plate_Number || fine.Bike_Number || ''),
          Bike_ID: String(fine.Bike_ID || ''),
          Rider_ID: riderId,
          Rider_Name: String(rider.FullName || fine.Rider_Name || riderId),
          Rider_Mobile: String(rider.Mobile || fine.Rider_Mobile || ''),
          Project_Name: String(rider.Project || fine.Project_Name || ''),
          Fine_Amount_AED: Number(fine.Total_Amount_After_Discount ?? fine.Total_Amount ?? fine.Amount ?? 0),
          Fine_Date: String(fine.Original_Fine_Date || ''),
          Reason: reason.slice(0, 240),
          Explanation: explanation,
          Supporting_Photo_FileIDs: photoFileIds.join(','),
          Status: 'Pending',
          Admin_Reply: '',
          Internal_Notes: '',
          Reviewed_By: '',
          Reviewed_At: '',
          Status_History_JSON: initialHistory,
          created_at: ts,
          updated_at: ts,
          updated_by: riderId,
          Is_Deleted: 'FALSE',
        };
        db.Fine_Disputes.unshift(disputeRecord);

        fine.Dispute_Status = 'DISPUTED';
        fine.Dispute_Reason = reason;
        fine.Transfer_Eligibility = 'Under Review';
        fine.Updated_At = ts;

        upsertBlackPointsRecord(db, fine, ts, riderId);
        appendFineAudit(db, {
          fineId,
          fineNumber: String(fine.Fine_Number || ''),
          action: 'RIDER_DISPUTE_SUBMITTED',
          performedBy: riderId,
          details: `${disputeId}: ${explanation}${photoFileIds.length ? ` (${photoFileIds.length} photo(s))` : ''}`,
          ts,
        });
        ctx.addNotification(
          db,
          'ADMIN',
          `New Fine Dispute · ${fine.Fine_Number}`,
          `Rider ${rider.FullName || riderId} (${riderId}) submitted dispute ${disputeId} for fine ${fine.Fine_Number}: ${reason}`,
          'FINE_DISPUTE'
        );
        ctx.saveDb(db);
        ctx.triggerSync();
        return ctx.ok('Dispute submitted to Fleet Admin Operations.', {
          dispute: {
            ...disputeRecord,
            Status_History: parseDisputeHistory(disputeRecord.Status_History_JSON),
            Supporting_Photo_URLs: photoFileIds.map((id) => `/api/files/${encodeURIComponent(id)}`),
          },
          fine,
        });
      });
    }

    case 'riderGetMyDisputes': {
      const db = ctx.loadDb();
      const { rider } = ctx.requireRider(db, payload.token);
      const riderId = String(rider.RiderID || '').toUpperCase();
      const disputes = ((db.Fine_Disputes || []) as Array<Record<string, any>>)
        .filter(
          (d) =>
            String(d.Is_Deleted || '').toUpperCase() !== 'TRUE' &&
            String(d.Rider_ID || '').toUpperCase() === riderId
        )
        .map((d) => {
          const photoIds = String(d.Supporting_Photo_FileIDs || '')
            .split(',')
            .map((x) => x.trim())
            .filter(Boolean);
          // Never leak Internal_Notes to riders!
          const { Internal_Notes: _internal, ...safeDispute } = d;
          return {
            ...safeDispute,
            Status_History: parseDisputeHistory(d.Status_History_JSON),
            Supporting_Photo_URLs: photoIds.map((id) => `/api/files/${encodeURIComponent(id)}`),
          };
        })
        .sort((a: any, b: any) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
      return ctx.ok('Rider disputes loaded.', { disputes });
    }

    case 'adminGetFineDisputes': {
      const db = ctx.loadDb();
      ctx.requireAdmin(db, payload.token);
      const statusFilter = String(payload.status || 'ALL').trim().toUpperCase();
      const disputes = ((db.Fine_Disputes || []) as Array<Record<string, any>>)
        .filter((d) => String(d.Is_Deleted || '').toUpperCase() !== 'TRUE')
        .filter((d) => statusFilter === 'ALL' || String(d.Status || '').toUpperCase() === statusFilter)
        .map((d) => {
          const rider = (db.Riders || []).find(
            (r: Record<string, any>) => String(r.RiderID || '').toUpperCase() === String(d.Rider_ID || '').toUpperCase()
          );
          const fine = (db.Fine_Records || []).find((f: Record<string, any>) => f.Fine_ID === d.Fine_ID);
          const photoIds = String(d.Supporting_Photo_FileIDs || '')
            .split(',')
            .map((x) => x.trim())
            .filter(Boolean);
          return {
            ...d,
            Rider_Name: d.Rider_Name || rider?.FullName || '',
            Rider_Mobile: d.Rider_Mobile || rider?.Mobile || '',
            Project_Name: d.Project_Name || rider?.Project || '',
            Rider_Location: rider?.WorkLocation || '',
            Fine_Description: fine?.Fine_Description || '',
            Fine_Location: fine?.Fine_Location || '',
            Fine_Source: fine?.Source || '',
            Fine_Payment_Status: fine?.FLEDX_Payment_Status || '',
            Status_History: parseDisputeHistory(d.Status_History_JSON),
            Supporting_Photo_URLs: photoIds.map((id) => `/api/files/${encodeURIComponent(id)}`),
          };
        })
        .sort((a: any, b: any) => String(b.created_at || '').localeCompare(String(a.created_at || '')));

      const counts = {
        total: disputes.length,
        Pending: disputes.filter((d: any) => d.Status === 'Pending').length,
        'Under Review': disputes.filter((d: any) => d.Status === 'Under Review').length,
        Approved: disputes.filter((d: any) => d.Status === 'Approved').length,
        Rejected: disputes.filter((d: any) => d.Status === 'Rejected').length,
        Resolved: disputes.filter((d: any) => d.Status === 'Resolved').length,
      };
      return ctx.ok('Fine disputes loaded.', { disputes, counts });
    }

    case 'adminReviewFineDispute': {
      return await ctx.withLock(async () => {
        const db = ctx.loadDb();
        const { admin } = ctx.requireAdmin(db, payload.token, ['SUPER_ADMIN', 'ADMIN']);
        const disputeId = String(payload.Dispute_ID || '').trim();
        if (!disputeId) return ctx.err('Dispute_ID is required.');
        if (!Array.isArray(db.Fine_Disputes)) db.Fine_Disputes = [];
        const dispute = db.Fine_Disputes.find((d: Record<string, any>) => d.Dispute_ID === disputeId);
        if (!dispute) return ctx.err('Fine dispute record not found.');

        const nextStatus = normalizeDisputeStatus(payload.Status) as FineDisputeStatus;
        if (!FINE_DISPUTE_STATUSES.includes(nextStatus)) {
          return ctx.err('Invalid dispute status.');
        }
        const adminReply = String(payload.Admin_Reply ?? dispute.Admin_Reply ?? '').trim();
        const internalNotes = String(payload.Internal_Notes ?? dispute.Internal_Notes ?? '').trim();
        const actor = String(admin.AdminEmail || admin.AdminID);
        const ts = ctx.nowDubai();

        dispute.Status = nextStatus;
        dispute.Admin_Reply = adminReply;
        dispute.Internal_Notes = internalNotes;
        dispute.Reviewed_By = actor;
        dispute.Reviewed_At = ts;
        dispute.updated_at = ts;
        dispute.updated_by = actor;
        dispute.Status_History_JSON = appendDisputeHistory(dispute.Status_History_JSON, {
          status: nextStatus,
          by: actor,
          at: ts,
          note: adminReply || `Status updated to ${nextStatus}`,
        });

        const fine = (db.Fine_Records || []).find((f: Record<string, any>) => f.Fine_ID === dispute.Fine_ID);
        if (fine) {
          fine.Dispute_Status = mapDisputeStatusToFineStatus(nextStatus);
          if (adminReply) fine.Admin_Remarks = adminReply;
          fine.Updated_At = ts;
          appendFineAudit(db, {
            fineId: String(fine.Fine_ID),
            fineNumber: String(fine.Fine_Number || ''),
            action: `DISPUTE_${nextStatus.toUpperCase().replace(/\s+/g, '_')}`,
            performedBy: actor,
            details: `${disputeId}: ${adminReply || nextStatus}`,
            ts,
          });
        }

        ctx.addNotification(
          db,
          String(dispute.Rider_ID),
          `Dispute Update (${nextStatus}) · ${dispute.Fine_Number}`,
          adminReply
            ? `Your fine dispute (${disputeId}) is now ${nextStatus}. Admin reply: ${adminReply}`
            : `Your fine dispute (${disputeId}) status has been updated to ${nextStatus}.`,
          'FINE_DISPUTE_UPDATE'
        );

        ctx.saveDb(db);
        ctx.triggerSync();
        return ctx.ok(`Dispute ${disputeId} updated to ${nextStatus} and rider notified.`, {
          dispute: {
            ...dispute,
            Status_History: parseDisputeHistory(dispute.Status_History_JSON),
          },
          fine,
        });
      });
    }

    default:
      return null;
  }
}
