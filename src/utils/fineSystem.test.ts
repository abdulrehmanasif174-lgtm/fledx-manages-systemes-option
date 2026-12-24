import test from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import {
  ABU_DHABI_FINE_COLUMNS,
  buildReportingPeriod,
  doPlateNumbersMatch,
  normalizeFineDate,
  parseAbuDhabiFineFile,
} from './fineImportParser';
import {
  detectDuplicateFine,
  isRiderAuthorizedForFine,
  matchFineToBikeAndRider,
  type MatchingDbContext,
} from './fineMatching';
import { buildFineInvoiceViewModel } from './fineInvoiceData';
import { handleFineAction, type FineEngineContext } from '../server/fineService';

async function buildAbuDhabiWorkbookBuffer(
  rows: Array<Partial<Record<(typeof ABU_DHABI_FINE_COLUMNS)[number], unknown>>>,
  sheetName = 'report'
): Promise<Uint8Array> {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet(sheetName);
  ws.addRow([...ABU_DHABI_FINE_COLUMNS]);
  for (const r of rows) {
    ws.addRow(ABU_DHABI_FINE_COLUMNS.map((col) => (r[col] !== undefined ? r[col] : '')));
  }
  const ab = await wb.xlsx.writeBuffer();
  return new Uint8Array(ab);
}

test('parses official Abu Dhabi 22-column Excel "report" worksheet accurately', async () => {
  const buf = await buildAbuDhabiWorkbookBuffer([
    {
      'Fine Number': 'AD-998877',
      Status: 'Payable',
      'Black Points': 4,
      'Black Points Expiry Date': '2027-11-10',
      Source: 'Abu Dhabi Police',
      'Plate Number': 'AD 44551',
      'Plate Source': 'Abu Dhabi',
      'Plate Color': 'Red',
      'Plate Kind': 'Motorcycle',
      'Ticket Type': 'Camera',
      Date: '14/11/2026',
      'Ticket Time': '14:35:00',
      'Discount Rate': '35%',
      'Discount Expiry Date': '2027-01-14',
      Amount: 600,
      'Late Charges': 50,
      'Total Amount': 650,
      'Total Amount after Discount': 440,
      'Fine Location': 'Corniche Road Abu Dhabi',
      'Fine Description': 'Exceeding speed limit by 20 km/h',
      'Driver Traffic File Number': '10293847',
      'Vehicle Owner Traffic File Number': '55667788',
    },
  ]);

  const parsed = await parseAbuDhabiFineFile({
    fileBuffer: buf,
    fileName: 'abudhabi_fines_dec.xlsx',
  });

  assert.equal(parsed.worksheetName, 'report');
  assert.equal(parsed.missingColumns.length, 0);
  assert.equal(parsed.totalRows, 1);
  assert.equal(parsed.validRows, 1);

  const row = parsed.rows[0];
  assert.equal(row.fineNumber, 'AD-998877');
  assert.equal(row.blackPoints, 4);
  assert.equal(row.originalFineDate, '2026-11-14');
  assert.equal(row.plateNumber, 'AD 44551');
  assert.equal(row.plateNormalized, 'AD44551');
  assert.equal(row.amount, 600);
  assert.equal(row.lateCharges, 50);
  assert.equal(row.totalAmount, 650);
  assert.equal(row.totalAmountAfterDiscount, 440);
  assert.equal(row.rawFields['Fine Description'], 'Exceeding speed limit by 20 km/h');
  assert.equal(row.rawFields['Vehicle Owner Traffic File Number'], '55667788');
});

test('separates Reporting Period from preserved Original Fine Date and handles Excel serial dates', () => {
  const period = buildReportingPeriod('December', 2026);
  assert.equal(period.reportingMonth, 'December');
  assert.equal(period.reportingYear, 2026);
  assert.equal(period.reportingPeriod, 'December 2026');

  // 46340 in Excel serial date ~ 2026-11-14
  const serialIso = normalizeFineDate(46340);
  assert.equal(serialIso, '2026-11-14');
  assert.notEqual(serialIso, '2026-12-01');
});

