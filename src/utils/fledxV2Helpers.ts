export type FineDisputeStatus =
  | 'Pending'
  | 'Under Review'
  | 'Approved'
  | 'Rejected'
  | 'Resolved';

export const FINE_DISPUTE_STATUSES: FineDisputeStatus[] = [
  'Pending',
  'Under Review',
  'Approved',
  'Rejected',
  'Resolved',
];

export const BIKE_DAMAGE_SEVERITIES = ['Minor', 'Moderate', 'Major', 'Critical'] as const;
export type BikeDamageSeverity = (typeof BIKE_DAMAGE_SEVERITIES)[number];

export interface DisputeStatusHistoryEntry {
  status: FineDisputeStatus;
  by: string;
  at: string;
  note: string;
}

export function normalizeDisputeStatus(raw: unknown): FineDisputeStatus {
  const s = String(raw || '').trim().toLowerCase();
  if (s === 'under review' || s === 'under_review' || s === 'in review') return 'Under Review';
  if (s === 'approved' || s === 'accepted') return 'Approved';
  if (s === 'rejected' || s === 'declined') return 'Rejected';
  if (s === 'resolved' || s === 'closed') return 'Resolved';
  return 'Pending';
}

export function parseDisputeHistory(raw: unknown): DisputeStatusHistoryEntry[] {
  if (Array.isArray(raw)) return raw as DisputeStatusHistoryEntry[];
  if (typeof raw !== 'string' || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as DisputeStatusHistoryEntry[]) : [];
  } catch {
    return [];
  }
}

export function appendDisputeHistory(
  existingJson: unknown,
  entry: DisputeStatusHistoryEntry
): string {
  const list = parseDisputeHistory(existingJson);
  list.push(entry);
  return JSON.stringify(list);
}

export function mapDisputeStatusToFineStatus(status: FineDisputeStatus): string {
  switch (status) {
    case 'Pending':
      return 'DISPUTED';
    case 'Under Review':
      return 'UNDER_REVIEW';
    case 'Approved':
      return 'DISPUTE_APPROVED';
    case 'Rejected':
      return 'DISPUTE_REJECTED';
    case 'Resolved':
      return 'RESOLVED';
  }
}

export interface BikeHistoryEventInput {
  historyId: string;
  bikeId: string;
  registrationNumber: string;
  eventType:
    | 'BIKE_ENTRY'
    | 'ASSIGNMENT'
    | 'HANDOVER'
    | 'RECEIVING'
    | 'RETURN'
    | 'PARKING_TRANSFER'
    | 'DAMAGE_REPORT'
    | 'REPAIR_REQUEST'
    | 'REPAIR_UPDATE'
    | 'INSPECTION'
    | 'OIL_CHANGE'
    | 'STATUS_CHANGE';
  eventDate: string;
  referenceId?: string;
  riderId?: string;
  riderName?: string;
  mechanicId?: string;
  mechanicName?: string;
  fromLocation?: string;
  toLocation?: string;
  fromStatus?: string;
  toStatus?: string;
  odometerKm?: number | string;
  summary: string;
  details?: string;
  photoFileIds?: string[] | string;
  actor: string;
  timestamp: string;
}

export function buildBikeHistoryEntry(input: BikeHistoryEventInput): Record<string, unknown> {
  const photos = Array.isArray(input.photoFileIds)
    ? input.photoFileIds.filter(Boolean).join(',')
    : String(input.photoFileIds || '');
  return {
    History_ID: input.historyId,
    BikeID: input.bikeId,
    RegistrationNumber: input.registrationNumber,
    Event_Type: input.eventType,
    Event_Date: input.eventDate,
    Reference_ID: input.referenceId || '',
    RiderID: input.riderId || '',
    RiderName: input.riderName || '',
    Mechanic_ID: input.mechanicId || '',
    Mechanic_Name: input.mechanicName || '',
    From_Location: input.fromLocation || '',
    To_Location: input.toLocation || '',
    From_Status: input.fromStatus || '',
    To_Status: input.toStatus || '',
    Odometer_KM: input.odometerKm !== undefined && input.odometerKm !== '' ? Number(input.odometerKm) : '',
    Summary: input.summary,
    Details: input.details || '',
    PhotoFileIDs: photos,
    created_at: input.timestamp,
    updated_at: input.timestamp,
    updated_by: input.actor,
  };
}

