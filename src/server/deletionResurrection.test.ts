import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {
  recordSyncDeletion,
  isRecordTombstoned,
  validateDeletionAllowed,
} from './syncEngine.ts';
import { buildSheetSnapshotPayload } from './googleSheetsSync.ts';
import type { FledxDatabase } from './fledxEngine.ts';

function createMockSpreadsheet(initialTabs: Record<string, string[][]>) {
  const tabs: Record<string, string[][]> = {};
  for (const [k, v] of Object.entries(initialTabs)) {
    tabs[k] = v.map((row) => [...row]);
  }
  let flushCount = 0;

  const makeSheet = (name: string) => ({
    getName: () => name,
    getLastRow: () => tabs[name]?.length || 0,
    getLastColumn: () => tabs[name]?.[0]?.length || 0,
    getDataRange: () => ({
      getValues: () => (tabs[name] || []).map((row) => [...row]),
    }),
    getRange: (row: number, col: number, numRows: number, numCols: number) => {
      const api = {
        setValues: (vals: unknown[][]) => {
          if (!tabs[name]) tabs[name] = [];
          for (let r = 0; r < numRows; r++) {
            const targetRow = row - 1 + r;
            if (!tabs[name][targetRow]) tabs[name][targetRow] = [];
            for (let c = 0; c < numCols; c++) {
              tabs[name][targetRow][col - 1 + c] = String(vals[r]?.[c] ?? '');
            }
          }
          return api;
        },
        setFontWeight: () => api,
        setBackground: () => api,
        setFontColor: () => api,
        setValue: (val: unknown) => {
          if (!tabs[name]) tabs[name] = [];
          if (!tabs[name][row - 1]) tabs[name][row - 1] = [];
          tabs[name][row - 1][col - 1] = String(val ?? '');
          return api;
        },
      };
      return api;
    },
    appendRow: (rowVals: unknown[]) => {
      if (!tabs[name]) tabs[name] = [];
      tabs[name].push(rowVals.map((c) => String(c ?? '')));
    },
    deleteRow: (rowIndex1Based: number) => {
      if (!tabs[name]) return;
      tabs[name].splice(rowIndex1Based - 1, 1);
    },
    clearContents: () => {
      tabs[name] = [];
    },
    setFrozenRows: () => {},
  });

  const ss = {
    getUrl: () => 'https://docs.google.com/spreadsheets/d/mock-sheet/edit',
    getSheetByName: (name: string) => (tabs[name] ? makeSheet(name) : null),
    insertSheet: (name: string) => {
      tabs[name] = [];
      return makeSheet(name);
    },
  };

  return {
    ss,
    tabs,
    getFlushCount: () => flushCount,
    SpreadsheetApp: {
      flush: () => {
        flushCount++;
      },
    },
  };
}