test('matches historical rider based on Original Fine Date and sends overlap or unknown plates to unmatched', () => {
  const db: MatchingDbContext = {
    Bikes: [
      { BikeID: 'BIKE-101', RegistrationNumber: 'AD 44551', BikeBrand: 'Honda 150', BikeOwner: 'FLEDX Delivery Service' },
      { BikeID: 'BIKE-202', RegistrationNumber: 'AD 77889', BikeBrand: 'Saniya', BikeOwner: 'Easy Lease' },
    ],
    Riders: [
      { RiderID: 'FLD-1001', FullName: 'Ali Khan', Mobile: '+971501112233', Project: 'NOON FOOD', BikeOwner: 'FLEDX Delivery Service' },
      { RiderID: 'FLD-1002', FullName: 'Omar Hassan', Mobile: '+971502223344', Project: 'TALABAT', BikeOwner: 'FLEDX Delivery Service' },
    ],
    Handover: [
      { BikeID: 'BIKE-101', RegistrationNumber: 'AD 44551', RiderID: 'FLD-1001', RiderName: 'Ali Khan', HandoverDate: '2026-10-01', Project: 'NOON FOOD' },
      { BikeID: 'BIKE-101', RegistrationNumber: 'AD 44551', RiderID: 'FLD-1002', RiderName: 'Omar Hassan', HandoverDate: '2026-11-20', Project: 'TALABAT' },
      // Overlapping riders on BIKE-202 for ambiguity test
      { BikeID: 'BIKE-202', RegistrationNumber: 'AD 77889', RiderID: 'FLD-1001', RiderName: 'Ali Khan', HandoverDate: '2026-11-01' },
      { BikeID: 'BIKE-202', RegistrationNumber: 'AD 77889', RiderID: 'FLD-1002', RiderName: 'Omar Hassan', HandoverDate: '2026-11-05' },
    ],
    Receiving: [
      { BikeID: 'BIKE-101', RegistrationNumber: 'AD 44551', RiderID: 'FLD-1001', ReceivingDate: '2026-11-18' },
      { BikeID: 'BIKE-202', RegistrationNumber: 'AD 77889', RiderID: 'FLD-1001', ReceivingDate: '2026-11-15' },
    ],
  };

  // Fine on 2026-11-14 belongs strictly to FLD-1001, even though FLD-1002 took bike on 2026-11-20
  const m1 = matchFineToBikeAndRider(db, { plateNumber: 'AD-44551', originalFineDate: '2026-11-14' });
  assert.equal(m1.matched, true);
  assert.equal(m1.riderId, 'FLD-1001');
  assert.equal(m1.projectName, 'NOON FOOD');

  // Fine on 2026-11-25 belongs to FLD-1002
  const m2 = matchFineToBikeAndRider(db, { plateNumber: 'AD 44551', originalFineDate: '2026-11-25' });
  assert.equal(m2.matched, true);
  assert.equal(m2.riderId, 'FLD-1002');

  // Fine on unknown plate -> UNMATCHED_BIKE
  const mUnknown = matchFineToBikeAndRider(db, { plateNumber: 'DXB 99999', originalFineDate: '2026-11-14' });
  assert.equal(mUnknown.matched, false);
  assert.equal(mUnknown.matchStatus, 'UNMATCHED_BIKE');

  // Fine on BIKE-202 during overlapping assignments -> AMBIGUOUS_OVERLAP
  const mOverlap = matchFineToBikeAndRider(db, { plateNumber: 'AD 77889', originalFineDate: '2026-11-10' });
  assert.equal(mOverlap.matched, false);
  assert.equal(mOverlap.matchStatus, 'AMBIGUOUS_OVERLAP');

  // Strict rider isolation check
  const fineRow = { Fine_ID: 'FIN-1', Rider_ID: 'FLD-1001', Plate_Number: 'AD 44551', Original_Fine_Date: '2026-11-14' };
  assert.equal(isRiderAuthorizedForFine(db, fineRow, 'FLD-1001'), true);
  assert.equal(isRiderAuthorizedForFine(db, fineRow, 'FLD-1002'), false);
});

test('detects duplicate fine numbers with authority source and builds exact authority financial summary', () => {
  const dup = detectDuplicateFine(
    [
      {
        Fine_ID: 'FIN-1001',
        Fine_Number: 'AD-998877',
        Source: 'Abu Dhabi Police',
        Import_ID: 'IMP-DEC-01',
        Invoice_Number: 'INV-FIN-001',
      },
    ],
    'AD-998877',
    'Abu Dhabi Police'
  );
  assert.equal(dup.isDuplicate, true);
  assert.equal(dup.previousImportId, 'IMP-DEC-01');
  assert.equal(dup.existingInvoiceNumber, 'INV-FIN-001');

  const noDup = detectDuplicateFine(
    [{ Fine_ID: 'FIN-1001', Fine_Number: 'AD-998877', Source: 'Abu Dhabi Police' }],
    'AD-998877',
    'Dubai RTA'
  );
  assert.equal(noDup.isDuplicate, false);

  const vm = buildFineInvoiceViewModel({
    Fine_ID: 'FIN-1001',
    Fine_Number: 'AD-998877',
    Invoice_Number: 'INV-FIN-001',
    Amount: 600,
    Late_Charges: 0,
    Total_Amount: 600,
    Total_Amount_After_Discount: 390,
    Discount_Rate: '35%',
    Black_Points: 4,
    Status: 'Payable',
    FLEDX_Payment_Status: 'Unpaid',
  });
  assert.equal(vm.originalAmount, 600);
  assert.equal(vm.totalAmountAfterDiscount, 390);
  assert.equal(vm.blackPoints, 4);
  assert.equal(vm.authorityStatus, 'Payable');
  assert.equal(vm.fledxPaymentStatus, 'Unpaid');
});