export interface CompleteBikeInventoryFilters {
  search?: string;
  bikeNumber?: string;
  rider?: string;
  riderId?: string;
  location?: string;
  parking?: string;
  project?: string;
  brand?: string;
  owner?: string;
  bikeStatus?: string;
  damageStatus?: string;
  mechanic?: string;
}

export interface CompleteBikeInventoryItem {
  BikeID: string;
  RegistrationNumber: string;
  BikeBrand: string;
  BikeModel: string;
  BikeOwner: string;
  WorkLocation: string;
  ParkingLocation: string;
  CurrentKM: number;
  BikeStatus: string;
  CurrentRiderID: string;
  CurrentRiderName: string;
  CurrentRiderMobile: string;
  Project: string;
  DamageStatus: 'NONE' | 'OPEN_DAMAGE' | 'RESOLVED';
  DamageCount: number;
  LatestDamageDetails: string;
  CurrentMechanicID: string;
  CurrentMechanicName: string;
  CurrentRepairWork: string;
  LastServiceDate: string;
  LastServiceKM: number | null;
  MulkiyaExpiry: string;
  MulkiyaStatus: string;
  HistoryCount: number;
  HandoverCount: number;
  ReceivingCount: number;
  RepairCount: number;
  TransferCount: number;
  History: Array<Record<string, unknown>>;
  Handovers: Array<Record<string, unknown>>;
  Receivings: Array<Record<string, unknown>>;
  Damages: Array<Record<string, unknown>>;
  Repairs: Array<Record<string, unknown>>;
  Transfers: Array<Record<string, unknown>>;
  Inspections: Array<Record<string, unknown>>;
  OilChanges: Array<Record<string, unknown>>;
}

function isActiveRecord(r: Record<string, unknown>): boolean {
  return String(r.Is_Deleted || '').trim().toUpperCase() !== 'TRUE';
}

function norm(val: unknown): string {
  return String(val || '').trim().toUpperCase();
}