function createGasSandbox(initialTabs: Record<string, string[][]>) {
  const mock = createMockSpreadsheet(initialTabs);
  const syncVersionState = { version: 1 };
  let idSeq = 1;

  const headers: Record<string, string[]> = {
    Riders: [
      'RiderID', 'FullName', 'Mobile', 'Email', 'Project', 'BikeBrand', 'BikeOwner',
      'WorkLocation', 'ProfilePhotoFileID', 'PINHash', 'Status', 'RegistrationDate',
      'ApprovedBy', 'ApprovalDate', 'CreatedAt', 'UpdatedAt', 'Is_Deleted',
      'Deleted_At', 'Deleted_By', 'Delete_Reason', 'ProfileLocked', 'ProfileUpdatedOnceAt',
    ],
    Bikes: [
      'BikeID', 'BikeBrand', 'BikeModel', 'RegistrationNumber', 'ChassisNumber',
      'EngineNumber', 'CurrentKM', 'BikeStatus', 'BikeOwner', 'WorkLocation',
      'ParkingLocation', 'MulkiyaExpiry', 'CreatedAt', 'UpdatedAt', 'Is_Deleted',
      'Deleted_At', 'Deleted_By', 'Delete_Reason',
    ],
    Mechanics: [
      'MechanicID', 'FullName', 'Mobile', 'Is_Deleted', 'Deleted_At', 'Deleted_By', 'Delete_Reason', 'UpdatedAt',
    ],
    Documents: [
      'DocumentID', 'FileName', 'DocumentType', 'Is_Deleted', 'Deleted_At', 'Deleted_By', 'Delete_Reason', 'UpdatedAt',
    ],
    Team_Contacts: ['ContactID', 'NameEnglish', 'Phone'],
    Live_Assigned_Bikes: ['AssignmentID', 'RiderID', 'BikeID', 'RegistrationNumber', 'AssignmentStatus', 'Is_Deleted'],
    Handover: ['HandoverID', 'RiderID', 'BikeID', 'RegistrationNumber', 'Is_Deleted'],
    Receiving: ['ReceivingID', 'RiderID', 'BikeID', 'RegistrationNumber', 'Is_Deleted'],
    Fine_Records: ['Fine_ID', 'Fine_Number', 'FLEDX_Payment_Status', 'Payment_Verification_Status', 'Is_Deleted', 'Deleted_At', 'Deleted_By', 'Delete_Reason', 'UpdatedAt'],
    Fine_Unmatched: ['Unmatched_ID', 'Fine_ID', 'Fine_Number', 'Resolution_Status', 'Is_Deleted'],
    Admin_Users: ['AdminID', 'AdminEmail', 'PasswordHash', 'PINHash', 'Role', 'IsActive', 'Is_Deleted', 'Deleted_At', 'Deleted_By', 'Delete_Reason', 'UpdatedAt'],
    Sync_Deletions: [
      'Deletion_ID', 'Module_Name', 'Sheet_Tab', 'Record_ID', 'Deleted_By', 'Source_System',
      'Deletion_Mode', 'Reason', 'Deleted_At', 'Restored_At', 'Restored_By',
      'Propagated_To_Sheets', 'Propagated_At',
    ],
    Bulk_Import_History: [
      'ImportID', 'TargetModule', 'SourceType', 'DuplicateMode', 'TotalRows',
      'ImportedCount', 'UpdatedCount', 'SkippedCount', 'FailedCount', 'ImportedBy', 'CreatedAt',
    ],
  };

  for (const [k, hdr] of Object.entries(headers)) {
    if (!mock.tabs[k]) mock.tabs[k] = [hdr];
  }

  const getAllRows = (tabName: string) => {
    const vals = mock.tabs[tabName] || [];
    if (vals.length <= 1) return [];
    const hdr = vals[0];
    const out: Array<Record<string, unknown>> = [];
    for (let r = 1; r < vals.length; r++) {
      const obj: Record<string, unknown> = { _rowIndex: r + 1 };
      for (let c = 0; c < hdr.length; c++) {
        obj[hdr[c]] = vals[r]?.[c] ?? '';
      }
      out.push(obj);
    }
    return out;
  };

  const findRowObj = (tabName: string, idCol: string, idVal: string) => {
    const target = String(idVal || '').trim().toUpperCase();
    return getAllRows(tabName).find((r) => String(r[idCol] || '').trim().toUpperCase() === target) || null;
  };

  const ensureSheetWithHeaders = (tabName: string) => {
    if (!mock.tabs[tabName]) mock.tabs[tabName] = [headers[tabName] || []];
    return mock.ss.getSheetByName(tabName)!;
  };

  const appendRowObj = (tabName: string, obj: Record<string, unknown>) => {
    ensureSheetWithHeaders(tabName);
    const hdr = mock.tabs[tabName][0];
    mock.tabs[tabName].push(hdr.map((h) => String(obj[h] ?? '')));
  };

  const updateRowObj = (tabName: string, rowIndex1Based: number, updates: Record<string, unknown>) => {
    const hdr = mock.tabs[tabName][0];
    const targetRow = mock.tabs[tabName][rowIndex1Based - 1];
    if (!targetRow) return;
    for (const [k, v] of Object.entries(updates)) {
      const colIdx = hdr.indexOf(k);
      if (colIdx !== -1) targetRow[colIdx] = String(v ?? '');
    }
  };

  const processedKeys = new Set<string>();
  const contextObj: Record<string, unknown> = {
    console,
    Date,
    Object,
    Array,
    String,
    Number,
    Boolean,
    JSON,
    Math,
    PROP_KEYS: { SPREADSHEET_ID: 'SPREADSHEET_ID' },
    FLEDX_SHEETS: {
      DASHBOARD: 'Dashboard',
      RIDERS: 'Riders',
      RIDER_SESSIONS: 'Rider_Sessions',
      ADMIN_USERS: 'Admin_Users',
      BIKES: 'Bikes',
      HANDOVER: 'Handover',
      RECEIVING: 'Receiving',
      LIVE_ASSIGNED_BIKES: 'Live_Assigned_Bikes',
      BIKE_INSPECTIONS: 'Bike_Inspections',
      MAINTENANCE_HISTORY: 'Maintenance_History',
      MECHANICS: 'Mechanics',
      MECHANIC_JOBS: 'Mechanic_Jobs',
      MECHANIC_ATTENDANCE: 'Mechanic_Attendance',
      MECHANIC_OVERTIME: 'Mechanic_Overtime',
      OIL_CHANGE: 'Oil_Change',
      OIL_CHANGE_INVOICES: 'Oil_Change_Invoices',
      OIL_BASELINE_KM: 'Oil_Baseline_KM',
      OIL_CHANGE_PARTS: 'Oil_Change_Parts',
      RIDER_PART_REQUESTS: 'Rider_Part_Requests',
      REPAIR_REQUESTS: 'Repair_Requests',
      OTHER_PART_REQUESTS: 'Other_Part_Requests',
      PENALTY_RECORDS: 'Penalty_Records',
      FINE_RECORDS: 'Fine_Records',
      FINE_UNMATCHED: 'Fine_Unmatched',
      FINE_PAYMENTS: 'Fine_Payments',
      FINE_INVOICES: 'Fine_Invoices',
      DOCUMENTS: 'Documents',
      REQUESTS: 'Requests',
      TEAM_CONTACTS: 'Team_Contacts',
      EMERGENCY_ALERTS: 'Emergency_Alerts',
      CHAT_MESSAGES: 'Chat_Messages',
      NOTIFICATIONS: 'Notifications',
      PROJECTS: 'Projects',
      BIKE_BRANDS: 'Bike_Brands',
      BIKE_OWNERS: 'Bike_Owners',
      WORK_LOCATIONS: 'Work_Locations',
      SYNC_DELETIONS: 'Sync_Deletions',
      BULK_IMPORT_HISTORY: 'Bulk_Import_History',
    },
    FLEDX_HEADERS: headers,
    SpreadsheetApp: mock.SpreadsheetApp,
    Utilities: { formatDate: (d: Date) => d.toISOString() },
    getProp_: () => 'mock-sheet-id',
    getSpreadsheet_: () => mock.ss,
    ensureSheetWithHeaders_: ensureSheetWithHeaders,
    getAllRows_: getAllRows,
    findRowObj_: findRowObj,
    appendRowObj_: appendRowObj,
    updateRowObj_: updateRowObj,
    sanitizeRider_: (r: Record<string, unknown>) => ({ RiderID: r.RiderID, FullName: r.FullName }),
    withLock_: (fn: () => unknown) => fn(),
    nowDubai_: () => '2026-12-23 12:00:00',
    generateId_: (prefix: string) => `${prefix}-${idSeq++}`,
    hashSecret_: (val: string) => `hash$${val}`,
    verifySecret_: (val: string, hash: string) => hash === `hash$${val}`,
    jsonOk_: (message: string, data: unknown) => ({ success: true, message, data }),
    jsonErr_: (message: string) => ({ success: false, message }),
    logActivity_: () => {},
    appendSyncAuditGas_: () => {},
    applyApprovalDropdowns_: () => {},
    getProcessedIdempotencySet_: () => ({ set: Object.fromEntries([...processedKeys].map((k) => [k, true])) }),
    recordProcessedIdempotencyKey_: (k: string) => { processedKeys.add(k); },
    getOrBumpSyncVersion_: () => ++syncVersionState.version,
    requireAdminSession_: (payload: Record<string, unknown>, roles: string[]) => {
      const role = String(payload?._role || 'SUPER_ADMIN');
      if (roles && !roles.includes(role)) throw new Error('Forbidden');
      return {
        admin: {
          AdminID: String(payload?._adminId || 'ADM-1'),
          AdminEmail: String(payload?._adminEmail || 'super@fledx.ae'),
          Role: role,
        },
      };
    },
  };

  vm.createContext(contextObj);
  const rootDir = path.resolve(process.cwd(), 'google_apps_script');
  for (const file of ['SyncDeletion.gs', 'Sync.gs', 'Admin.gs', 'Mechanic.gs']) {
    const src = fs.readFileSync(path.join(rootDir, file), 'utf8');
    vm.runInContext(src, contextObj, { filename: file });
  }

  return {
    ctx: contextObj as Record<string, (...args: unknown[]) => any>,
    mock,
    getVersion: () => syncVersionState.version,
  };
}