test('matches UAE prefix plates cleanly and shows assigned bike fines to the rider holding that bike', () => {
  assert.equal(doPlateNumbersMatch('5/70166', '70166'), true);
  assert.equal(doPlateNumbersMatch('AD 70166', '70166'), true);
  assert.equal(doPlateNumbersMatch('AD70166', '70166'), true);
  assert.equal(doPlateNumbersMatch('51234', '61234'), false);

  const db: MatchingDbContext = {
    Bikes: [
      { BikeID: 'BIKE-70166', RegistrationNumber: '70166', BikeBrand: 'Saniya', BikeOwner: 'FLEDX Delivery Service' },
      { BikeID: 'BIKE-70199', RegistrationNumber: '70199', BikeBrand: 'Honda 150', BikeOwner: 'FLEDX Delivery Service' },
    ],
    Riders: [
      { RiderID: '1234', FullName: 'Abdulrehman Asif', Mobile: '+971501111111', Project: 'NOON FOOD' },
      { RiderID: '1500', FullName: 'Hamza', Mobile: '+971502222222', Project: 'TALABAT' },
    ],
    Handover: [
      { BikeID: 'BIKE-70166', RegistrationNumber: '70166', RiderID: 'OLD-99', HandoverDate: '2026-09-01' },
    ],
    Receiving: [
      { BikeID: 'BIKE-70166', RegistrationNumber: '70166', RiderID: 'OLD-99', ReceivingDate: '2026-10-01' },
    ],
    Live_Assigned_Bikes: [
      {
        AssignmentID: 'ASN-1',
        RiderID: '1234',
        BikeID: 'BIKE-70166',
        RegistrationNumber: '70166',
        AssignedDate: '2026-11-28',
        AssignmentStatus: 'ACTIVE',
      },
      {
        AssignmentID: 'ASN-2',
        RiderID: '1500',
        BikeID: 'BIKE-70199',
        RegistrationNumber: '70199',
        AssignedDate: '2026-11-28',
        AssignmentStatus: 'ACTIVE',
      },
    ],
  };

  // After closed handover/receiving, active Live_Assigned_Bikes still matches Rider 1234 on subsequent fine date
  const postAssignMatch = matchFineToBikeAndRider(db, { plateNumber: '5/70166', originalFineDate: '2026-12-05' });
  assert.equal(postAssignMatch.matched, true);
  assert.equal(postAssignMatch.riderId, '1234');
  assert.equal(postAssignMatch.bikeId, 'BIKE-70166');

  // Unmatched fine on bike 70166 (no Rider_ID, no date or unmatched date) is visible ONLY to Rider 1234 who holds 70166
  const unmatchedFineOn70166 = {
    Fine_ID: 'FIN-70166-1',
    Plate_Number: 'AD 70166',
    Bike_Number: '70166',
    Rider_ID: '',
    Original_Fine_Date: '2026-11-10',
    Match_Status: 'UNMATCHED_ASSIGNMENT',
  };
  assert.equal(isRiderAuthorizedForFine(db, unmatchedFineOn70166, '1234'), true);
  assert.equal(isRiderAuthorizedForFine(db, unmatchedFineOn70166, '1500'), false);

  // Fine on bike 70199 is visible ONLY to Rider 1500
  const fineOn70199 = {
    Fine_ID: 'FIN-70199-1',
    Plate_Number: '5/70199',
    Rider_ID: '',
    Original_Fine_Date: '',
  };
  assert.equal(isRiderAuthorizedForFine(db, fineOn70199, '1500'), true);
  assert.equal(isRiderAuthorizedForFine(db, fineOn70199, '1234'), false);
});

