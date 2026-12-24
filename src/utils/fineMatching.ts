import {
  doPlateNumbersMatch,
  normalizeFineDate,
  normalizePlateNumber,
  type ParsedFineRow,
} from './fineImportParser.ts';

export interface AssignmentCandidate {
  riderId: string;
  riderName: string;
  riderMobile: string;
  bikeId: string;
  bikeNumber: string;
  bikeBrand: string;
  companyName: string;
  projectName: string;
  startDate: string;
  endDate: string;
  sourceTable: 'BIKE_ASSIGNMENTS' | 'HANDOVER' | 'LIVE_ASSIGNED_BIKES';
}

export interface FineMatchOutcome {
  matched: boolean;
  matchStatus: 'MATCHED' | 'UNMATCHED_BIKE' | 'UNMATCHED_ASSIGNMENT' | 'AMBIGUOUS_OVERLAP';
  unmatchedReason: string;
  bikeId: string;
  bikeNumber: string;
  bikeBrand: string;
  riderId: string;
  riderName: string;
  riderMobile: string;
  companyName: string;
  projectName: string;
  assignmentStartDate: string;
  assignmentEndDate: string;
}

export interface DuplicateFineInfo {
  isDuplicate: boolean;
  existingFineId: string;
  existingFineNumber: string;
  existingSource: string;
  previousImportId: string;
  existingInvoiceNumber: string;
}

export interface MatchingDbContext {
  Bikes?: Array<Record<string, unknown>>;
  Riders?: Array<Record<string, unknown>>;
  Rider_Users?: Array<Record<string, unknown>>;
  Handover?: Array<Record<string, unknown>>;
  Receiving?: Array<Record<string, unknown>>;
  Live_Assigned_Bikes?: Array<Record<string, unknown>>;
  Bike_Assignments?: Array<Record<string, unknown>>;
}

function isDateOnOrBetween(targetDate: string, startDate: string, endDate?: string): boolean {
  if (!targetDate) return false;
  if (!startDate) return false;
  if (targetDate < startDate) return false;
  if (endDate && targetDate > endDate) return false;
  return true;
}

export function lookupBikeByPlate(db: MatchingDbContext, plateNumber: string): Record<string, unknown> | null {
  const targetNorm = normalizePlateNumber(plateNumber);
  if (!targetNorm) return null;
  const bikes = (db.Bikes || []).filter((b) => String(b.Is_Deleted || '').toUpperCase() !== 'TRUE');
  // Exact normalized plate match first
  const exact = bikes.find(
    (b) => normalizePlateNumber(b.RegistrationNumber || b.Plate_Number || b.BikeNumber) === targetNorm
  );
  if (exact) return exact;

  // UAE plates often carry leading category/emirate codes (e.g., "AD 12345" or "5/70166" vs "70166")
  const trailingMatches = bikes.filter((b) =>
    doPlateNumbersMatch(b.RegistrationNumber || b.Plate_Number || b.BikeNumber, plateNumber)
  );
  if (trailingMatches.length === 1) return trailingMatches[0];
  return null;
}

function lookupRider(db: MatchingDbContext, riderId: string): Record<string, unknown> | null {
  const target = String(riderId || '').trim().toUpperCase();
  if (!target) return null;
  const pool = [...(db.Riders || []), ...(db.Rider_Users || [])];
  return (
    pool.find(
      (r) =>
        String(r.RiderID || r.Rider_ID || '').trim().toUpperCase() === target &&
        String(r.Is_Deleted || '').toUpperCase() !== 'TRUE'
    ) || null
  );
}