test('TEST 1-5 & 7: GAS permanent delete removes rider row, creates tombstone, survives pull/stale snapshot/bulk import, and keeps sibling rider', () => {
  const { ctx, mock, getVersion } = createGasSandbox({
    Admin_Users: [
      ['AdminID', 'AdminEmail', 'PasswordHash', 'PINHash', 'Role', 'IsActive', 'Is_Deleted'],
      ['ADM-1', 'super@fledx.ae', 'hash$pw', 'hash$1234', 'SUPER_ADMIN', 'TRUE', 'FALSE'],
    ],
    Riders: [
      ['RiderID', 'FullName', 'Mobile', 'Status', 'Is_Deleted', 'Deleted_At', 'Deleted_By', 'Delete_Reason', 'UpdatedAt'],
      ['R-101', 'Ali Delete Me', '+971500000001', 'APPROVED', 'FALSE', '', '', '', '2026-12-01 00:00:00'],
      ['R-102', 'Omar Keep Me', '+971500000002', 'APPROVED', 'FALSE', '', '', '', '2026-12-01 00:00:00'],
    ],
  });

  const beforeVersion = getVersion();
  // TEST 1: Permanent delete rider R-101
  const delRes = ctx.handlePermanentDeleteRecord_({
    moduleName: 'Riders',
    recordId: 'R-101',
    reason: 'Left company',
  });
  assert.equal(delRes.success, true);
  assert.equal(delRes.data.verifiedGone, true);
  assert.equal(delRes.data.deletedCount, 1);
  assert.ok(getVersion() > beforeVersion);
  assert.ok(mock.getFlushCount() > 0);

  // Verify deleted row gone from Google Sheet & sibling R-102 untouched (TEST 7)
  const riderIdsAfterDelete = mock.tabs.Riders.slice(1).map((r) => r[0]);
  assert.deepEqual(riderIdsAfterDelete, ['R-102']);

  // Verify tombstone created in Sync_Deletions
  const tombRows = mock.tabs.Sync_Deletions.slice(1);
  assert.equal(tombRows.length, 1);
  assert.equal(tombRows[0][2], 'Riders');
  assert.equal(tombRows[0][3], 'R-101');
  assert.equal(tombRows[0][6], 'HARD_DELETE');

  // TEST 2 & 3: Reopen/refresh list & pull snapshot never returns R-101
  const listRes = ctx.handleGetAllRiders_({});
  assert.equal(listRes.success, true);
  assert.deepEqual(Array.from(listRes.data.map((r: { RiderID: string }) => r.RiderID)), ['R-102']);

  const pullRes = ctx.handlePullAllToServer_({ AdminEmail: 'super@fledx.ae', Password: 'pw', tabs: ['Riders', 'Sync_Deletions'] });
  assert.equal(pullRes.success, true);
  assert.deepEqual(Array.from(pullRes.data.snapshot.Riders.slice(1).map((r: string[]) => r[0])), ['R-102']);

  // TEST 4 & 5: Stale snapshot push containing R-101 AND missing R-101 tombstone MUST NOT resurrect R-101
  const stalePush = ctx.handleSyncFromServer_({
    AdminEmail: 'super@fledx.ae',
    Password: 'pw',
    snapshot: {
      Riders: [
        mock.tabs.Riders[0],
        ['R-101', 'Ghost Ali', '+971500000001', 'APPROVED', 'FALSE', '', '', '', '2026-12-01 00:00:00'],
        ['R-102', 'Omar Keep Me', '+971500000002', 'APPROVED', 'FALSE', '', '', '', '2026-12-01 00:00:00'],
      ],
      Sync_Deletions: [mock.tabs.Sync_Deletions[0]], // stale empty tombstones
    },
  });
  assert.equal(stalePush.success, true);
  assert.deepEqual(Array.from(mock.tabs.Riders.slice(1).map((r) => r[0])), ['R-102']);
  assert.equal(mock.tabs.Sync_Deletions.slice(1).length, 1);

  // Stale incremental CREATE event for R-101 MUST be blocked by tombstone
  const incRes = ctx.handleSyncIncrementalEvents_({
    AdminEmail: 'super@fledx.ae',
    Password: 'pw',
    events: [
      {
        Idempotency_Key: 'stale-evt-1',
        Sheet_Tab: 'Riders',
        Record_ID: 'R-101',
        Operation: 'CREATE',
        Payload_JSON: { RiderID: 'R-101', FullName: 'Zombie Ali' },
      },
    ],
  });
  assert.equal(incRes.success, true);
  assert.deepEqual(Array.from(mock.tabs.Riders.slice(1).map((r) => r[0])), ['R-102']);

  // Bulk import without allowRestoreTombstone MUST skip R-101
  const bulkRes = ctx.handleBulkImportData_({
    targetModule: 'Riders',
    duplicateMode: 'UPDATE',
    rows: [
      { RiderID: 'R-101', FullName: 'Bulk Zombie Ali' },
      { RiderID: 'R-103', FullName: 'New Rider' },
    ],
  });
  assert.equal(bulkRes.success, true);
  assert.equal(bulkRes.data.skippedCount, 1);
  assert.equal(bulkRes.data.importedCount, 1);
  assert.deepEqual(Array.from(mock.tabs.Riders.slice(1).map((r) => r[0])), ['R-102', 'R-103']);
});