test('riderGetMyFines and getFineInvoiceDetail expose assigned bike fines to the rider holding that bike', async () => {
  const mockDb: Record<string, any> = {
    Riders: [
      { RiderID: '1234', FullName: 'Abdulrehman Asif', Mobile: '+971501111111', Status: 'APPROVED' },
      { RiderID: '1500', FullName: 'Hamza', Mobile: '+971502222222', Status: 'APPROVED' },
    ],
    Bikes: [
      { BikeID: 'BIKE-70166', RegistrationNumber: '70166', BikeBrand: 'Saniya', BikeOwner: 'FLEDX Delivery Service' },
      { BikeID: 'BIKE-70199', RegistrationNumber: '70199', BikeBrand: 'Honda 150', BikeOwner: 'FLEDX Delivery Service' },
    ],
    Live_Assigned_Bikes: [
      {
        AssignmentID: 'ASN-1',
        RiderID: '1234',
        BikeID: 'BIKE-70166',
        RegistrationNumber: '70166',
        BikeBrand: 'Saniya',
        AssignedDate: '2026-11-28',
        AssignmentStatus: 'ACTIVE',
      },
      {
        AssignmentID: 'ASN-2',
        RiderID: '1500',
        BikeID: 'BIKE-70199',
        RegistrationNumber: '70199',
        BikeBrand: 'Honda 150',
        AssignedDate: '2026-11-28',
        AssignmentStatus: 'ACTIVE',
      },
    ],
    Fine_Records: [
      {
        Fine_ID: 'FIN-1',
        Fine_Number: 'AD-70166-01',
        Invoice_Number: 'INV-FIN-2026-1001',
        Source: 'Abu Dhabi Police',
        Plate_Number: '5/70166',
        Bike_Number: '70166',
        Bike_ID: 'BIKE-70166',
        Rider_ID: '',
        Original_Fine_Date: '2026-11-10',
        Amount: 400,
        Total_Amount: 400,
        Total_Amount_After_Discount: 260,
        Black_Points: 2,
        FLEDX_Payment_Status: 'Unpaid',
        Is_Deleted: 'FALSE',
      },
      {
        Fine_ID: 'FIN-2',
        Fine_Number: 'AD-70199-01',
        Invoice_Number: 'INV-FIN-2026-1002',
        Source: 'Abu Dhabi Police',
        Plate_Number: '70199',
        Bike_Number: '70199',
        Bike_ID: 'BIKE-70199',
        Rider_ID: '',
        Original_Fine_Date: '2026-12-01',
        Amount: 300,
        Total_Amount: 300,
        Total_Amount_After_Discount: 195,
        Black_Points: 0,
        FLEDX_Payment_Status: 'Unpaid',
        Is_Deleted: 'FALSE',
      },
    ],
    Fine_Invoices: [],
    Fine_Payments: [],
    Sessions: {
      'tok-1234': { type: 'RIDER', subjectId: '1234', expiresAt: Date.now() + 60_000 },
      'tok-1500': { type: 'RIDER', subjectId: '1500', expiresAt: Date.now() + 60_000 },
    },
    Settings: [],
  };

  const ctx: FineEngineContext = {
    loadDb: () => mockDb,
    saveDb: () => {},
    withLock: async <T>(fn: () => Promise<T> | T) => await fn(),
    nowDubai: () => '2026-12-17 12:00:00',
    generateId: (p: string) => `${p}-TEST`,
    hashSecret: (s: string) => s,
    verifySecret: (s: string, h: unknown) => s === String(h || ''),
    requireAdmin: () => {
      throw new Error('Admin not expected');
    },
    requireRider: (db, token) => {
      const sess = db.Sessions[String(token)];
      const rider = db.Riders.find((r: any) => r.RiderID === sess.subjectId);
      return { rider, session: sess };
    },
    logActivity: () => {},
    addNotification: () => {},
    triggerSync: () => {},
    createSession: () => ({ token: 'tok-test', expiresAt: Date.now() + 60_000 }),
    purgeSubjectSessions: () => 0,
    ok: (message: string, data: unknown = null) => ({ success: true, message, data }),
    err: (message: string, data: unknown = null) => ({ success: false, message, data }),
    savePrivateFileWithDriveSync: async () => {
      throw new Error('Not used');
    },
    storageFolders: { FINE_PAYMENTS: '/tmp', OTHER_DOCUMENTS: '/tmp' },
  };

  const res1234 = await handleFineAction(ctx, 'riderGetMyFines', { token: 'tok-1234' });
  assert.equal(res1234.success, true);
  assert.equal(res1234.data.assignedBike.RegistrationNumber, '70166');
  assert.equal(res1234.data.fines.length, 1);
  assert.equal(res1234.data.fines[0].Fine_ID, 'FIN-1');
  assert.equal(res1234.data.fines[0].Rider_ID, '1234');
  assert.equal(res1234.data.summary.pendingAmount, 260);

  const res1500 = await handleFineAction(ctx, 'riderGetMyFines', { token: 'tok-1500' });
  assert.equal(res1500.success, true);
  assert.equal(res1500.data.fines.length, 1);
  assert.equal(res1500.data.fines[0].Fine_ID, 'FIN-2');

  const invAllowed = await handleFineAction(ctx, 'getFineInvoiceDetail', { token: 'tok-1234', Fine_ID: 'FIN-1' });
  assert.equal(invAllowed.success, true);
  const invBlocked = await handleFineAction(ctx, 'getFineInvoiceDetail', { token: 'tok-1234', Fine_ID: 'FIN-2' });
  assert.equal(invBlocked.success, false);
});

test('never blames an unrelated first rider or returned rider when bike has no matching assignment', () => {
  const db: MatchingDbContext = {
    Riders: [
      { RiderID: 'FLD-0001', FullName: 'Unrelated First Rider', Mobile: '+971500000001' },
      { RiderID: 'FLD-0002', FullName: 'Previous Rider', Mobile: '+971500000002' },
    ],
    Bikes: [
      { BikeID: 'BIKE-FREE', RegistrationNumber: 'AD 55500', BikeBrand: 'Saniya' },
      { BikeID: 'BIKE-RET', RegistrationNumber: 'AD 66600', BikeBrand: 'Honda 150' },
    ],
    Handover: [
      { BikeID: 'BIKE-RET', RegistrationNumber: 'AD 66600', RiderID: 'FLD-0002', HandoverDate: '2026-09-01' },
    ],
    Receiving: [
      { BikeID: 'BIKE-RET', RegistrationNumber: 'AD 66600', RiderID: 'FLD-0002', ReceivingDate: '2026-09-30' },
    ],
    Live_Assigned_Bikes: [],
  };

  // Unassigned bike -> UNMATCHED_ASSIGNMENT (must NOT blame FLD-0001)
  const unassigned = matchFineToBikeAndRider(db, { plateNumber: 'AD 55500', originalFineDate: '2026-12-01' });
  assert.equal(unassigned.matched, false);
  assert.equal(unassigned.matchStatus, 'UNMATCHED_ASSIGNMENT');
  assert.equal(unassigned.riderId, '');

  // Bike returned on 2026-09-30 -> fine on 2026-11-15 must NOT blame FLD-0002 or FLD-0001
  const afterReturn = matchFineToBikeAndRider(db, { plateNumber: 'AD 66600', originalFineDate: '2026-11-15' });
  assert.equal(afterReturn.matched, false);
  assert.equal(afterReturn.matchStatus, 'UNMATCHED_ASSIGNMENT');
  assert.equal(afterReturn.riderId, '');
});