export function buildCompleteBikeInventory(db: Record<string, any>): CompleteBikeInventoryItem[] {
  const bikes = ((db.Bikes || []) as Array<Record<string, unknown>>).filter(isActiveRecord);
  const riders = ((db.Riders || []) as Array<Record<string, unknown>>).filter(isActiveRecord);
  const mechanics = ((db.Mechanics || []) as Array<Record<string, unknown>>).filter(isActiveRecord);
  const activeAssignments = ((db.Live_Assigned_Bikes || []) as Array<Record<string, unknown>>).filter(
    (a) => isActiveRecord(a) && norm(a.AssignmentStatus) === 'ACTIVE'
  );
  const handovers = ((db.Handover || []) as Array<Record<string, unknown>>).filter(isActiveRecord);
  const receivings = ((db.Receiving || []) as Array<Record<string, unknown>>).filter(isActiveRecord);
  const damages = ((db.Bike_Damage || []) as Array<Record<string, unknown>>).filter(isActiveRecord);
  const transfers = ((db.Parking_Transfers || []) as Array<Record<string, unknown>>).filter(isActiveRecord);
  const repairs = ((db.Repair_Requests || []) as Array<Record<string, unknown>>).filter(isActiveRecord);
  const repairHistory = ((db.Repair_History || []) as Array<Record<string, unknown>>).filter(isActiveRecord);
  const mechJobs = ((db.Mechanic_Jobs || []) as Array<Record<string, unknown>>).filter(isActiveRecord);
  const inspections = ((db.Bike_Inspections || []) as Array<Record<string, unknown>>).filter(isActiveRecord);
  const oilChanges = ((db.Oil_Change || []) as Array<Record<string, unknown>>).filter(isActiveRecord);
  const unifiedHistory = ((db.Bike_History || []) as Array<Record<string, unknown>>).filter(isActiveRecord);

  const riderById = new Map<string, Record<string, unknown>>();
  for (const r of riders) {
    const id = norm(r.RiderID);
    if (id) riderById.set(id, r);
  }
  const mechById = new Map<string, Record<string, unknown>>();
  for (const m of mechanics) {
    const id = norm(m.MechanicID);
    if (id) mechById.set(id, m);
  }

  return bikes.map((bike) => {
    const bikeId = norm(bike.BikeID);
    const reg = String(bike.RegistrationNumber || '').trim();
    const regNorm = norm(reg);

    const matchesBike = (row: Record<string, unknown>): boolean => {
      const rid = norm(row.BikeID || row.Bike_ID);
      const rplate = norm(row.RegistrationNumber || row.BikeNumber || row.Plate_Number);
      return (bikeId !== '' && rid === bikeId) || (regNorm !== '' && rplate === regNorm);
    };

    const activeAsn = activeAssignments.find(matchesBike);
    const riderId = activeAsn ? norm(activeAsn.RiderID) : '';
    const rider = riderId ? riderById.get(riderId) : undefined;

    const bikeHandovers = handovers
      .filter(matchesBike)
      .sort((a, b) => String(b.HandoverDate || b.CreatedAt || '').localeCompare(String(a.HandoverDate || a.CreatedAt || '')));
    const bikeReceivings = receivings
      .filter(matchesBike)
      .sort((a, b) => String(b.ReceivingDate || b.CreatedAt || '').localeCompare(String(a.ReceivingDate || a.CreatedAt || '')));
    const bikeDamages = damages
      .filter(matchesBike)
      .sort((a, b) => String(b.Damage_Date || b.created_at || '').localeCompare(String(a.Damage_Date || a.created_at || '')));
    const bikeTransfers = transfers
      .filter(matchesBike)
      .sort((a, b) => String(b.Transfer_Date || b.created_at || '').localeCompare(String(a.Transfer_Date || a.created_at || '')));
    const bikeInspections = inspections
      .filter(matchesBike)
      .sort((a, b) => String(b.InspectionDate || b.CreatedAt || '').localeCompare(String(a.InspectionDate || a.CreatedAt || '')));
    const bikeOil = oilChanges
      .filter(matchesBike)
      .sort((a, b) => String(b.Service_Completion_Date || b.Request_Date || b.CreatedAt || '').localeCompare(String(a.Service_Completion_Date || a.Request_Date || a.CreatedAt || '')));

    const bikeRepairs: Array<Record<string, unknown>> = [
      ...repairHistory.filter(matchesBike),
      ...repairs.filter(matchesBike),
      ...mechJobs.filter(matchesBike),
    ].sort((a, b) =>
      String(b.Repair_Date || b.created_at || b.CreatedAt || b.AssignedDate || '').localeCompare(
        String(a.Repair_Date || a.created_at || a.CreatedAt || a.AssignedDate || '')
      )
    );

    const activeJob = mechJobs.find(
      (j) => matchesBike(j) && ['ASSIGNED', 'ACCEPTED', 'IN_PROGRESS', 'PENDING'].includes(norm(j.Status || j.JobStatus))
    );
    const activeRepairReq = repairs.find(
      (rr) => matchesBike(rr) && ['PENDING_ADMIN_APPROVAL', 'APPROVED', 'IN_PROGRESS'].includes(norm(rr.Workflow_Status))
    );
    const currentMechId = norm(
      activeJob?.MechanicID || activeJob?.Mechanic_ID || activeRepairReq?.Assigned_Mechanic_ID || ''
    );
    const currentMech = currentMechId ? mechById.get(currentMechId) : undefined;

    const openDamages = bikeDamages.filter((d) => !['RESOLVED', 'CLOSED', 'FIXED'].includes(norm(d.Status)));
    const damageStatus: 'NONE' | 'OPEN_DAMAGE' | 'RESOLVED' =
      openDamages.length > 0 ? 'OPEN_DAMAGE' : bikeDamages.length > 0 ? 'RESOLVED' : 'NONE';
    const latestDamage = openDamages[0] || bikeDamages[0];
    const latestDamageDetails = latestDamage
      ? [latestDamage.Severity, latestDamage.Damage_Areas, latestDamage.Description].filter(Boolean).join(' · ')
      : '';

    const completedOil = bikeOil.find((o) => norm(o.Workflow_Status || o.RequestStatus) === 'COMPLETED');
    const lastServiceDate = String(
      completedOil?.Service_Completion_Date || bikeInspections[0]?.InspectionDate || bikeRepairs[0]?.Repair_Date || ''
    );
    const lastServiceKmVal = completedOil?.Actual_Service_KM ?? completedOil?.Submitted_Current_KM;
    const lastServiceKm = lastServiceKmVal !== undefined && lastServiceKmVal !== '' ? Number(lastServiceKmVal) : null;

    const bikeHistoryEvents = unifiedHistory
      .filter(matchesBike)
      .sort((a, b) => String(b.Event_Date || b.created_at || '').localeCompare(String(a.Event_Date || a.created_at || '')));

    const combinedHistory: Array<Record<string, unknown>> =
      bikeHistoryEvents.length > 0
        ? bikeHistoryEvents
        : [
            ...bikeHandovers.map((h) => ({
              History_ID: String(h.HandoverID || ''),
              Event_Type: 'HANDOVER',
              Event_Date: String(h.HandoverDate || h.CreatedAt || ''),
              RiderID: String(h.RiderID || ''),
              RiderName: String(h.RiderName || ''),
              To_Location: String(h.WorkLocation || ''),
              Summary: `Handed over to ${h.RiderName || h.RiderID}`,
            })),
            ...bikeReceivings.map((r) => ({
              History_ID: String(r.ReceivingID || ''),
              Event_Type: 'RECEIVING',
              Event_Date: String(r.ReceivingDate || r.CreatedAt || ''),
              RiderID: String(r.RiderID || ''),
              RiderName: String(r.RiderName || ''),
              To_Location: String(r.ParkingLocation || ''),
              To_Status: String(r.NextBikeStatus || ''),
              Summary: `Received from ${r.RiderName || r.RiderID} -> ${r.NextBikeStatus || ''}`,
            })),
            ...bikeTransfers.map((t) => ({
              History_ID: String(t.Transfer_ID || ''),
              Event_Type: 'PARKING_TRANSFER',
              Event_Date: String(t.Transfer_Date || t.created_at || ''),
              From_Location: String(t.From_Parking || t.From_Location || ''),
              To_Location: String(t.To_Parking || t.To_Location || ''),
              Summary: `Parking transfer: ${t.From_Parking || '—'} → ${t.To_Parking || '—'}`,
            })),
            ...bikeDamages.map((d) => ({
              History_ID: String(d.Damage_ID || ''),
              Event_Type: 'DAMAGE_REPORT',
              Event_Date: String(d.Damage_Date || d.created_at || ''),
              Summary: `Damage (${d.Severity || 'Report'}): ${d.Damage_Areas || d.Description || ''}`,
            })),
            ...bikeRepairs.map((rp) => ({
              History_ID: String(rp.Repair_History_ID || rp.JobID || rp.Repair_Req_ID || ''),
              Event_Type: 'REPAIR_UPDATE',
              Event_Date: String(rp.Repair_Date || rp.AssignedDate || rp.CreatedAt || ''),
              Mechanic_ID: String(rp.Mechanic_ID || rp.MechanicID || ''),
              Mechanic_Name: String(rp.Mechanic_Name || rp.MechanicName || ''),
              Summary: String(rp.Work_Summary || rp.IssueSummary || rp.Issue_Description || rp.Description || 'Repair record'),
            })),
          ].sort((a, b) => String(b.Event_Date || '').localeCompare(String(a.Event_Date || '')));

    const project = String(
      rider?.Project || bikeHandovers[0]?.Project || ''
    );

    return {
      BikeID: String(bike.BikeID || ''),
      RegistrationNumber: reg,
      BikeBrand: String(bike.BikeBrand || ''),
      BikeModel: String(bike.BikeModel || ''),
      BikeOwner: String(bike.BikeOwner || ''),
      WorkLocation: String(bike.WorkLocation || ''),
      ParkingLocation: String(bike.ParkingLocation || ''),
      CurrentKM: Number(bike.CurrentKM || 0),
      BikeStatus: String(bike.BikeStatus || 'AVAILABLE'),
      CurrentRiderID: String(activeAsn?.RiderID || ''),
      CurrentRiderName: String(rider?.FullName || activeAsn?.RiderName || ''),
      CurrentRiderMobile: String(rider?.Mobile || ''),
      Project: project,
      DamageStatus: damageStatus,
      DamageCount: openDamages.length,
      LatestDamageDetails: latestDamageDetails,
      CurrentMechanicID: currentMechId,
      CurrentMechanicName: String(currentMech?.FullName || activeJob?.MechanicName || ''),
      CurrentRepairWork: String(
        activeJob?.IssueSummary || activeRepairReq?.Issue_Description || activeRepairReq?.Description || ''
      ),
      LastServiceDate: lastServiceDate,
      LastServiceKM: lastServiceKm,
      MulkiyaExpiry: String(bike.MulkiyaExpiry || bike.Mulkiya_Expiry_Date || ''),
      MulkiyaStatus: String(bike.Mulkiya_Status || ''),
      HistoryCount: combinedHistory.length,
      HandoverCount: bikeHandovers.length,
      ReceivingCount: bikeReceivings.length,
      RepairCount: bikeRepairs.length,
      TransferCount: bikeTransfers.length,
      History: combinedHistory,
      Handovers: bikeHandovers,
      Receivings: bikeReceivings,
      Damages: bikeDamages,
      Repairs: bikeRepairs,
      Transfers: bikeTransfers,
      Inspections: bikeInspections,
      OilChanges: bikeOil,
    };
  });
}