test('TEST 6: GAS permanent delete works for Bikes, Mechanics, Documents, and Team_Contacts without touching siblings', () => {
  const { ctx, mock } = createGasSandbox({
    Bikes: [
      ['BikeID', 'RegistrationNumber', 'BikeStatus', 'Is_Deleted'],
      ['BIKE-1', 'AD-11111', 'AVAILABLE', 'FALSE'],
      ['BIKE-2', 'AD-22222', 'AVAILABLE', 'FALSE'],
    ],
    Mechanics: [
      ['MechanicID', 'FullName', 'Is_Deleted'],
      ['MECH-1', 'Delete Mech', 'FALSE'],
      ['MECH-2', 'Keep Mech', 'FALSE'],
    ],
    Documents: [
      ['DocumentID', 'FileName', 'Is_Deleted'],
      ['DOC-1', 'old.pdf', 'FALSE'],
      ['DOC-2', 'keep.pdf', 'FALSE'],
    ],
    Team_Contacts: [
      ['ContactID', 'NameEnglish', 'Phone'],
      ['CON-1', 'Delete Contact', '111'],
      ['CON-2', 'Keep Contact', '222'],
    ],
  });

  assert.equal(ctx.handlePermanentDeleteRecord_({ moduleName: 'Bikes', recordId: 'BIKE-1' }).success, true);
  assert.deepEqual(mock.tabs.Bikes.slice(1).map((r) => r[0]), ['BIKE-2']);

  assert.equal(ctx.handlePermanentDeleteRecord_({ moduleName: 'Mechanics', recordId: 'MECH-1' }).success, true);
  assert.deepEqual(mock.tabs.Mechanics.slice(1).map((r) => r[0]), ['MECH-2']);

  assert.equal(ctx.handlePermanentDeleteRecord_({ moduleName: 'Documents', recordId: 'DOC-1' }).success, true);
  assert.deepEqual(mock.tabs.Documents.slice(1).map((r) => r[0]), ['DOC-2']);

  assert.equal(ctx.handleAdminDeleteTeamContact_({ ContactID: 'CON-1' }).success, true);
  assert.deepEqual(mock.tabs.Team_Contacts.slice(1).map((r) => r[0]), ['CON-2']);
});

