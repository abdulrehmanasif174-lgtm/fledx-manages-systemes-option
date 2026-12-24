/**
 * FLEDX DELIVERY SERVICE — Keyed Incremental Bidirectional Sync & Snapshot Sync
 */

var SYNC_TAB_ID_COL_ = {
  Riders: 'RiderID',
  Bikes: 'BikeID',
  Handover: 'HandoverID',
  Receiving: 'ReceivingID',
  Live_Assigned_Bikes: 'AssignmentID',
  Bike_Inspections: 'InspectionID',
  Maintenance_History: 'MaintenanceID',
  Penalty_Records: 'PenaltyID',
  Documents: 'DocumentID',
  Drive_Files: 'File_ID',
  Oil_Change: 'Request_ID',
  Oil_Change_Parts: 'Part_ID',
  Oil_Change_Part_Usage: 'Usage_ID',
  Parts_Price_History: 'History_ID',
  Rider_Part_Requests: 'Part_Req_ID',
  Repair_Requests: 'Repair_Req_ID',
  Other_Part_Requests: 'Other_Part_Req_ID',
  Oil_Change_Invoices: 'Invoice_ID',
  Oil_Baseline_KM: 'BaselineID',
  Requests: 'RequestID',
  Notifications: 'NotificationID',
  Chat_Messages: 'MessageID',
  Emergency_Alerts: 'AlertID',
  Team_Contacts: 'ContactID',
  Mechanics: 'MechanicID',
  Mechanic_Assignments: 'Assignment_ID',
  Mechanic_Attendance: 'AttendanceID',
  Mechanic_Jobs: 'JobID',
  Mechanic_Overtime: 'OvertimeID',
  Projects: 'ProjectID',
  Bike_Brands: 'BrandID',
  Bike_Owners: 'OwnerID',
  Work_Locations: 'LocationID',
  Settings: 'SettingKey',
  Admin_Users: 'AdminID',
  Admin_Sessions: 'Session_ID',
  Admin_Login_History: 'History_ID',
  Activity_Logs: 'LogID',
  Bulk_Import_History: 'ImportID',
  Bulk_Export_History: 'ExportID',
  Report_History: 'ReportID',
  Fine_Records: 'Fine_ID',
  Fine_Invoices: 'Invoice_ID',
  Fine_Import_History: 'Import_ID',
  Fine_Unmatched: 'Unmatched_ID',
  Fine_Payments: 'Payment_ID',
  Fine_BlackPoints: 'BP_ID',
  Fine_Transfer_History: 'Transfer_ID',
  Fine_Audit_Log: 'Audit_ID',
  Rider_Account_Audit: 'Audit_ID',
  Password_Reset_Requests: 'Reset_ID',
  Rider_Sessions: 'Session_ID'
};

function authenticateSyncPayload_(payload) {
  var email = String((payload && payload.AdminEmail) || '').trim().toLowerCase();
  var password = String((payload && payload.Password) || '').trim();
  if (email && password) {
    var admin = findRowObj_(FLEDX_SHEETS.ADMIN_USERS, 'AdminEmail', email);
    if (!admin || String(admin.IsActive).toUpperCase() !== 'TRUE' || !verifySecret_(password, admin.PasswordHash)) {
      throw new Error('Invalid Apps Script Admin email or password.');
    }
    if (['SUPER_ADMIN', 'ADMIN'].indexOf(String(admin.Role || '').toUpperCase()) === -1) {
      throw new Error('Insufficient role permissions for sync.');
    }
    return admin;
  }
  return requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']).admin;
}

