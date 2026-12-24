import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeDisputeStatus,
  parseDisputeHistory,
  appendDisputeHistory,
  mapDisputeStatusToFineStatus,
  buildBikeHistoryEntry,
  buildCompleteBikeInventory,
  filterCompleteBikeInventory,
} from './fledxV2Helpers';

test('normalizeDisputeStatus maps variants to canonical statuses', () => {
  assert.equal(normalizeDisputeStatus('under_review'), 'Under Review');
  assert.equal(normalizeDisputeStatus('IN REVIEW'), 'Under Review');
  assert.equal(normalizeDisputeStatus('accepted'), 'Approved');
  assert.equal(normalizeDisputeStatus('Declined'), 'Rejected');
  assert.equal(normalizeDisputeStatus('closed'), 'Resolved');
  assert.equal(normalizeDisputeStatus('unknown'), 'Pending');
  assert.equal(normalizeDisputeStatus(''), 'Pending');
});

test('appendDisputeHistory parses existing history and appends new entry', () => {
  const first = appendDisputeHistory('', {
    status: 'Pending',
    by: 'RIDER-1',
    at: '2026-12-01T10:00:00Z',
    note: 'Submitted dispute',
  });
  const second = appendDisputeHistory(first, {
    status: 'Under Review',
    by: 'ADMIN',
    at: '2026-12-02T12:00:00Z',
    note: 'Checking camera proof',
  });
  const parsed = parseDisputeHistory(second);
  assert.equal(parsed.length, 2);
  assert.equal(parsed[0].status, 'Pending');
  assert.equal(parsed[1].status, 'Under Review');
  assert.deepEqual(parseDisputeHistory('{bad-json'), []);
});

test('mapDisputeStatusToFineStatus maps each status cleanly', () => {
  assert.equal(mapDisputeStatusToFineStatus('Pending'), 'DISPUTED');
  assert.equal(mapDisputeStatusToFineStatus('Under Review'), 'UNDER_REVIEW');
  assert.equal(mapDisputeStatusToFineStatus('Approved'), 'DISPUTE_APPROVED');
  assert.equal(mapDisputeStatusToFineStatus('Rejected'), 'DISPUTE_REJECTED');
  assert.equal(mapDisputeStatusToFineStatus('Resolved'), 'RESOLVED');
});

test('buildBikeHistoryEntry creates immutable normalized record', () => {
  const entry = buildBikeHistoryEntry({
    historyId: 'HIS-001',
    bikeId: 'B01',
    registrationNumber: 'DXB-101',
    eventType: 'PARKING_TRANSFER',
    eventDate: '2026-12-10',
    fromLocation: 'Parking A',
    toLocation: 'Parking B',
    odometerKm: '12450',
    summary: 'Moved to Parking B',
    photoFileIds: ['f1', '', 'f2'],
    actor: 'ADMIN',
    timestamp: '2026-12-10T09:00:00Z',
  });
  assert.equal(entry.History_ID, 'HIS-001');
  assert.equal(entry.Odometer_KM, 12450);
  assert.equal(entry.PhotoFileIDs, 'f1,f2');
  assert.equal(entry.updated_by, 'ADMIN');
});

