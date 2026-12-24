import type { FledxDatabase } from './fledxEngine.ts';

export type FirestoreCollectionKey =
  | 'riders'
  | 'bikes'
  | 'mechanics'
  | 'assignments'
  | 'handovers'
  | 'receivings'
  | 'documents'
  | 'mulkiya'
  | 'oil_changes'
  | 'admins'
  | 'registration_requests'
  | 'activity_logs'
  | 'deleted_records'
  | 'system_config';

export interface ExportedCollectionBundle {
  exportedAt: string;
  sourceSystem: 'LEGACY_JSON';
  collections: Record<FirestoreCollectionKey, Array<{ id: string; data: Record<string, unknown> }>>;
  counts: Record<FirestoreCollectionKey, number>;
  totalRecords: number;
  relationshipWarnings: string[];
}

function cleanId(raw: unknown, prefix: string, index: number): string {
  const s = String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 64);
  return s || `${prefix}_${index + 1}`;
}

function clip(raw: unknown, maxLen: number): string {
  const s = String(raw ?? '').trim();
  return s.length > maxLen ? s.slice(0, maxLen) : s;
}

function num(raw: unknown, fallback = 0): number {
  const n = Number(raw);
  return Number.isFinite(n) ? n : fallback;
}

function bool(raw: unknown): boolean {
  if (typeof raw === 'boolean') return raw;
  const s = String(raw || '').trim().toUpperCase();
  return s === 'TRUE' || s === 'YES' || s === '1';
}

function oneOf<T extends string>(raw: unknown, allowed: readonly T[], fallback: T): T {
  const s = String(raw || '').trim().toUpperCase() as T;
  return allowed.includes(s) ? s : fallback;
}

function dedupe<T extends { id: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of items) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    out.push(item);
  }
  return out;
}

/**
 * Exports sanitized, secret-free records mapped strictly to firebase-blueprint.json
 * schemas for safe, idempotent migration to Firebase Cloud Firestore.
 * Strips PINHash, PasswordHash, Session tokens, and raw base64 blobs.
 */