function handleSyncIncrementalEvents_(payload) {
  if (!getProp_(PROP_KEYS.SPREADSHEET_ID)) {
    setupFledxSystem();
  }
  var admin = authenticateSyncPayload_(payload);
  var events = Array.isArray(payload && payload.events) ? payload.events : [];
  if (events.length === 0) {
    return jsonOk_('No incremental sync events to apply.', { appliedCount: 0, skippedDuplicates: 0 });
  }

  return withLock_(function () {
    var ss = getSpreadsheet_();
    var processedSet = getProcessedIdempotencySet_().set;
    var appliedCount = 0;
    var skippedDuplicates = 0;
    var blockedDeletions = [];

    for (var i = 0; i < events.length; i++) {
      var ev = events[i] || {};
      var iKey = String(ev.Idempotency_Key || ev.Event_ID || '').trim();
      if (iKey && processedSet[iKey]) {
        skippedDuplicates++;
        continue;
      }

      var tab = String(ev.Sheet_Tab || ev.Entity_Type || '').trim();
      var recordId = String(ev.Record_ID || '').trim();
      var op = String(ev.Operation || 'UPDATE').trim().toUpperCase();
      var idCol = SYNC_TAB_ID_COL_[tab];
      if (!tab || !idCol || !recordId) continue;

      var sheet = ensureSheetWithHeaders_(tab);
      var rowObj = null;
      if (ev.Payload_JSON) {
        try {
          rowObj = typeof ev.Payload_JSON === 'string' ? JSON.parse(ev.Payload_JSON) : ev.Payload_JSON;
        } catch (e) {
          rowObj = null;
        }
      }

      // Mask sensitive credential hashes except non-scrypt Admin_Users hashes
      if (rowObj && tab !== FLEDX_SHEETS.ADMIN_USERS) {
        if (rowObj.PINHash !== undefined) rowObj.PINHash = '[HASHED_SERVER_SIDE]';
        if (rowObj.PasswordHash !== undefined) rowObj.PasswordHash = '[HASHED_SERVER_SIDE]';
      } else if (rowObj && tab === FLEDX_SHEETS.ADMIN_USERS) {
        if (String(rowObj.PasswordHash || '').indexOf('scrypt$') === 0) rowObj.PasswordHash = '[HASHED_SERVER_SIDE]';
        if (String(rowObj.PINHash || '').indexOf('scrypt$') === 0) rowObj.PINHash = '[HASHED_SERVER_SIDE]';
      }

      var existing = findRowObj_(tab, idCol, recordId);
      var tombstoneMap = getActiveTombstoneMapGas_();

      if (op === 'HARD_DELETE') {
        if (existing) {
          var guard = checkProtectedFinancialDeletionGas_(tab, existing);
          if (!guard.allowed) {
            blockedDeletions.push({ tab: tab, recordId: recordId, reason: guard.reason });
            appendSyncAuditGas_(tab, recordId, 'HARD_DELETE_BLOCKED', 'CLOUD_DB', admin.AdminEmail, 'BLOCKED', guard.reason);
            continue;
          }
          var delRes = deleteRowsByRecordIdVerifiedGas_(sheet, idCol, recordId);
          if (!delRes.verifiedGone) {
            blockedDeletions.push({ tab: tab, recordId: recordId, reason: 'Deletion verification failed in Google Sheets.' });
            continue;
          }
        }
        recordSheetDeletionTombstoneGas_(tab, recordId, admin.AdminEmail, 'HARD_DELETE', (ev && ev.Reason) || 'Incremental HARD_DELETE from Cloud DB', 'CLOUD_DB');
        if (tab === FLEDX_SHEETS.FINE_RECORDS) {
          var unmRows = getAllRows_(FLEDX_SHEETS.FINE_UNMATCHED);
          var unmSheet = ss.getSheetByName(FLEDX_SHEETS.FINE_UNMATCHED);
          if (unmSheet) {
            for (var ui = 0; ui < unmRows.length; ui++) {
              if (String(unmRows[ui].Fine_ID || '').trim().toUpperCase() === recordId.toUpperCase()) {
                deleteRowsByRecordIdVerifiedGas_(unmSheet, 'Unmatched_ID', String(unmRows[ui].Unmatched_ID || ''));
              }
            }
          }
        }
        appliedCount++;
        if (iKey) {
          processedSet[iKey] = true;
          recordProcessedIdempotencyKey_(iKey);
        }
        continue;
      }

      if (op === 'RESTORE') {
        markTombstoneRestoredGas_(tab, recordId, admin.AdminEmail);
      } else if (isRecordTombstonedGas_(tab, recordId, tombstoneMap, 'HARD_DELETE') && String(ev.Allow_Recreate || '').toUpperCase() !== 'TRUE') {
        // Never resurrect a permanently deleted record from a stale CREATE/UPDATE event
        if (iKey) {
          processedSet[iKey] = true;
          recordProcessedIdempotencyKey_(iKey);
        }
        continue;
      }

      if (!rowObj) rowObj = {};
      if (!rowObj[idCol]) rowObj[idCol] = recordId;

      if (existing) {
        updateRowObj_(tab, existing._rowIndex, rowObj);
      } else {
        appendRowObj_(tab, rowObj);
      }

      appliedCount++;
      if (iKey) {
        processedSet[iKey] = true;
        recordProcessedIdempotencyKey_(iKey);
      }
    }

    SpreadsheetApp.flush();
    if (appliedCount > 0 && typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_('sync', 'INCREMENTAL_BATCH', String(appliedCount), admin.AdminEmail);
    }

    appendSyncAuditGas_(
      'INCREMENTAL_BATCH',
      String(events.length),
      'SYNC_INCREMENTAL',
      'CLOUD_DB',
      admin.AdminEmail,
      'OK',
      'Applied ' + appliedCount + ', skipped duplicates ' + skippedDuplicates
    );

    return jsonOk_('Applied ' + appliedCount + ' incremental sync event(s).', {
      spreadsheetUrl: ss.getUrl(),
      appliedCount: appliedCount,
      skippedDuplicates: skippedDuplicates,
      blockedDeletions: blockedDeletions
    });
  });
}