function buildAssignmentWindows(db: MatchingDbContext, bike: Record<string, unknown>): AssignmentCandidate[] {
  const bikeId = String(bike.BikeID || bike.Bike_ID || '').trim().toUpperCase();
  const bikeReg = String(bike.RegistrationNumber || bike.BikeNumber || '').trim();
  const bikeBrand = String(bike.BikeBrand || bike.Brand || '').trim();
  const bikeOwner = String(bike.BikeOwner || '').trim();
  const candidates: AssignmentCandidate[] = [];

  const matchesBike = (row: Record<string, unknown>) => {
    const rowBikeId = String(row.BikeID || row.Bike_ID || '').trim().toUpperCase();
    const rowRawPlate = row.RegistrationNumber || row.Plate_Number || row.BikeNumber;
    return (
      (bikeId && rowBikeId === bikeId) ||
      Boolean(bikeReg && doPlateNumbersMatch(rowRawPlate, bikeReg))
    );
  };

  // 1. Explicit Bike_Assignments table if present
  for (const row of db.Bike_Assignments || []) {
    if (!matchesBike(row)) continue;
    const riderId = String(row.RiderID || row.Rider_ID || '').trim().toUpperCase();
    if (!riderId) continue;
    const rider = lookupRider(db, riderId);
    const startDate = normalizeFineDate(row.Start_Date || row.Assignment_Start_Date || row.AssignedDate);
    const endDate = normalizeFineDate(row.End_Date || row.Assignment_End_Date || row.ReturnedDate);
    candidates.push({
      riderId,
      riderName: String(row.RiderName || row.Rider_Name || rider?.FullName || ''),
      riderMobile: String(rider?.Mobile || row.RiderMobile || ''),
      bikeId: String(bike.BikeID || ''),
      bikeNumber: bikeReg,
      bikeBrand,
      companyName: String(row.Company_Name || row.BikeOwner || rider?.BikeOwner || bikeOwner || 'FLEDX Delivery Service'),
      projectName: String(row.Project_Name || row.Project || rider?.Project || ''),
      startDate,
      endDate,
      sourceTable: 'BIKE_ASSIGNMENTS',
    });
  }

  // 2. Historical Handover + Receiving pairs
  const handovers = (db.Handover || [])
    .filter(matchesBike)
    .map((h) => ({ row: h, date: normalizeFineDate(h.HandoverDate || h.CreatedAt) }))
    .filter((x) => Boolean(x.date))
    .sort((a, b) => a.date.localeCompare(b.date));

  const receivings = (db.Receiving || [])
    .filter(matchesBike)
    .map((r) => ({ row: r, date: normalizeFineDate(r.ReceivingDate || r.CreatedAt) }))
    .filter((x) => Boolean(x.date))
    .sort((a, b) => a.date.localeCompare(b.date));

  for (let i = 0; i < handovers.length; i++) {
    const h = handovers[i];
    const riderId = String(h.row.RiderID || h.row.Rider_ID || '').trim().toUpperCase();
    if (!riderId) continue;
    const rider = lookupRider(db, riderId);

    // Next handover for the same bike caps this window if Receiving was not recorded
    const nextHandoverDate = handovers[i + 1]?.date || '';
    const matchingRec = receivings.find(
      (r) =>
        r.date >= h.date &&
        (String(r.row.RiderID || r.row.Rider_ID || '').trim().toUpperCase() === riderId || !r.row.RiderID)
    );
    let endDate = matchingRec?.date || '';
    if (!endDate && nextHandoverDate && nextHandoverDate >= h.date) {
      endDate = nextHandoverDate;
    }

    candidates.push({
      riderId,
      riderName: String(h.row.RiderName || rider?.FullName || ''),
      riderMobile: String(rider?.Mobile || ''),
      bikeId: String(bike.BikeID || ''),
      bikeNumber: bikeReg,
      bikeBrand,
      companyName: String(h.row.BikeOwner || rider?.BikeOwner || bikeOwner || 'FLEDX Delivery Service'),
      projectName: String(h.row.Project || rider?.Project || ''),
      startDate: h.date,
      endDate,
      sourceTable: 'HANDOVER',
    });
  }

  // 3. Also include Live_Assigned_Bikes ACTIVE record if not already covered by an open window for that rider
  const hasOpenWindowForRider = (rid: string) =>
    candidates.some((c) => c.riderId === rid && !c.endDate);

  for (const live of db.Live_Assigned_Bikes || []) {
    if (String(live.Is_Deleted || '').toUpperCase() === 'TRUE') continue;
    if (!matchesBike(live)) continue;
    if (String(live.AssignmentStatus || '').trim().toUpperCase() !== 'ACTIVE') continue;
    const riderId = String(live.RiderID || live.Rider_ID || '').trim().toUpperCase();
    if (!riderId || hasOpenWindowForRider(riderId)) continue;
    const rider = lookupRider(db, riderId);
    const startDate = normalizeFineDate(live.AssignedDate || live.UpdatedAt);
    if (!startDate) continue;
    candidates.push({
      riderId,
      riderName: String(live.RiderName || rider?.FullName || ''),
      riderMobile: String(rider?.Mobile || ''),
      bikeId: String(bike.BikeID || live.BikeID || ''),
      bikeNumber: bikeReg || String(live.RegistrationNumber || ''),
      bikeBrand,
      companyName: String(rider?.BikeOwner || bikeOwner || 'FLEDX Delivery Service'),
      projectName: String(rider?.Project || ''),
      startDate,
      endDate: '',
      sourceTable: 'LIVE_ASSIGNED_BIKES',
    });
  }

  return candidates;
}