export function buildSanitizedFirestoreExport(db: Partial<FledxDatabase>): ExportedCollectionBundle {
  const anyDb = db as Record<string, Array<Record<string, unknown>> | undefined>;
  const warnings: string[] = [];

  const riders = dedupe(
    (anyDb.Riders || []).map((r, i) => {
      const id = cleanId(r.RiderID, 'RDR', i);
      return {
        id,
        data: {
          riderId: id,
          fullName: clip(r.FullName || id, 140),
          mobile: clip(r.Mobile, 40),
          email: clip(r.Email, 180),
          ownerUid: clip(r.OwnerUID || '', 128),
          project: clip(r.Project, 100),
          bikeBrand: clip(r.BikeBrand, 80),
          bikeOwner: clip(r.BikeOwner, 120),
          workLocation: clip(r.WorkLocation, 120),
          status: oneOf(r.Status, ['PENDING', 'ACTIVE', 'APPROVED', 'SUSPENDED', 'INACTIVE', 'REJECTED'], 'ACTIVE'),
          profilePhotoFileId: clip(r.ProfilePhotoFileID, 160),
          profileLocked: bool(r.ProfileLocked),
          isDeleted: bool(r.Is_Deleted),
          sourceSystem: 'LEGACY_MIGRATION',
          version: Math.max(1, num(r.Version, 1)),
        },
      };
    })
  );

  const bikes = dedupe(
    (anyDb.Bikes || []).map((b, i) => {
      const id = cleanId(b.BikeID, 'BIKE', i);
      return {
        id,
        data: {
          bikeId: id,
          bikeBrand: clip(b.BikeBrand, 80),
          bikeModel: clip(b.BikeModel, 80),
          registrationNumber: clip(b.RegistrationNumber || id, 40),
          chassisNumber: clip(b.ChassisNumber, 80),
          engineNumber: clip(b.EngineNumber, 80),
          currentKm: num(b.CurrentKM, 0),
          bikeStatus: oneOf(b.BikeStatus, ['AVAILABLE', 'ASSIGNED', 'PARKING', 'MAINTENANCE', 'DAMAGED', 'INACTIVE'], 'AVAILABLE'),
          bikeOwner: clip(b.BikeOwner, 120),
          workLocation: clip(b.WorkLocation, 120),
          parkingLocation: clip(b.ParkingLocation, 120),
          mulkiyaFileId: clip(b.MulkiyaFileID, 160),
          mulkiyaExpiry: clip(b.MulkiyaExpiry, 40),
          assignedRiderId: clip(b.AssignedRiderID, 64),
          isDeleted: bool(b.Is_Deleted),
          sourceSystem: 'LEGACY_MIGRATION',
          version: Math.max(1, num(b.Version, 1)),
        },
      };
    })
  );

  const riderIds = new Set(riders.map((r) => r.id));
  const bikeIds = new Set(bikes.map((b) => b.id));

  const mechanics = dedupe(
    (anyDb.Mechanics || []).map((m, i) => {
      const id = cleanId(m.MechanicID, 'MECH', i);
      return {
        id,
        data: {
          mechanicId: id,
          fullName: clip(m.FullName || id, 140),
          mobile: clip(m.Mobile, 40),
          email: clip(m.Email, 180),
          ownerUid: clip(m.OwnerUID || '', 128),
          workshop: clip(m.Workshop, 120),
          specialization: clip(m.Specialization, 120),
          role: clip(m.Role, 60),
          status: oneOf(m.Status, ['PENDING', 'APPROVED', 'SUSPENDED', 'INACTIVE'], 'APPROVED'),
          isActive: String(m.IsActive || 'TRUE').toUpperCase() !== 'FALSE',
          isDeleted: bool(m.Is_Deleted),
          version: Math.max(1, num(m.Version, 1)),
        },
      };
    })
  );

  const assignments = dedupe(
    (anyDb.Live_Assigned_Bikes || []).map((a, i) => {
      const id = cleanId(a.AssignmentID, 'ASN', i);
      const riderId = cleanId(a.RiderID, 'RDR', i);
      const bikeId = cleanId(a.BikeID, 'BIKE', i);
      if (!riderIds.has(riderId)) warnings.push(`Assignment ${id} references missing rider ${riderId}`);
      if (!bikeIds.has(bikeId)) warnings.push(`Assignment ${id} references missing bike ${bikeId}`);
      return {
        id,
        data: {
          assignmentId: id,
          riderId,
          riderName: clip(a.RiderName, 140),
          ownerUid: clip(a.OwnerUID || '', 128),
          bikeId,
          bikeBrand: clip(a.BikeBrand, 80),
          registrationNumber: clip(a.RegistrationNumber, 40),
          workLocation: clip(a.WorkLocation, 120),
          assignedDate: clip(a.AssignedDate, 40),
          assignmentStatus: oneOf(a.AssignmentStatus, ['ACTIVE', 'INACTIVE', 'RETURNED'], 'ACTIVE'),
          version: Math.max(1, num(a.Version, 1)),
        },
      };
    })
  );

  const handovers = dedupe(
    (anyDb.Handover || []).map((h, i) => {
      const id = cleanId(h.HandoverID, 'HND', i);
      return {
        id,
        data: {
          handoverId: id,
          riderId: cleanId(h.RiderID, 'RDR', i),
          riderName: clip(h.RiderName, 140),
          bikeId: cleanId(h.BikeID, 'BIKE', i),
          registrationNumber: clip(h.RegistrationNumber, 40),
          project: clip(h.Project, 100),
          workLocation: clip(h.WorkLocation, 120),
          mulkiyaGiven: clip(h.MulkiyaGiven, 40),
          helmetGiven: clip(h.HelmetGiven, 40),
          bikePhotoFileId: clip(h.BikePhotoFileID, 160),
          handoverDate: clip(h.HandoverDate, 40),
          handoverTime: clip(h.HandoverTime, 20),
          remarks: clip(h.Remarks, 500),
          adminEmail: clip(h.AdminEmail, 180),
          version: 1,
        },
      };
    })
  );

  const receivings = dedupe(
    (anyDb.Receiving || []).map((r, i) => {
      const id = cleanId(r.ReceivingID, 'RCV', i);
      return {
        id,
        data: {
          receivingId: id,
          riderId: cleanId(r.RiderID, 'RDR', i),
          riderName: clip(r.RiderName, 140),
          bikeId: cleanId(r.BikeID, 'BIKE', i),
          registrationNumber: clip(r.RegistrationNumber, 40),
          receivingDate: clip(r.ReceivingDate, 40),
          receivingTime: clip(r.ReceivingTime, 20),
          bikeCondition: clip(r.BikeCondition, 120),
          nextBikeStatus: clip(r.NextBikeStatus, 40),
          parkingLocation: clip(r.ParkingLocation, 120),
          photoFileIds: clip(r.PhotoFileIDs, 600),
          penaltyProposed: bool(r.PenaltyProposed),
          penaltyAmount: num(r.PenaltyAmount, 0),
          remarks: clip(r.Remarks, 500),
          adminEmail: clip(r.AdminEmail, 180),
          version: 1,
        },
      };
    })
  );

  const documents = dedupe(
    (anyDb.Documents || []).map((d, i) => {
      const id = cleanId(d.DocumentID, 'DOC', i);
      return {
        id,
        data: {
          documentId: id,
          riderId: clip(d.RiderID, 64),
          ownerUid: clip(d.OwnerUID || '', 128),
          bikeId: clip(d.BikeID, 64),
          documentType: clip(d.DocumentType || 'DOCUMENT', 80),
          driveFileId: clip(d.DriveFileID, 160),
          fileName: clip(d.FileName, 220),
          uploadDate: clip(d.UploadDate, 40),
          expiryDate: clip(d.ExpiryDate, 40),
          reviewStatus: oneOf(d.ReviewStatus, ['PENDING', 'APPROVED', 'REJECTED', 'EXPIRED'], 'PENDING'),
          adminRemarks: clip(d.AdminRemarks, 500),
          reviewedBy: clip(d.ReviewedBy, 180),
          isDeleted: bool(d.Is_Deleted),
          version: 1,
        },
      };
    })
  );

  const mulkiya = dedupe(
    (anyDb.Bikes || []).map((b, i) => {
      const bikeId = cleanId(b.BikeID, 'BIKE', i);
      const id = `MULK_${bikeId}`;
      const expiry = clip(b.MulkiyaExpiry, 40);
      const fileId = clip(b.MulkiyaFileID, 160);
      let status: 'VALID' | 'EXPIRING_SOON' | 'EXPIRED' | 'NOT_UPLOADED' = 'NOT_UPLOADED';
      if (fileId || expiry) {
        if (expiry) {
          const days = Math.floor((Date.parse(expiry) - Date.now()) / 86_400_000);
          status = Number.isNaN(days) ? 'VALID' : days < 0 ? 'EXPIRED' : days <= 30 ? 'EXPIRING_SOON' : 'VALID';
        } else {
          status = 'VALID';
        }
      }
      return {
        id,
        data: {
          mulkiyaId: id,
          bikeId,
          registrationNumber: clip(b.RegistrationNumber, 40),
          driveFileId: fileId,
          expiryDate: expiry,
          mulkiyaStatus: status,
          isDeleted: bool(b.Is_Deleted),
          version: 1,
        },
      };
    })
  );

  const oil_changes = dedupe(
    (anyDb.Oil_Change || []).map((o, i) => {
      const id = cleanId(o.RequestID || o.Request_ID, 'OIL', i);
      return {
        id,
        data: {
          oilChangeId: id,
          riderId: clip(o.RiderID || o.Rider_ID, 64),
          riderName: clip(o.RiderName || o.Rider_Name, 140),
          ownerUid: clip(o.OwnerUID || '', 128),
          bikeId: clip(o.BikeID || o.Bike_ID, 64),
          registrationNumber: clip(o.RegistrationNumber || o.Registration_Number, 40),
          mechanicId: clip(o.Mechanic_ID || o.MechanicID, 64),
          submittedKm: num(o.SubmittedKM ?? o.Submitted_Current_KM, 0),
          actualServiceKm: num(o.Actual_Service_KM ?? o.SubmittedKM, 0),
          workflowStatus: clip(o.Workflow_Status || o.RequestStatus || 'PENDING', 60),
          requestDate: clip(o.RequestDate || o.Request_Date, 40),
          invoiceNumber: clip(o.InvoiceNumber, 80),
          invoiceDriveFileId: clip(o.InvoiceDriveFileID || o.Invoice_Drive_File_ID, 160),
          remarks: clip(o.AdminRemarks || o.Service_Remarks, 500),
          version: 1,
        },
      };
    })
  );

  // Admins must be keyed by Firebase Auth UID at sign-in; legacy admin records are exported safely without password/PIN hashes
  const admins = dedupe(
    (anyDb.Admin_Users || []).map((a, i) => {
      const adminId = cleanId(a.AdminID, 'ADM', i);
      const id = cleanId(a.FirebaseUID || `legacy_${adminId}`, 'ADM', i);
      const active = String(a.IsActive || 'TRUE').toUpperCase() !== 'FALSE';
      return {
        id,
        data: {
          adminId,
          uid: id,
          email: clip(a.AdminEmail || `admin-${i + 1}@fledx.ae`, 180),
          displayName: clip(a.AdminName || adminId, 120),
          role: oneOf(a.Role, ['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'VIEWER'], 'ADMIN'),
          status: active ? 'APPROVED' : 'SUSPENDED',
          driveAccessStatus: 'NONE',
          sheetAccessStatus: 'NONE',
          approvedBy: 'LEGACY_MIGRATION',
          version: 1,
        },
      };
    })
  );

  const registration_requests = dedupe(
    (anyDb.Requests || []).map((r, i) => {
      const id = cleanId(r.RequestID, 'REQ', i);
      return {
        id,
        data: {
          requestId: id,
          requesterUid: cleanId(r.RequesterUID || `legacy_${r.RiderID || id}`, 'USR', i),
          requestType: oneOf(r.RequestType, ['ADMIN_GMAIL', 'RIDER', 'MECHANIC', 'DOCUMENT_CHANGE', 'GENERAL'], 'GENERAL'),
          fullName: clip(r.RiderName || r.FullName || id, 140),
          email: clip(r.Email, 180),
          mobile: clip(r.Mobile, 40),
          requestedRole: 'RIDER',
          status: oneOf(r.Status, ['PENDING', 'APPROVED', 'REJECTED'], 'PENDING'),
          notes: clip(r.Message || r.Description || r.Remarks, 500),
          reviewedBy: clip(r.ReviewedBy, 180),
          version: 1,
        },
      };
    })
  );

  // Keep latest 100 activity logs to respect Firestore write quotas on initial migration
  const activity_logs = dedupe(
    (anyDb.Activity_Logs || []).slice(-100).map((l, i) => {
      const id = cleanId(l.LogID, 'LOG', i);
      return {
        id,
        data: {
          logId: id,
          userType: clip(l.UserType, 40),
          userId: clip(l.UserID, 80),
          action: clip(l.Action || 'ACTIVITY', 100),
          description: clip(l.Description, 1000),
          timestampText: clip(l.Timestamp, 60),
        },
      };
    })
  );

  const deleted_records = dedupe(
    (anyDb.Sync_Deletions || []).map((d, i) => {
      const id = cleanId(d.Deletion_ID, 'DEL', i);
      let snapshot: Record<string, unknown> = {};
      if (typeof d.Snapshot_JSON === 'string' && d.Snapshot_JSON.trim()) {
        try {
          const parsed = JSON.parse(d.Snapshot_JSON);
          if (parsed && typeof parsed === 'object') {
            snapshot = Object.fromEntries(
              Object.entries(parsed as Record<string, unknown>).filter(
                ([k]) => !/hash|pin|password|token|secret/i.test(k)
              )
            );
          }
        } catch {
          snapshot = {};
        }
      }
      return {
        id,
        data: {
          deletionId: id,
          collectionName: clip(d.Module_Name || d.Sheet_Tab || 'unknown', 80),
          recordId: clip(d.Record_ID || id, 80),
          deletedBy: clip(d.Deleted_By, 180),
          reason: clip(d.Reason, 500),
          restored: Boolean(d.Restored_At),
          restoredBy: clip(d.Restored_By, 180),
          propagatedToSheets: bool(d.Propagated_To_Sheets),
          snapshot,
          version: 1,
        },
      };
    })
  );

  const system_config = dedupe(
    (anyDb.Settings || []).map((s, i) => {
      const id = cleanId(s.SettingKey, 'CFG', i);
      return {
        id,
        data: {
          configId: id,
          settingKey: clip(s.SettingKey, 120),
          settingValue: clip(s.SettingValue, 1000),
          description: clip(s.Description, 500),
          primaryDatabase: 'LEGACY_JSON',
          version: 1,
        },
      };
    })
  );

  const collections: Record<FirestoreCollectionKey, Array<{ id: string; data: Record<string, unknown> }>> = {
    riders,
    bikes,
    mechanics,
    assignments,
    handovers,
    receivings,
    documents,
    mulkiya,
    oil_changes,
    admins,
    registration_requests,
    activity_logs,
    deleted_records,
    system_config,
  };

  const counts = Object.fromEntries(
    Object.entries(collections).map(([k, arr]) => [k, arr.length])
  ) as Record<FirestoreCollectionKey, number>;

  const totalRecords = Object.values(counts).reduce((sum, n) => sum + n, 0);

  return {
    exportedAt: new Date().toISOString(),
    sourceSystem: 'LEGACY_JSON',
    collections,
    counts,
    totalRecords,
    relationshipWarnings: warnings,
  };
}