function handleSyncFromServer_(payload) {
  var email = String(payload.AdminEmail || '').trim().toLowerCase();
  var password = String(payload.Password || '').trim();
  if (!getProp_(PROP_KEYS.SPREADSHEET_ID)) {
    setupFledxSystem();
  }
  var admin = findRowObj_(FLEDX_SHEETS.ADMIN_USERS, 'AdminEmail', email);
  if (!admin || String(admin.IsActive).toUpperCase() !== 'TRUE' || !verifySecret_(password, admin.PasswordHash)) {
    return jsonErr_('Invalid Apps Script Admin email or password.');
  }
  if (['SUPER_ADMIN', 'ADMIN'].indexOf(admin.Role) === -1) {
    return jsonErr_('Insufficient role permissions for sync.');
  }

  var snapshot = payload.snapshot;
  if (!snapshot || typeof snapshot !== 'object') {
    return jsonErr_('Missing snapshot payload.');
  }

  return withLock_(function () {
    var ss = getSpreadsheet_();
    // Build UNION of existing Sheet Sync_Deletions + incoming snapshot Sync_Deletions
    // so tombstones are NEVER lost or overwritten by an older snapshot!
    var mergedTombstoneMap = getActiveTombstoneMapGas_();
    var incomingDelRows = Array.isArray(snapshot[FLEDX_SHEETS.SYNC_DELETIONS]) ? snapshot[FLEDX_SHEETS.SYNC_DELETIONS] : [];
    var delSheetRows = [];
    if (incomingDelRows.length > 1) {
      var delHdr = incomingDelRows[0];
      var dTabIdx = delHdr.indexOf('Sheet_Tab');
      var dIdIdx = delHdr.indexOf('Record_ID');
      var dModeIdx = delHdr.indexOf('Deletion_Mode');
      var dRestIdx = delHdr.indexOf('Restored_At');
      var dDelAtIdx = delHdr.indexOf('Deleted_At');
      for (var dr = 1; dr < incomingDelRows.length; dr++) {
        var dRow = incomingDelRows[dr];
        if (!dRow || (dRestIdx !== -1 && String(dRow[dRestIdx] || '').trim() !== '')) continue;
        var dt = dTabIdx !== -1 ? String(dRow[dTabIdx] || '').trim() : '';
        var di = dIdIdx !== -1 ? String(dRow[dIdIdx] || '').trim().toUpperCase() : '';
        if (!dt || !di) continue;
        var dObj = {};
        for (var dc = 0; dc < delHdr.length; dc++) dObj[delHdr[dc]] = dRow[dc];
        var dk = dt + '::' + di;
        var prevD = mergedTombstoneMap[dk];
        if (!prevD) {
          mergedTombstoneMap[dk] = dObj;
        } else if (
          String(prevD.Deletion_Mode || '').toUpperCase() !== 'HARD_DELETE' &&
          (dModeIdx !== -1 && String(dRow[dModeIdx] || '').toUpperCase() === 'HARD_DELETE')
        ) {
          mergedTombstoneMap[dk] = dObj;
        } else if (dDelAtIdx !== -1 && String(dRow[dDelAtIdx] || '') > String(prevD.Deleted_At || '')) {
          mergedTombstoneMap[dk] = dObj;
        }
      }
    }

    var delHeaders = FLEDX_HEADERS[FLEDX_SHEETS.SYNC_DELETIONS] || [];
    if (delHeaders.length > 0) {
      delSheetRows.push(delHeaders);
      var mKeys = Object.keys(mergedTombstoneMap);
      for (var mk = 0; mk < mKeys.length; mk++) {
        var tObj = mergedTombstoneMap[mKeys[mk]];
        delSheetRows.push(delHeaders.map(function (h) { return tObj[h] !== undefined && tObj[h] !== null ? String(tObj[h]) : ''; }));
      }
      snapshot[FLEDX_SHEETS.SYNC_DELETIONS] = delSheetRows;
    }

    var tabs = Object.keys(snapshot);
    var syncedTabs = 0;
    for (var i = 0; i < tabs.length; i++) {
      var tab = tabs[i];
      var rows = snapshot[tab];
      if (!Array.isArray(rows) || rows.length === 0) continue;
      var sheet = ss.getSheetByName(tab);
      if (!sheet) sheet = ss.insertSheet(tab);
      var hdr = rows[0];
      var filteredRows = [hdr];

      // Filter out any row with an active HARD_DELETE tombstone in the merged registry
      var idColForTab = SYNC_TAB_ID_COL_[tab];
      var idColIdx = (idColForTab && tab !== FLEDX_SHEETS.SYNC_DELETIONS) ? hdr.indexOf(idColForTab) : -1;
      for (var rr = 1; rr < rows.length; rr++) {
        if (idColIdx !== -1) {
          var rowIdVal = String((rows[rr] && rows[rr][idColIdx]) || '').trim();
          if (rowIdVal && isRecordTombstonedGas_(tab, rowIdVal, mergedTombstoneMap, 'HARD_DELETE')) {
            continue;
          }
        }
        filteredRows.push(rows[rr]);
      }

      if (tab === FLEDX_SHEETS.ADMIN_USERS && filteredRows.length > 1) {
        var existingAdmRows = getAllRows_(FLEDX_SHEETS.ADMIN_USERS);
        var existingHashByEmail = {};
        var existingPinHashByEmail = {};
        for (var ea = 0; ea < existingAdmRows.length; ea++) {
          var emKey = String(existingAdmRows[ea].AdminEmail || '').trim().toLowerCase();
          var exPh = String(existingAdmRows[ea].PasswordHash || '');
          var exPinH = String(existingAdmRows[ea].PINHash || '');
          if (emKey && exPh && exPh !== '[HASHED_SERVER_SIDE]' && exPh.indexOf('$') !== -1) {
            existingHashByEmail[emKey] = exPh;
          }
          if (emKey && exPinH && exPinH !== '[HASHED_SERVER_SIDE]' && exPinH.indexOf('$') !== -1) {
            existingPinHashByEmail[emKey] = exPinH;
          }
        }
        var emailCol = hdr.indexOf('AdminEmail');
        var hashCol = hdr.indexOf('PasswordHash');
        var pinCol = hdr.indexOf('PINHash');
        if (emailCol !== -1) {
          for (var ar = 1; ar < filteredRows.length; ar++) {
            var rEmail = String(filteredRows[ar][emailCol] || '').trim().toLowerCase();
            if (hashCol !== -1) {
              var rHash = String(filteredRows[ar][hashCol] || '');
              if (!rHash || rHash === '[HASHED_SERVER_SIDE]' || rHash.indexOf('$') === -1) {
                filteredRows[ar][hashCol] = existingHashByEmail[rEmail] || hashSecret_('FledxAdmin@2026');
              }
            }
            if (pinCol !== -1) {
              var rPinHash = String(filteredRows[ar][pinCol] || '');
              if (!rPinHash || rPinHash === '[HASHED_SERVER_SIDE]' || rPinHash.indexOf('$') === -1) {
                filteredRows[ar][pinCol] = existingPinHashByEmail[rEmail] || hashSecret_('1234');
              }
            }
          }
        }
      }
      sheet.clearContents();
      var cols = hdr.length;
      sheet.getRange(1, 1, filteredRows.length, cols).setValues(filteredRows);
      sheet.getRange(1, 1, 1, cols)
        .setFontWeight('bold')
        .setBackground('#102139')
        .setFontColor('#FFFFFF');
      sheet.setFrozenRows(1);
      syncedTabs++;
    }
    SpreadsheetApp.flush();
    try {
      applyApprovalDropdowns_(ss);
    } catch (e) {}
    if (typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_('sync', 'FULL_SNAPSHOT_SYNC', String(syncedTabs), admin.AdminEmail);
    }
    return jsonOk_('All ' + syncedTabs + ' tabs synchronized to Google Sheets.', {
      spreadsheetUrl: ss.getUrl(),
      syncedTabs: syncedTabs
    });
  });
}