test('parses alias CSV headers and persists fine import or rejects invalid files explicitly', async () => {
  const csvAliasContent = [
    'Fine No.,Plate No.,Violation Date,Total,Total After Discount,Location,Description,Black Points',
    'AD-ALIAS-101,5/70166,14/12/2026,400,260,Airport Road,Speeding camera,2',
  ].join('\n');

  const csvBase64 = Buffer.from(csvAliasContent, 'utf8').toString('base64');
  const parsedAlias = await parseAbuDhabiFineFile({
    fileBuffer: Buffer.from(csvAliasContent, 'utf8'),
    fileName: 'alias_fines.csv',
  });
  assert.equal(parsedAlias.totalRows, 1);
  assert.equal(parsedAlias.validRows, 1);
  assert.equal(parsedAlias.rows[0].fineNumber, 'AD-ALIAS-101');
  assert.equal(parsedAlias.rows[0].plateNumber, '5/70166');
  assert.equal(parsedAlias.rows[0].originalFineDate, '2026-12-14');
  assert.equal(parsedAlias.rows[0].totalAmountAfterDiscount, 260);

  let savedCount = 0;
  const mockDb: Record<string, any> = {
    Admin_Users: [{ AdminID: 'ADM-1', AdminEmail: 'admin@fledx.ae', Role: 'SUPER_ADMIN', Status: 'ACTIVE' }],
    Riders: [{ RiderID: '1234', FullName: 'Ali Khan', Mobile: '+971501111111', Project: 'NOON FOOD' }],
    Bikes: [{ BikeID: 'BIKE-70166', RegistrationNumber: '70166', BikeBrand: 'Saniya' }],
    Live_Assigned_Bikes: [
      { RiderID: '1234', BikeID: 'BIKE-70166', RegistrationNumber: '70166', AssignedDate: '2026-11-01', AssignmentStatus: 'ACTIVE' },
    ],
    Handover: [],
    Receiving: [],
    Fine_Records: [],
    Fine_Import_History: [],
    Fine_Unmatched: [],
    Fine_Invoices: [],
    Fine_BlackPoints: [],
    Fine_Audit_Log: [],
    Settings: [],
    Notifications: [],
    Activity_Logs: [],
    Sessions: { 'tok-admin': { type: 'ADMIN', subjectId: 'ADM-1', expiresAt: Date.now() + 60_000 } },
  };

  const ctx: FineEngineContext = {
    loadDb: () => mockDb,
    saveDb: () => {
      savedCount++;
    },
    withLock: async <T>(fn: () => Promise<T> | T) => await fn(),
    nowDubai: () => '2026-12-19 10:00:00',
    generateId: (p: string) => `${p}-ALIAS`,
    hashSecret: (s: string) => s,
    verifySecret: (s: string, h: unknown) => s === String(h || ''),
    requireAdmin: (db, token) => {
      const sess = db.Sessions[String(token)];
      return { admin: db.Admin_Users[0], session: sess };
    },
    requireRider: () => {
      throw new Error('Not used');
    },
    logActivity: () => {},
    addNotification: () => {},
    triggerSync: () => {},
    createSession: () => ({ token: 'tok', expiresAt: Date.now() + 60_000 }),
    purgeSubjectSessions: () => 0,
    ok: (message: string, data: unknown = null) => ({ success: true, message, data }),
    err: (message: string, data: unknown = null) => ({ success: false, message, data }),
    savePrivateFileWithDriveSync: async () => {
      throw new Error('Not used');
    },
    storageFolders: { FINE_PAYMENTS: '/tmp', OTHER_DOCUMENTS: '/tmp' },
  };

  // Invalid CSV with wrong columns must return success: false (never silent 0 saved)
  const badCsvBase64 = Buffer.from('WrongColA,WrongColB\n1,2\n', 'utf8').toString('base64');
  const badRes = await handleFineAction(ctx, 'adminCommitFineImport', {
    token: 'tok-admin',
    FileName: 'bad.csv',
    Base64Data: badCsvBase64,
    ReportingMonth: 'December',
    ReportingYear: 2026,
  });
  assert.equal(badRes.success, false);
  assert.equal(savedCount, 0);

  // Valid alias CSV must save to Fine_Records and update saveDb()
  const goodRes = await handleFineAction(ctx, 'adminCommitFineImport', {
    token: 'tok-admin',
    FileName: 'alias_fines.csv',
    Base64Data: csvBase64,
    ReportingMonth: 'December',
    ReportingYear: 2026,
  });
  assert.equal(goodRes.success, true);
  assert.equal(savedCount, 1);
  assert.equal(mockDb.Fine_Records.length, 1);
  assert.equal(mockDb.Fine_Records[0].Fine_Number, 'AD-ALIAS-101');
  assert.equal(mockDb.Fine_Records[0].Rider_ID, '1234');
});

