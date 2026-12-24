import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SHEET_HEADERS,
  buildSettingsPlainTextFormatRequest,
  buildSheetSnapshotPayload,
  verifySettingsHeartbeatReadback,
} from './googleSheetsSync';
import type { FledxDatabase } from './fledxEngine';

function createEmptyDb(): FledxDatabase {
  return {
    Riders: [],
    Bikes: [],
    Handover: [],
    Receiving: [],
    Live_Assigned_Bikes: [],
    Documents: [],
    Bike_Inspections: [],
    Maintenance_History: [],
    Penalty_Records: [],
    Oil_Change: [],
    Oil_Baseline_KM: [],
    Requests: [],
    Notifications: [],
    Chat_Messages: [],
    Emergency_Alerts: [],
    Mechanics: [],
    Mechanic_Assignments: [],
    Mechanic_Attendance: [],
    Mechanic_Jobs: [],
    Mechanic_Overtime: [],
    Oil_Change_Parts: [],
    Oil_Change_Part_Usage: [],
    Parts_Price_History: [],
    Rider_Part_Requests: [],
    Repair_Requests: [],
    Other_Part_Requests: [],
    Oil_Change_Invoices: [],
    Projects: [],
    Bike_Brands: [],
    Bike_Owners: [],
    Work_Locations: [],
    Settings: [],
    Admin_Users: [],
    Activity_Logs: [],
    Team_Contacts: [],
    File_Registry: [],
    Bulk_Import_History: [],
    Bulk_Export_History: [],
    Report_History: [],
    Files: {},
    Sessions: {},
  };
}

test('SHEET_HEADERS includes all 19 Emergency_Alerts columns and Apps Script matching Bulk_Import_History columns', () => {
  assert.deepEqual(SHEET_HEADERS.Emergency_Alerts, [
    'AlertID', 'RiderID', 'RiderName', 'BikeID', 'RegistrationNumber',
    'AlertType', 'Description', 'MediaFileID', 'MediaType', 'Status',
    'AdminRemarks', 'CreatedAt',
    'Latitude', 'Longitude', 'Accuracy', 'Address', 'LocationTimestamp', 'GoogleMapsUrl', 'HasLocation',
  ]);
  assert.equal(SHEET_HEADERS.Emergency_Alerts.length, 19);

  assert.deepEqual(SHEET_HEADERS.Bulk_Import_History, [
    'ImportID', 'TargetModule', 'SourceType', 'DuplicateMode', 'TotalRows', 'ImportedCount',
    'UpdatedCount', 'SkippedCount', 'FailedCount', 'ImportedBy', 'CreatedAt',
  ]);
  assert.equal(SHEET_HEADERS.Bulk_Import_History.length, 11);
});

test('buildSheetSnapshotPayload serializes Emergency_Alerts location fields and maps Bulk_Import_History ModuleName/UploadedBy', () => {
  const db = createEmptyDb();
  db.Emergency_Alerts.push({
    AlertID: 'ALT-1',
    RiderID: 'RDR-1',
    RiderName: 'Ali',
    BikeID: 'BIKE-1',
    RegistrationNumber: 'DXB-101',
    AlertType: 'ACCIDENT',
    Description: 'Minor flat tire',
    MediaFileID: '',
    MediaType: '',
    Status: 'OPEN',
    AdminRemarks: '',
    CreatedAt: '2026-12-16 12:00:00',
    Latitude: '25.2048',
    Longitude: '55.2708',
    Accuracy: '12',
    Address: 'Dubai',
    LocationTimestamp: '2026-12-16 12:00:00',
    GoogleMapsUrl: 'https://www.google.com/maps?q=25.2048,55.2708',
    HasLocation: true,
  });

  db.Bulk_Import_History?.push({
    ImportID: 'IMP-1',
    ModuleName: 'Riders',
    SourceType: 'CSV',
    TotalRows: 10,
    ImportedCount: 8,
    UpdatedCount: 1,
    SkippedCount: 1,
    FailedCount: 0,
    DuplicateMode: 'SKIP',
    UploadedBy: 'admin@fledx.ae',
    CreatedAt: '2026-12-16 12:05:00',
  });

  const snapshot = buildSheetSnapshotPayload(db, false);
  assert.equal(snapshot.Emergency_Alerts.length, 2);
  assert.equal(snapshot.Emergency_Alerts[0].length, 19);
  assert.deepEqual(snapshot.Emergency_Alerts[1], [
    'ALT-1', 'RDR-1', 'Ali', 'BIKE-1', 'DXB-101',
    'ACCIDENT', 'Minor flat tire', '', '', 'OPEN',
    '', '2026-12-16 12:00:00',
    '25.2048', '55.2708', '12', 'Dubai', '2026-12-16 12:00:00', 'https://www.google.com/maps?q=25.2048,55.2708', 'TRUE',
  ]);

  assert.equal(snapshot.Bulk_Import_History.length, 2);
  assert.equal(snapshot.Bulk_Import_History[0].length, 11);
  assert.deepEqual(snapshot.Bulk_Import_History[1], [
    'IMP-1', 'Riders', 'CSV', 'SKIP', 10, 8, 1, 1, 0, 'admin@fledx.ae', '2026-12-16 12:05:00',
  ]);
});

test('buildSettingsPlainTextFormatRequest targets Settings!B2:B500 with TEXT (@) format', () => {
  const req = buildSettingsPlainTextFormatRequest(42) as {
    repeatCell: {
      range: { sheetId: number; startRowIndex: number; startColumnIndex: number; endColumnIndex: number };
      cell: { userEnteredFormat: { numberFormat: { type: string; pattern: string } } };
    };
  };
  assert.equal(req.repeatCell.range.sheetId, 42);
  assert.equal(req.repeatCell.range.startRowIndex, 1);
  assert.equal(req.repeatCell.range.startColumnIndex, 1);
  assert.equal(req.repeatCell.range.endColumnIndex, 2);
  assert.equal(req.repeatCell.cell.userEnteredFormat.numberFormat.type, 'TEXT');
  assert.equal(req.repeatCell.cell.userEnteredFormat.numberFormat.pattern, '@');
});

test('verifySettingsHeartbeatReadback verifies live Asia/Dubai timestamp and rejects stale or missing values', () => {
  const startMs = Date.parse('2026-12-17T02:24:46+04:00');
  const endMs = Date.parse('2026-12-17T02:24:53+04:00');

  const okRes = verifySettingsHeartbeatReadback(
    [
      ['SettingKey', 'SettingValue', 'Description'],
      ['COMPANY_NAME', 'FLEDX Delivery Service', 'Name'],
      ['LAST_CONNECTION_TEST', '2026-12-17 02:24:51', 'Timestamp'],
    ],
    startMs,
    endMs
  );
  assert.equal(okRes.verified, true);
  assert.equal(okRes.readBackValue, '2026-12-17 02:24:51');

  const staleRes = verifySettingsHeartbeatReadback(
    [
      ['SettingKey', 'SettingValue', 'Description'],
      ['LAST_CONNECTION_TEST', '2026-12-17 02:10:00', 'Timestamp'],
    ],
    startMs,
    endMs
  );
  assert.equal(staleRes.verified, false);

  const missingRes = verifySettingsHeartbeatReadback(
    [['SettingKey', 'SettingValue', 'Description']],
    startMs,
    endMs
  );
  assert.equal(missingRes.verified, false);
});