export function matchFineToBikeAndRider(
  db: MatchingDbContext,
  fineRow: Pick<ParsedFineRow, 'plateNumber' | 'originalFineDate'>
): FineMatchOutcome {
  const bike = lookupBikeByPlate(db, fineRow.plateNumber);
  if (!bike) {
    return {
      matched: false,
      matchStatus: 'UNMATCHED_BIKE',
      unmatchedReason: `Plate "${fineRow.plateNumber}" was not found in active fleet bikes.`,
      bikeId: '',
      bikeNumber: fineRow.plateNumber,
      bikeBrand: '',
      riderId: '',
      riderName: '',
      riderMobile: '',
      companyName: '',
      projectName: '',
      assignmentStartDate: '',
      assignmentEndDate: '',
    };
  }

  const bikeId = String(bike.BikeID || '').trim();
  const bikeNumber = String(bike.RegistrationNumber || fineRow.plateNumber).trim();
  const bikeBrand = String(bike.BikeBrand || '').trim();
  const bikeCompany = String(bike.BikeOwner || 'FLEDX Delivery Service').trim();
  const fineDate = normalizeFineDate(fineRow.originalFineDate);

  const windows = buildAssignmentWindows(db, bike);
  const matchingWindows = windows.filter((w) => isDateOnOrBetween(fineDate, w.startDate, w.endDate));

  // Deduplicate identical rider/start/end pairs across Bike_Assignments + Handover
  const uniqueByRiderAndWindow = new Map<string, AssignmentCandidate>();
  for (const w of matchingWindows) {
    const key = `${w.riderId}|${w.startDate}|${w.endDate}`;
    if (!uniqueByRiderAndWindow.has(key)) {
      uniqueByRiderAndWindow.set(key, w);
    }
  }

  const distinctRiders = new Set(Array.from(uniqueByRiderAndWindow.values()).map((w) => w.riderId));
  if (distinctRiders.size > 1) {
    return {
      matched: false,
      matchStatus: 'AMBIGUOUS_OVERLAP',
      unmatchedReason: `Multiple overlapping rider assignments found on ${fineDate} for bike ${bikeNumber} (${Array.from(distinctRiders).join(', ')}).`,
      bikeId,
      bikeNumber,
      bikeBrand,
      riderId: '',
      riderName: '',
      riderMobile: '',
      companyName: bikeCompany,
      projectName: '',
      assignmentStartDate: '',
      assignmentEndDate: '',
    };
  }

  const exactMatch = Array.from(uniqueByRiderAndWindow.values())[0] || null;

  // If no exact date window matched (for example, fine predates recorded handover date),
  // fall back ONLY to the bike's currently ACTIVE Live_Assigned_Bikes holder (never to a returned handover or unrelated rider[0]).
  const activeLiveFallback: AssignmentCandidate | null = exactMatch
    ? null
    : (() => {
        const activeRows = (db.Live_Assigned_Bikes || []).filter(
          (a: Record<string, any>) =>
            String(a.Is_Deleted || '').toUpperCase() !== 'TRUE' &&
            String(a.AssignmentStatus || '').trim().toUpperCase() === 'ACTIVE' &&
            ((bikeId && String(a.BikeID || a.Bike_ID || '').trim().toUpperCase() === bikeId) ||
              doPlateNumbersMatch(a.RegistrationNumber || a.BikeNumber || a.Plate_Number, bikeNumber))
        );
        const activeRiderIds = Array.from(
          new Set(
            activeRows
              .map((a) => String(a.RiderID || a.Rider_ID || '').trim().toUpperCase())
              .filter(Boolean)
          )
        );
        if (activeRiderIds.length !== 1) return null;
        const activeLive = activeRows[0];
        const riderId = activeRiderIds[0];
        const rider = lookupRider(db, riderId);
        return {
          riderId,
          riderName: String(activeLive.RiderName || rider?.FullName || ''),
          riderMobile: String(rider?.Mobile || ''),
          bikeId,
          bikeNumber,
          bikeBrand,
          companyName: String(rider?.BikeOwner || bikeCompany),
          projectName: String(rider?.Project || ''),
          startDate: normalizeFineDate(activeLive.AssignedDate || activeLive.UpdatedAt) || fineDate,
          endDate: '',
          sourceTable: 'LIVE_ASSIGNED_BIKES' as const,
        };
      })();

  const openWindowFallback =
    !exactMatch && !activeLiveFallback
      ? (() => {
          const openWindows = windows.filter((w) => !w.endDate && (!fineDate || w.startDate <= fineDate));
          const distinctOpen = Array.from(new Set(openWindows.map((w) => w.riderId)));
          return distinctOpen.length === 1 ? openWindows[0] : null;
        })()
      : null;

  const chosen = exactMatch || activeLiveFallback || openWindowFallback;

  if (!chosen) {
    return {
      matched: false,
      matchStatus: 'UNMATCHED_ASSIGNMENT',
      unmatchedReason: `Bike ${bikeNumber} matched, but no rider could be resolved for fine date ${fineDate || 'unknown'}.`,
      bikeId,
      bikeNumber,
      bikeBrand,
      riderId: '',
      riderName: '',
      riderMobile: '',
      companyName: bikeCompany,
      projectName: '',
      assignmentStartDate: '',
      assignmentEndDate: '',
    };
  }

  return {
    matched: true,
    matchStatus: 'MATCHED',
    unmatchedReason: '',
    bikeId: chosen.bikeId,
    bikeNumber: chosen.bikeNumber,
    bikeBrand: chosen.bikeBrand,
    riderId: chosen.riderId,
    riderName: chosen.riderName,
    riderMobile: chosen.riderMobile,
    companyName: chosen.companyName || bikeCompany,
    projectName: chosen.projectName,
    assignmentStartDate: chosen.startDate,
    assignmentEndDate: chosen.endDate,
  };
}