test('REPLACE_EXISTING archives stale unpaid fines, preserves paid fines, enriches matched rider details, and rematches unmatched fines', async () => {
  let seq = 0;
  let syncCalls = 0;
  const mockDb: any = {
    Admin_Users: [{ AdminID: 'ADM-1', AdminEmail: 'admin@fledx.test', Role: 'SUPER_ADMIN' }],
    Riders: [
      {
        RiderID: '1234',
        FullName: 'Abdulrehman Asif',
        Mobile: '+971501112233',
        Email: 'rider1234@fledx.test',
        WorkLocation: 'Abu Dhabi',
        Project: 'NOON FOOD',
        Status: 'ACTIVE',
      },
    ],
    Bikes: [
      { BikeID: 'BIKE-70166', RegistrationNumber: '70166', BikeBrand: 'Saniya', WorkLocation: 'Abu Dhabi' },
    ],
    Live_Assigned_Bikes: [
      { RiderID: '1234', BikeID: 'BIKE-70166', RegistrationNumber: '70166', AssignedDate: '2026-11-01', AssignmentStatus: 'ACTIVE' },
    ],
    Handover: [],
    Receiving: [],
    Fine_Records: [
      {
        Fine_ID: 'FIN-PAID',
        Fine_Number: 'AD-OLD-PAID',
        Source: 'Abu Dhabi Police',
        Reporting_Period: 'December 2026',
        Plate_Number: '70166',
        Original_Fine_Date: '2026-12-01',
        Match_Status: 'MATCHED',
        Rider_ID: '1234',
        FLEDX_Payment_Status: 'Paid',
        Is_Deleted: 'FALSE',
      },
      {
        Fine_ID: 'FIN-UNPAID-STALE',
        Fine_Number: 'AD-OLD-UNPAID',
        Source: 'Abu Dhabi Police',
        Reporting_Period: 'December 2026',
        Plate_Number: '70166',
        Original_Fine_Date: '2026-12-02',
        Match_Status: 'UNMATCHED_BIKE',
        FLEDX_Payment_Status: 'Unpaid',
        Is_Deleted: 'FALSE',
      },
      {
        Fine_ID: 'FIN-REMATCH',
        Fine_Number: 'AD-NEW-REMATCH',
        Source: 'Abu Dhabi Police',
        Reporting_Period: 'November 2026',
        Plate_Number: 'AD 70166',
        Original_Fine_Date: '2026-11-15',
        Match_Status: 'UNMATCHED_BIKE',
        Rider_ID: '',
        FLEDX_Payment_Status: 'Unpaid',
        Is_Deleted: 'FALSE',
      },
    ],
    Fine_Import_History: [],
    Fine_Unmatched: [
      { Unmatched_ID: 'FUNM-1', Fine_ID: 'FIN-REMATCH', Fine_Number: 'AD-NEW-REMATCH', Resolution_Status: 'OPEN' },
      { Unmatched_ID: 'FUNM-2', Fine_ID: 'FIN-UNPAID-STALE', Fine_Number: 'AD-OLD-UNPAID', Resolution_Status: 'OPEN' },
    ],
    Fine_Invoices: [],
    Fine_BlackPoints: [],
    Fine_Audit_Log: [],
    Settings: [],
    Notifications: [],
    Activity_Logs: [],
    Sessions: { 'tok-admin': { type: 'ADMIN', subjectId: 'ADM-1', expiresAt: Date.now() + 60_000 } },
  };

  const ctx: FineEngineContext = {
    loadDb: () => mockDb,
    saveDb: () => {},
    withLock: async <T>(fn: () => Promise<T> | T) => await fn(),
    nowDubai: () => '2026-12-22 10:00:00',
    generateId: (p: string) => `${p}-${++seq}`,
    hashSecret: (s: string) => s,
    verifySecret: (s: string, h: unknown) => s === String(h || ''),
    requireAdmin: (db, token) => ({ admin: db.Admin_Users[0], session: db.Sessions[String(token)] }),
    requireRider: () => {
      throw new Error('Not used');
    },
    logActivity: () => {},
    addNotification: () => {},
    triggerSync: () => {
      syncCalls++;
    },
    createSession: () => ({ token: 'tok', expiresAt: Date.now() + 60_000 }),
    purgeSubjectSessions: () => 0,
    ok: (message: string, data: unknown = null) => ({ success: true, message, data }),
    err: (message: string, data: unknown = null) => ({ success: false, message, data }),
    savePrivateFileWithDriveSync: async () => {
      throw new Error('Not used');
    },
    storageFolders: { FINE_PAYMENTS: '/tmp', OTHER_DOCUMENTS: '/tmp' },
  };

  // 1) REPLACE_EXISTING upload for December 2026 containing only one new matched fine + one unmatched fine
  const csv = [
    'Fine Number,Source,Plate Number,Date,Amount,Total Amount after Discount,Black Points',
    'AD-DEC-MATCH,Abu Dhabi Police,AD 70166,2026-12-10,400,260,2',
    'AD-DEC-UNM,Abu Dhabi Police,DXB 99999,2026-12-11,300,300,0',
  ].join('\n');

  const repRes = await handleFineAction(ctx, 'adminCommitFineImport', {
    token: 'tok-admin',
    FileName: 'replace_dec.csv',
    Base64Data: Buffer.from(csv, 'utf8').toString('base64'),
    ReportingMonth: 'December',
    ReportingYear: 2026,
    DuplicateMode: 'REPLACE_EXISTING',
  });
  assert.equal(repRes.success, true);
  assert.equal(repRes.data.replacedArchivedCount, 1);

  const paidRec = mockDb.Fine_Records.find((f: any) => f.Fine_ID === 'FIN-PAID');
  const staleUnpaid = mockDb.Fine_Records.find((f: any) => f.Fine_ID === 'FIN-UNPAID-STALE');
  assert.equal(paidRec.Is_Deleted, 'FALSE', 'Paid fine must never be archived during REPLACE_EXISTING');
  assert.equal(staleUnpaid.Is_Deleted, 'TRUE', 'Stale unpaid fine in same period must be archived');

  // 2) adminGetFines matched filter returns enriched Rider details
  const matchedRes = await handleFineAction(ctx, 'adminGetFines', {
    token: 'tok-admin',
    filters: { matchStatus: 'matched' },
  });
  assert.equal(matchedRes.success, true);
  assert.equal(matchedRes.data.matchedCount, 2);
  assert.equal(matchedRes.data.unmatchedCount, 2);
  const decMatched = matchedRes.data.records.find((r: any) => r.Fine_Number === 'AD-DEC-MATCH');
  assert.equal(decMatched.Rider_Name, 'Abdulrehman Asif');
  assert.equal(decMatched.Rider_Email, 'rider1234@fledx.test');
  assert.equal(decMatched.Rider_Location, 'Abu Dhabi');
  assert.equal(decMatched.Rider_Status, 'ACTIVE');
  assert.equal(decMatched.Bike_Brand, 'Saniya');

  // 3) adminGetFines unmatched filter returns only unmatched records
  const unmatchedRes = await handleFineAction(ctx, 'adminGetFines', {
    token: 'tok-admin',
    filters: { matchStatus: 'unmatched' },
  });
  assert.equal(unmatchedRes.data.records.length, 2);

  // 4) adminRematchUnmatchedFines matches FIN-REMATCH and resolves Fine_Unmatched entry
  const rematchRes = await handleFineAction(ctx, 'adminRematchUnmatchedFines', { token: 'tok-admin' });
  assert.equal(rematchRes.success, true);
  assert.equal(rematchRes.data.matchedNow, 1);
  assert.equal(rematchRes.data.stillUnmatched, 1);
  assert.equal(mockDb.Fine_Records.find((f: any) => f.Fine_ID === 'FIN-REMATCH').Rider_ID, '1234');
  assert.equal(mockDb.Fine_Unmatched.find((u: any) => u.Unmatched_ID === 'FUNM-1').Resolution_Status, 'RESOLVED');
  assert.ok(syncCalls >= 2);
});

