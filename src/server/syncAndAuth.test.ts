import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {
  createPersistentAdminSession,
  ensureAdminPins,
  ensureAdminSessionCollections,
  findAdminAccountByIdentifier,
  refreshPersistentAdminSession,
  resolveAdminSession,
  revokeAllAdminSessionsForSubject,
  revokeCurrentAdminSession,
} from './adminSessionService.ts';
import {
  buildEntityHashMap,
  enqueueSyncMutationsFromDbDiff,
  markQueueEventsProcessed,
  reconcileSheetChangesIntoDb,
  resolveSyncConflictRecord,
  retryFailedQueueEvents,
  runDataReconciliationAudit,
  updateSyncBaselineIndexFromDb,
  validateDeletionAllowed,
} from './syncEngine.ts';

let seq = 0;
function testGenId(prefix: string): string {
  seq += 1;
  return `${prefix}-TEST-${seq}`;
}

function testHash(plain: string): string {
  const salt = 'testSalt01';
  const digest = crypto.createHash('sha256').update(`${salt}:${plain}`).digest('hex');
  return `${salt}$${digest}`;
}

function makeTestDb(): Record<string, any> {
  return {
    Admin_Users: [
      {
        AdminID: 'ADM-001',
        AdminName: 'FLEDX Super Admin',
        AdminEmail: 'admin@fledx.ae',
        Role: 'SUPER_ADMIN',
        IsActive: 'TRUE',
        PINHash: '',
      },
      {
        AdminID: 'ADM-002',
        AdminName: 'Operations Manager',
        AdminEmail: 'ops@fledx.ae',
        Role: 'ADMIN',
        IsActive: 'TRUE',
        PINHash: testHash('4567'),
      },
    ],
    Riders: [
      {
        RiderID: 'RDR-1001',
        FullName: 'Tariq Mahmood',
        Mobile: '+971501234567',
        Status: 'APPROVED',
        Account_Status: 'ACTIVE',
        Is_Deleted: 'FALSE',
      },
    ],
    Bikes: [
      {
        BikeID: 'BIKE-1001',
        RegistrationNumber: 'AD-1001',
        BikeBrand: 'Honda',
        BikeStatus: 'AVAILABLE',
        CurrentKM: 1200,
        Is_Deleted: 'FALSE',
      },
      {
        BikeID: 'BIKE-1002',
        RegistrationNumber: 'AD-1002',
        BikeBrand: 'Bajaj',
        BikeStatus: 'ASSIGNED',
        CurrentKM: 2500,
        Is_Deleted: 'FALSE',
      },
    ],
    Live_Assigned_Bikes: [
      {
        AssignmentID: 'ASN-1',
        RiderID: 'RDR-1001',
        BikeID: 'BIKE-1002',
        AssignmentStatus: 'ACTIVE',
      },
    ],
    Fine_Payments: [
      {
        Payment_ID: 'FPAY-1',
        Fine_ID: 'FINE-1',
        Fine_Number: 'F-9001',
        Paid_Amount: 400,
        Rider_ID: 'RDR-1001',
        Verification_Status: 'APPROVED',
      },
    ],
    Fine_Invoices: [
      {
        Invoice_ID: 'FINV-1',
        Invoice_Number: 'INV-2026-001',
        Fine_ID: 'FINE-1',
        FLEDX_Payment_Status: 'PAID',
      },
    ],
    Fine_Records: [
      {
        Fine_ID: 'FINE-1',
        Fine_Number: 'F-9001',
        FLEDX_Payment_Status: 'PAID',
        Payment_Verification_Status: 'APPROVED',
        Total_Amount: 400,
      },
    ],
    Oil_Change_Invoices: [
      {
        Invoice_ID: 'OINV-1',
        Request_ID: 'OIL-1',
        Invoice_Status: 'APPROVED',
        Grand_Total_AED: 120,
      },
    ],
    Penalty_Records: [
      {
        PenaltyID: 'PEN-1',
        RiderID: 'RDR-1001',
        PaymentStatus: 'PAID',
        FinalAmount: 100,
      },
    ],
  };
}