test('Node syncEngine: HARD_DELETE tombstone never downgrades to SOFT_DELETE and blocks snapshot resurrection', () => {
  const db: Record<string, any> = {
    Riders: [
      { RiderID: 'R-999', FullName: 'Ghost Rider', Is_Deleted: 'FALSE' },
      { RiderID: 'R-100', FullName: 'Real Rider', Is_Deleted: 'FALSE' },
    ],
    Bikes: [],
    Live_Assigned_Bikes: [],
    Admin_Users: [
      { AdminID: 'ADM-1', Role: 'SUPER_ADMIN', IsActive: 'TRUE', Is_Deleted: 'FALSE' },
    ],
    Sync_Deletions: [],
  };

  let n = 1;
  recordSyncDeletion(db, {
    moduleName: 'Riders',
    recordId: 'R-999',
    deletedBy: 'super@fledx.ae',
    sourceSystem: 'ADMIN_PANEL',
    deletionMode: 'HARD_DELETE',
    reason: 'Permanent',
    nowTs: '2026-12-23 12:00:00',
    generateIdFn: (p) => `${p}-${n++}`,
  });
  // Attempt to downgrade with SOFT_DELETE
  recordSyncDeletion(db, {
    moduleName: 'Riders',
    recordId: 'R-999',
    deletedBy: 'stale@fledx.ae',
    sourceSystem: 'ADMIN_PANEL',
    deletionMode: 'SOFT_DELETE',
    reason: 'Stale',
    nowTs: '2026-12-23 12:05:00',
    generateIdFn: (p) => `${p}-${n++}`,
  });
  assert.equal(isRecordTombstoned(db, 'Riders', 'R-999')?.Deletion_Mode, 'HARD_DELETE');

  // Outbound snapshot MUST exclude HARD_DELETE tombstoned R-999 while keeping R-100
  const snapshot = buildSheetSnapshotPayload(db as unknown as FledxDatabase, false);
  const riderIds = snapshot.Riders.slice(1).map((row) => row[0]);
  assert.deepEqual(riderIds, ['R-100']);

  // Last active SUPER_ADMIN deletion must be blocked
  const adminGuard = validateDeletionAllowed(db, 'Admin_Users', db.Admin_Users[0]);
  assert.equal(adminGuard.allowed, false);
});