test('adminBulkFineAction PERMANENT_DELETE enforces SUPER_ADMIN, protects paid fines, removes unmatched rows, and logs HARD_DELETE tombstone', async () => {
  const mockDb: Record<string, any> = {
    Fine_Records: [
      {
        Fine_ID: 'FIN-DEL-1',
        Fine_Number: 'AD-DEL-01',
        Plate_Number: '99901',
        FLEDX_Payment_Status: 'Unpaid',
        Payment_Verification_Status: '',
        Is_Deleted: 'FALSE',
      },
      {
        Fine_ID: 'FIN-PAID-1',
        Fine_Number: 'AD-PAID-01',
        Plate_Number: '99902',
        FLEDX_Payment_Status: 'Paid',
        Payment_Verification_Status: 'APPROVED',
        Is_Deleted: 'FALSE',
      },
    ],
    Fine_Unmatched: [
      { Unmatched_ID: 'FUNM-DEL-1', Fine_ID: 'FIN-DEL-1', Resolution_Status: 'OPEN' },
    ],
    Fine_Audit_Log: [],
    Sync_Deletions: [],
    Sync_Queue: [],
    Sync_Audit: [],
    Sync_Conflicts: [],
    Sync_State_Index: {},
    Processed_Event_Keys: [],
    Settings: [],
  };

  let currentRole = 'ADMIN';
  let seq = 1;
  const ctx: FineEngineContext = {
    loadDb: () => mockDb,
    saveDb: () => {},
    withLock: async <T>(fn: () => Promise<T> | T) => await fn(),
    nowDubai: () => '2026-12-22 12:00:00',
    generateId: (p: string) => `${p}-${seq++}`,
    hashSecret: (s: string) => s,
    verifySecret: (s: string, h: unknown) => s === String(h || ''),
    requireAdmin: () => ({
      admin: { AdminID: 'ADM-T', AdminEmail: 'super@fledx.test', Role: currentRole },
      session: { type: 'ADMIN', subjectId: 'ADM-T', expiresAt: Date.now() + 60_000 },
    }),
    requireRider: () => {
      throw new Error('Rider not expected');
    },
    logActivity: () => {},
    addNotification: () => {},
    triggerSync: () => {},
    createSession: () => ({ token: 'tok', expiresAt: Date.now() + 60_000 }),
    purgeSubjectSessions: () => 0,
    ok: (message: string, data: unknown = null) => ({ success: true, message, data }),
    err: (message: string, data: unknown = null) => ({ success: false, message, data }),
    savePrivateFileWithDriveSync: async () => {
      throw new Error('Not used');
    },
    storageFolders: { FINE_PAYMENTS: '/tmp', OTHER_DOCUMENTS: '/tmp' },
  };

  // Non-super admin must be blocked
  const blockedRes = await handleFineAction(ctx, 'adminBulkFineAction', {
    token: 'tok-admin',
    Fine_IDs: ['FIN-DEL-1'],
    BulkAction: 'PERMANENT_DELETE',
  });
  assert.equal(blockedRes.success, false);
  assert.equal(mockDb.Fine_Records.length, 2);

  // Super admin deletes unpaid fine, paid fine stays protected
  currentRole = 'SUPER_ADMIN';
  const okRes = await handleFineAction(ctx, 'adminBulkFineAction', {
    token: 'tok-super',
    Fine_IDs: ['FIN-DEL-1', 'FIN-PAID-1'],
    BulkAction: 'PERMANENT_DELETE',
  });
  assert.equal(okRes.success, true);
  assert.equal(okRes.data.succeeded, 1);
  assert.equal(okRes.data.failed, 1);
  assert.equal(mockDb.Fine_Records.length, 1);
  assert.equal(mockDb.Fine_Records[0].Fine_ID, 'FIN-PAID-1');
  assert.equal(mockDb.Fine_Unmatched.length, 0);
  assert.equal(mockDb.Sync_Deletions.length, 1);
  assert.equal(mockDb.Sync_Deletions[0].Deletion_Mode, 'HARD_DELETE');
  assert.equal(mockDb.Sync_Deletions[0].Record_ID, 'FIN-DEL-1');
});