export function buildFineCompositeKey(fineNumber: unknown, source: unknown): string {
  const num = String(fineNumber ?? '').trim().toUpperCase();
  const src = String(source ?? '').trim().toUpperCase();
  return `${num}||${src}`;
}

export function detectDuplicateFine(
  existingFines: Array<Record<string, unknown>>,
  fineNumber: string,
  source: string
): DuplicateFineInfo {
  const targetNum = String(fineNumber || '').trim().toUpperCase();
  const targetSrc = String(source || '').trim().toUpperCase();
  if (!targetNum) {
    return {
      isDuplicate: false,
      existingFineId: '',
      existingFineNumber: '',
      existingSource: '',
      previousImportId: '',
      existingInvoiceNumber: '',
    };
  }

  const existing = (existingFines || []).find((f) => {
    if (String(f.Is_Deleted || '').toUpperCase() === 'TRUE') return false;
    const fNum = String(f.Fine_Number || f.FineNumber || '').trim().toUpperCase();
    const fSrc = String(f.Source || '').trim().toUpperCase();
    if (fNum !== targetNum) return false;
    if (!targetSrc || !fSrc) return true;
    return fSrc === targetSrc;
  });

  if (!existing) {
    return {
      isDuplicate: false,
      existingFineId: '',
      existingFineNumber: '',
      existingSource: '',
      previousImportId: '',
      existingInvoiceNumber: '',
    };
  }

  return {
    isDuplicate: true,
    existingFineId: String(existing.Fine_ID || ''),
    existingFineNumber: String(existing.Fine_Number || fineNumber),
    existingSource: String(existing.Source || source),
    previousImportId: String(existing.Import_ID || ''),
    existingInvoiceNumber: String(existing.Invoice_Number || ''),
  };
}