test('buildCompleteBikeInventory merges riders, mechanics, damages, transfers, and history while skipping deleted rows', () => {
  const db = {
    Bikes: [
      {
        BikeID: 'B01',
        RegistrationNumber: 'DXB-101',
        BikeBrand: 'Bajaj',
        BikeModel: 'Pulsar',
        BikeOwner: 'FLEDX',
        WorkLocation: 'Dubai Marina',
        ParkingLocation: 'Parking A',
        CurrentKM: 10000,
        BikeStatus: 'ASSIGNED',
      },
      {
        BikeID: 'B02',
        RegistrationNumber: 'DXB-202',
        BikeBrand: 'Honda',
        BikeOwner: 'Partner',
        WorkLocation: 'Deira',
        ParkingLocation: 'Parking B',
        CurrentKM: 5000,
        BikeStatus: 'MAINTENANCE',
      },
      {
        BikeID: 'B99',
        RegistrationNumber: 'DXB-999',
        Is_Deleted: 'TRUE',
      },
    ],
    Riders: [
      { RiderID: 'R01', FullName: 'Ali Khan', Mobile: '0501112222', Project: 'Noon' },
    ],
    Mechanics: [
      { MechanicID: 'M01', FullName: 'Rashid Mech' },
    ],
    Live_Assigned_Bikes: [
      { BikeID: 'B01', RiderID: 'R01', AssignmentStatus: 'ACTIVE' },
    ],
    Handover: [
      { HandoverID: 'H01', BikeID: 'B01', RiderID: 'R01', RiderName: 'Ali Khan', HandoverDate: '2026-12-01' },
    ],
    Receiving: [
      { ReceivingID: 'RC01', BikeID: 'B02', RiderID: 'R01', ReceivingDate: '2026-12-03', NextBikeStatus: 'MAINTENANCE' },
    ],
    Bike_Damage: [
      { Damage_ID: 'D01', BikeID: 'B02', Severity: 'Major', Damage_Areas: 'Front Fork', Status: 'OPEN', Damage_Date: '2026-12-04' },
      { Damage_ID: 'D02', BikeID: 'B01', Severity: 'Minor', Damage_Areas: 'Mirror', Status: 'RESOLVED', Damage_Date: '2026-12-02' },
    ],
    Parking_Transfers: [
      { Transfer_ID: 'PT01', BikeID: 'B02', From_Parking: 'Parking A', To_Parking: 'Parking B', Transfer_Date: '2026-12-05' },
    ],
    Mechanic_Jobs: [
      { JobID: 'J01', BikeID: 'B02', MechanicID: 'M01', Status: 'IN_PROGRESS', IssueSummary: 'Fork replacement' },
    ],
    Oil_Change: [
      { BikeID: 'B01', Workflow_Status: 'COMPLETED', Service_Completion_Date: '2026-12-06', Actual_Service_KM: 9800 },
    ],
  };

  const inv = buildCompleteBikeInventory(db);
  assert.equal(inv.length, 2);

  const b1 = inv.find((i) => i.BikeID === 'B01')!;
  assert.equal(b1.CurrentRiderName, 'Ali Khan');
  assert.equal(b1.Project, 'Noon');
  assert.equal(b1.DamageStatus, 'RESOLVED');
  assert.equal(b1.DamageCount, 0);
  assert.equal(b1.LastServiceDate, '2026-12-06');
  assert.equal(b1.LastServiceKM, 9800);
  assert.equal(b1.HistoryCount, 2); // handover + resolved damage fallback timeline

  const b2 = inv.find((i) => i.BikeID === 'B02')!;
  assert.equal(b2.DamageStatus, 'OPEN_DAMAGE');
  assert.equal(b2.DamageCount, 1);
  assert.equal(b2.CurrentMechanicName, 'Rashid Mech');
  assert.equal(b2.CurrentRepairWork, 'Fork replacement');
  assert.equal(b2.TransferCount, 1);

  assert.equal(filterCompleteBikeInventory(inv, { bikeNumber: 'DXB-101' }).length, 1);
  assert.equal(filterCompleteBikeInventory(inv, { rider: 'Ali' }).length, 1);
  assert.equal(filterCompleteBikeInventory(inv, { location: 'deira' }).length, 1);
  assert.equal(filterCompleteBikeInventory(inv, { parking: 'Parking B' }).length, 1);
  assert.equal(filterCompleteBikeInventory(inv, { project: 'Noon' }).length, 1);
  assert.equal(filterCompleteBikeInventory(inv, { brand: 'Honda' }).length, 1);
  assert.equal(filterCompleteBikeInventory(inv, { owner: 'Partner' }).length, 1);
  assert.equal(filterCompleteBikeInventory(inv, { bikeStatus: 'MAINTENANCE' }).length, 1);
  assert.equal(filterCompleteBikeInventory(inv, { damageStatus: 'OPEN_DAMAGE' }).length, 1);
  assert.equal(filterCompleteBikeInventory(inv, { mechanic: 'Rashid' }).length, 1);
  assert.equal(filterCompleteBikeInventory(inv, { search: 'fork replacement' }).length, 1);
});