test('adminBulkFineAction ARCHIVE_SOFT_DELETE creates SOFT_DELETE tombstone and marks Fine_Unmatched DELETED', async () => {
  const mockDb: Record<string, any> = {
    Fine_Records: [
      {
        Fine_ID: 'FIN-SOFT-1',
        Fine_Number: 'AD-SOFT-01',
        Plate_Number: '88801',
        FLEDX_Payment_Status: 'Unpaid',
        Is_Deleted: 'FALSE',
      },
    ],
    Fine_Unmatched: [
      { Unmatched_ID: 'FUNM-SOFT-1', Fine_ID: 'FIN-SOFT-1', Resolution_Status: 'OPEN' },
    ],
    Fine_Audit_Log: [],
    Sync_Deletions: [],
    Sync_Queue: [],
    Sync_Audit: [],
    Sync_Conflicts: [],
    Sync_State_Index: {},
    Processed_Event_Keys: [],
    Settings: [],
  };

  let seq = 1;
  const ctx: FineEngineContext = {
    loadDb: () => mockDb,
    saveDb: () => {},
    withLock: async <T>(fn: () => Promise<T> | T) => await fn(),
    nowDubai: () => '2026-12-22 12:00:00',
    generateId: (p: string) => `${p}-${seq++}`,
    hashSecret: (s: string) => s,
    verifySecret: (s: string, h: unknown) => s === String(h || ''),
    requireAdmin: () => ({
      admin: { AdminID: 'ADM-T', AdminEmail: 'admin@fledx.test', Role: 'ADMIN' },
      session: { type: 'ADMIN', subjectId: 'ADM-T', expiresAt: Date.now() + 60_000 },
    }),
    requireRider: () => {
      throw new Error('Rider not expected');
    },
    logActivity: () => {},
    addNotification: () => {},
    triggerSync: () => {},
    createSession: () => ({ token: 'tok', expiresAt: Date.now() + 60_000 }),
    purgeSubjectSessions: () => 0,
    ok: (message: string, data: unknown = null) => ({ success: true, message, data }),
    err: (message: string, data: unknown = null) => ({ success: false, message, data }),
    savePrivateFileWithDriveSync: async () => {
      throw new Error('Not used');
    },
    storageFolders: { FINE_PAYMENTS: '/tmp', OTHER_DOCUMENTS: '/tmp' },
  };

  const res = await handleFineAction(ctx, 'adminBulkFineAction', {
    token: 'tok-admin',
    Fine_IDs: ['FIN-SOFT-1'],
    BulkAction: 'ARCHIVE_SOFT_DELETE',
  });
  assert.equal(res.success, true);
  assert.equal(mockDb.Fine_Records[0].Is_Deleted, 'TRUE');
  assert.equal(mockDb.Fine_Unmatched[0].Resolution_Status, 'DELETED');
  assert.equal(mockDb.Sync_Deletions.length, 1);
  assert.equal(mockDb.Sync_Deletions[0].Deletion_Mode, 'SOFT_DELETE');
  assert.equal(mockDb.Sync_Deletions[0].Record_ID, 'FIN-SOFT-1');
});