export function getRiderActiveAssignedBikes(
  db: MatchingDbContext,
  riderId: string
): Array<{ bikeId: string; plates: string[] }> {
  const targetRider = String(riderId || '').trim().toUpperCase();
  if (!targetRider) return [];

  const activeRows = (db.Live_Assigned_Bikes || []).filter(
    (a) =>
      String(a.Is_Deleted || '').toUpperCase() !== 'TRUE' &&
      String(a.AssignmentStatus || '').trim().toUpperCase() === 'ACTIVE' &&
      String(a.RiderID || a.Rider_ID || '').trim().toUpperCase() === targetRider
  );

  return activeRows.map((a) => {
    const liveBikeId = String(a.BikeID || a.Bike_ID || '').trim().toUpperCase();
    const liveReg = String(a.RegistrationNumber || a.BikeNumber || a.Plate_Number || '').trim();
    const bikeRec = (db.Bikes || []).find(
      (b) =>
        String(b.Is_Deleted || '').toUpperCase() !== 'TRUE' &&
        ((liveBikeId && String(b.BikeID || b.Bike_ID || '').trim().toUpperCase() === liveBikeId) ||
          (liveReg && doPlateNumbersMatch(b.RegistrationNumber || b.BikeNumber || b.Plate_Number, liveReg)))
    );
    const resolvedBikeId = String(bikeRec?.BikeID || liveBikeId || '').trim().toUpperCase();
    const plates = [
      liveReg,
      String(bikeRec?.RegistrationNumber || '').trim(),
      String(bikeRec?.BikeNumber || '').trim(),
      String(bikeRec?.Plate_Number || '').trim(),
    ].filter(Boolean);
    return { bikeId: resolvedBikeId, plates };
  });
}

export function isRiderAuthorizedForFine(
  db: MatchingDbContext,
  fine: Record<string, unknown>,
  riderId: string
): boolean {
  const targetRider = String(riderId || '').trim().toUpperCase();
  if (!targetRider) return false;
  if (String(fine.Is_Deleted || '').toUpperCase() === 'TRUE') return false;

  const rawAssigned = String(fine.Rider_ID || fine.RiderID || '').trim().toUpperCase();
  const assignedRider = ['UNMATCHED', 'N/A', 'NONE', '-', 'NULL'].includes(rawAssigned) ? '' : rawAssigned;
  if (assignedRider === targetRider) return true;
  if (assignedRider && assignedRider !== targetRider) return false;

  // Check historical assignment on Original_Fine_Date when fine was unmatched/synced without Rider_ID
  const fineDate = normalizeFineDate(fine.Original_Fine_Date || fine.Fine_Date);
  const finePlates = [
    fine.Plate_Number,
    fine.Bike_Number,
    fine.Original_Plate_Number,
    fine.RegistrationNumber,
  ]
    .map((p) => String(p ?? '').trim())
    .filter(Boolean);
  const primaryPlate = finePlates[0] || '';

  if (fineDate && primaryPlate) {
    const match = matchFineToBikeAndRider(db, { plateNumber: primaryPlate, originalFineDate: fineDate });
    if (match.matched) {
      return match.riderId.toUpperCase() === targetRider;
    }
  }

  // Current active bike fallback: show fines for the bike currently assigned to this rider
  const activeBikes = getRiderActiveAssignedBikes(db, targetRider);
  if (activeBikes.length === 0) return false;

  const fineBikeId = String(fine.Bike_ID || fine.BikeID || '').trim().toUpperCase();
  return activeBikes.some((ab) => {
    if (fineBikeId && ab.bikeId && fineBikeId === ab.bikeId) return true;
    return finePlates.some((fp) => ab.plates.some((ap) => doPlateNumbersMatch(fp, ap)));
  });
}