export function filterCompleteBikeInventory(
  items: CompleteBikeInventoryItem[],
  filters: CompleteBikeInventoryFilters
): CompleteBikeInventoryItem[] {
  const lc = (v: unknown) => String(v || '').trim().toLowerCase();
  const q = lc(filters.search);
  const fBikeNum = lc(filters.bikeNumber);
  const fRider = lc(filters.rider);
  const fRiderId = lc(filters.riderId);
  const fLocation = lc(filters.location);
  const fParking = lc(filters.parking);
  const fProject = lc(filters.project);
  const fBrand = lc(filters.brand);
  const fOwner = lc(filters.owner);
  const fStatus = lc(filters.bikeStatus);
  const fDamage = lc(filters.damageStatus);
  const fMech = lc(filters.mechanic);

  return items.filter((item) => {
    if (fBikeNum && !lc(item.RegistrationNumber).includes(fBikeNum) && !lc(item.BikeID).includes(fBikeNum)) {
      return false;
    }
    if (fRider && !lc(item.CurrentRiderName).includes(fRider) && !lc(item.CurrentRiderID).includes(fRider)) {
      return false;
    }
    if (fRiderId && !lc(item.CurrentRiderID).includes(fRiderId)) return false;
    if (fLocation && fLocation !== 'all' && lc(item.WorkLocation) !== fLocation) return false;
    if (fParking && fParking !== 'all' && lc(item.ParkingLocation) !== fParking) return false;
    if (fProject && fProject !== 'all' && lc(item.Project) !== fProject) return false;
    if (fBrand && fBrand !== 'all' && lc(item.BikeBrand) !== fBrand) return false;
    if (fOwner && fOwner !== 'all' && lc(item.BikeOwner) !== fOwner) return false;
    if (fStatus && fStatus !== 'all' && lc(item.BikeStatus) !== fStatus) return false;
    if (fDamage && fDamage !== 'all' && lc(item.DamageStatus) !== fDamage) return false;
    if (fMech && !lc(item.CurrentMechanicName).includes(fMech) && !lc(item.CurrentMechanicID).includes(fMech)) {
      return false;
    }
    if (q) {
      const hay = [
        item.BikeID,
        item.RegistrationNumber,
        item.BikeBrand,
        item.BikeModel,
        item.BikeOwner,
        item.WorkLocation,
        item.ParkingLocation,
        item.CurrentRiderID,
        item.CurrentRiderName,
        item.CurrentRiderMobile,
        item.Project,
        item.BikeStatus,
        item.LatestDamageDetails,
        item.CurrentMechanicID,
        item.CurrentMechanicName,
        item.CurrentRepairWork,
      ]
        .map(lc)
        .join(' ');
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}