test('Admin sessions persist across memory resets, support Name/ID/Email lookup, refresh, and logout-all', () => {
  const db = makeTestDb();
  ensureAdminSessionCollections(db);
  assert.equal(ensureAdminPins(db, testHash), true);
  assert.ok(String(db.Admin_Users[0].PINHash).includes('$'));

  assert.equal(findAdminAccountByIdentifier(db, 'FLEDX Super Admin')?.AdminID, 'ADM-001');
  assert.equal(findAdminAccountByIdentifier(db, 'adm-002')?.AdminEmail, 'ops@fledx.ae');

  const issued = createPersistentAdminSession(db, db.Admin_Users[0], {
    authMethod: 'PIN',
    deviceInfo: 'UnitTest',
    nowTs: '2026-12-17 10:00:00',
    generateIdFn: testGenId,
  });
  assert.ok(issued.token.startsWith('fad_'));
  assert.equal(db.Admin_Sessions.length, 1);
  assert.equal(db.Admin_Login_History[0].Event_Type, 'LOGIN_SUCCESS');

  // Simulate server restart losing in-memory Sessions map
  db.Sessions = {};
  let savedCount = 0;
  const recovered = resolveAdminSession(db, issued.token, {
    nowTs: '2026-12-17 10:05:00',
    generateIdFn: testGenId,
    saveDbFn: () => {
      savedCount += 1;
    },
  });
  assert.equal(recovered.admin.AdminID, 'ADM-001');
  assert.ok(db.Sessions[issued.token]);

  const refreshed = refreshPersistentAdminSession(db, issued.token, {
    deviceInfo: 'UnitTest-Refresh',
    nowTs: '2026-12-17 10:10:00',
    generateIdFn: testGenId,
    saveDbFn: () => {
      savedCount += 1;
    },
  });
  assert.equal(refreshed.admin.AdminID, 'ADM-001');
  assert.ok(savedCount >= 1);

  const revokedCount = revokeAllAdminSessionsForSubject(
    db,
    'ADM-001',
    'admin@fledx.ae',
    'Security logout test',
    '2026-12-17 10:15:00',
    testGenId
  );
  assert.equal(revokedCount, 1);
  assert.throws(() => {
    resolveAdminSession(db, issued.token, {
      nowTs: '2026-12-17 10:16:00',
      generateIdFn: testGenId,
      saveDbFn: () => {},
    });
  }, /UNAUTHORIZED/i);

  // Separate logout test on ADM-002
  const issued2 = createPersistentAdminSession(db, db.Admin_Users[1], {
    authMethod: 'PASSWORD',
    nowTs: '2026-12-17 10:20:00',
    generateIdFn: testGenId,
  });
  revokeCurrentAdminSession(db, issued2.token, '2026-12-17 10:21:00', testGenId);
  assert.throws(() => {
    resolveAdminSession(db, issued2.token, {
      nowTs: '2026-12-17 10:22:00',
      generateIdFn: testGenId,
      saveDbFn: () => {},
    });
  }, /UNAUTHORIZED/i);
});

test('Sync queue tracks diffs, idempotency keys, exponential backoff, dead-letter after 5 failures, and manual retry', () => {
  const db = makeTestDb();
  const before = buildEntityHashMap(db);

  // Add new bike and update existing bike
  db.Bikes.push({
    BikeID: 'BIKE-1003',
    RegistrationNumber: 'AD-1003',
    BikeBrand: 'Yamaha',
    BikeStatus: 'AVAILABLE',
    CurrentKM: 50,
    Is_Deleted: 'FALSE',
  });
  db.Bikes[0].CurrentKM = 1550;

  const diff = enqueueSyncMutationsFromDbDiff(before, db, {
    actor: 'admin@fledx.ae',
    sourceSystem: 'ADMIN_PANEL',
    action: 'updateBike',
    nowTs: '2026-12-17 11:00:00',
    generateIdFn: testGenId,
  });
  assert.equal(diff.queuedCount, 2);
  assert.equal(db.Sync_Queue.length, 2);

  // Fail 5 times -> DEAD_LETTER
  for (let i = 0; i < 5; i++) {
    markQueueEventsProcessed(db, diff.eventIds, false, 'Simulated 502 error', '2026-12-17 11:01:00');
  }
  assert.equal(db.Sync_Queue[0].Status, 'DEAD_LETTER');
  assert.equal(db.Sync_Queue[0].Retry_Count, 5);

  const retried = retryFailedQueueEvents(db, 'admin@fledx.ae', '2026-12-17 11:02:00', testGenId);
  assert.equal(retried, 2);
  assert.equal(db.Sync_Queue[0].Status, 'PENDING');
  assert.equal(db.Sync_Queue[0].Retry_Count, 0);

  // Mark synced -> records Processed_Event_Keys for deduplication
  markQueueEventsProcessed(db, diff.eventIds, true, '', '2026-12-17 11:03:00');
  assert.equal(db.Sync_Queue[0].Status, 'SYNCED');
  assert.ok(db.Processed_Event_Keys.length >= 2);
});