function handlePullAllToServer_(payload) {
  var email = String(payload.AdminEmail || '').trim().toLowerCase();
  var password = String(payload.Password || '').trim();
  if (!getProp_(PROP_KEYS.SPREADSHEET_ID)) {
    return jsonErr_('Spreadsheet is not provisioned yet.');
  }
  var admin = findRowObj_(FLEDX_SHEETS.ADMIN_USERS, 'AdminEmail', email);
  if (!admin || String(admin.IsActive).toUpperCase() !== 'TRUE' || !verifySecret_(password, admin.PasswordHash)) {
    return jsonErr_('Invalid Apps Script Admin email or password.');
  }
  if (['SUPER_ADMIN', 'ADMIN'].indexOf(admin.Role) === -1) {
    return jsonErr_('Insufficient role permissions for pull.');
  }

  var ss = getSpreadsheet_();
  var tombstoneMap = getActiveTombstoneMapGas_();
  var requestedTabs = Array.isArray(payload.tabs) && payload.tabs.length > 0
    ? payload.tabs
    : Object.keys(FLEDX_HEADERS).filter(function (t) { return t !== FLEDX_SHEETS.DASHBOARD; });

  var snapshot = {};
  for (var i = 0; i < requestedTabs.length; i++) {
    var tab = requestedTabs[i];
    var sheet = ss.getSheetByName(tab);
    if (!sheet) continue;
    var values = sheet.getDataRange().getValues();
    if (values && values.length > 0) {
      var headers = values[0].map(function (c) { return String(c || '').trim(); });
      var idColForTab = SYNC_TAB_ID_COL_[tab];
      var idIdx = (idColForTab && tab !== FLEDX_SHEETS.SYNC_DELETIONS) ? headers.indexOf(idColForTab) : -1;
      var outRows = [headers];
      for (var r = 1; r < values.length; r++) {
        if (idIdx !== -1) {
          var rowId = String((values[r] && values[r][idIdx]) || '').trim();
          if (rowId && isRecordTombstonedGas_(tab, rowId, tombstoneMap, 'HARD_DELETE')) {
            continue;
          }
        }
        outRows.push(values[r].map(function (cell) {
          if (cell instanceof Date) {
            return Utilities.formatDate(cell, 'Asia/Dubai', 'yyyy-MM-dd HH:mm:ss');
          }
          return cell === null || cell === undefined ? '' : String(cell);
        }));
      }
      snapshot[tab] = outRows;
    }
  }
  return jsonOk_('Sheet snapshot pulled.', {
    spreadsheetUrl: ss.getUrl(),
    snapshot: snapshot
  });
}

function handlePullIncrementalChanges_(payload) {
  return handlePullAllToServer_(payload);
}