test('Bidirectional sheet reconciliation handles updates, concurrent conflicts, deletion tombstones, and financial protection', () => {
  const db = makeTestDb();
  updateSyncBaselineIndexFromDb(db, '2026-12-17 12:00:00');

  // Verify protected financial / active entity deletion rules
  assert.equal(validateDeletionAllowed(db, 'Fine_Payments', db.Fine_Payments[0]).allowed, false);
  assert.equal(validateDeletionAllowed(db, 'Fine_Invoices', db.Fine_Invoices[0]).allowed, false);
  assert.equal(validateDeletionAllowed(db, 'Fine_Records', db.Fine_Records[0]).allowed, false);
  assert.equal(validateDeletionAllowed(db, 'Oil_Change_Invoices', db.Oil_Change_Invoices[0]).allowed, false);
  assert.equal(validateDeletionAllowed(db, 'Penalty_Records', db.Penalty_Records[0]).allowed, false);
  assert.equal(validateDeletionAllowed(db, 'Riders', db.Riders[0]).allowed, false);
  assert.equal(validateDeletionAllowed(db, 'Bikes', db.Bikes[1]).allowed, false);
  assert.equal(validateDeletionAllowed(db, 'Bikes', db.Bikes[0]).allowed, true);

  // Scenario 1: Concurrent edit on BIKE-1001 creates Sync_Conflict (Cloud changed CurrentKM, Sheet changed CurrentKM too)
  db.Bikes[0].CurrentKM = 1999; // Cloud edited without pushing baseline update
  const snapshot: Record<string, Array<Array<unknown>>> = {
    Bikes: [
      ['BikeID', 'RegistrationNumber', 'BikeBrand', 'BikeStatus', 'CurrentKM', 'Is_Deleted'],
      ['BIKE-1001', 'AD-1001', 'Honda', 'AVAILABLE', '2100', 'FALSE'],
      // Notice BIKE-1002 is omitted from Sheet snapshot, BUT BIKE-1002 is ASSIGNED so deletion must be BLOCKED & restored
    ],
  };

  const rec = reconcileSheetChangesIntoDb(db, snapshot, {
    nowTs: '2026-12-17 12:05:00',
    generateIdFn: testGenId,
    enableSheetDeletionDetection: true,
  });
  assert.equal(rec.conflictCount, 1);
  assert.equal(db.Sync_Conflicts.length, 1);
  assert.equal(db.Sync_Conflicts[0].Status, 'PENDING');
  // Protected BIKE-1002 was NOT deleted and queued restoration event
  assert.equal(db.Bikes[1].Is_Deleted, 'FALSE');
  assert.ok(db.Sync_Audit.some((a: any) => a.Action === 'BLOCKED_SHEET_ROW_REMOVAL'));

  // Resolve conflict using ACCEPT_SHEET
  const res = resolveSyncConflictRecord(
    db,
    db.Sync_Conflicts[0].Conflict_ID,
    'ACCEPT_SHEET',
    'admin@fledx.ae',
    '2026-12-17 12:06:00',
    testGenId
  );
  assert.equal(res.ok, true);
  assert.equal(Number(db.Bikes[0].CurrentKM), 2100);

  // Scenario 2: Deleting an un-assigned AVAILABLE bike (BIKE-1001) in Sheet propagates soft-delete + tombstone
  const deleteSnapshot: Record<string, Array<Array<unknown>>> = {
    Bikes: [
      ['BikeID', 'RegistrationNumber', 'BikeBrand', 'BikeStatus', 'CurrentKM', 'Is_Deleted'],
      ['BIKE-1002', 'AD-1002', 'Bajaj', 'ASSIGNED', '2500', 'FALSE'],
    ],
  };
  const delRec = reconcileSheetChangesIntoDb(db, deleteSnapshot, {
    nowTs: '2026-12-17 12:10:00',
    generateIdFn: testGenId,
    enableSheetDeletionDetection: true,
  });
  assert.equal(delRec.deletedCount, 1);
  assert.equal(db.Bikes[0].Is_Deleted, 'TRUE');
  assert.ok(db.Sync_Deletions.some((d: any) => d.Record_ID === 'BIKE-1001' && !d.Restored_At));

  // Audit check runs cleanly
  const summary = runDataReconciliationAudit(db, deleteSnapshot, '2026-12-17 12:15:00', testGenId, 'admin@fledx.ae');
  assert.ok(summary.totalTables >= 15);
  assert.equal(summary.sheetSnapshotAvailable, true);
});
