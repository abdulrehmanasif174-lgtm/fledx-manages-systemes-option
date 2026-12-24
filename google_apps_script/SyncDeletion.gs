/**
 * FLEDX DELIVERY SERVICE — Google Apps Script Deletion Policy & Tombstone Tracking
 */

function checkProtectedFinancialDeletionGas_(sheetTab, rowObj) {
  if (!rowObj) return { allowed: true };
  var tab = String(sheetTab || '').trim();

  if (tab === FLEDX_SHEETS.RIDERS) {
    var rId = String(rowObj.RiderID || '').trim().toUpperCase();
    var active = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES).filter(function (a) {
      return String(a.AssignmentStatus || '').toUpperCase() === 'ACTIVE' && String(a.RiderID || '').trim().toUpperCase() === rId;
    });
    if (active.length > 0) {
      return { allowed: false, reason: 'Rider ' + rId + ' has an active bike assignment. Complete Receiving first.' };
    }
  }

  if (tab === FLEDX_SHEETS.BIKES) {
    var bId = String(rowObj.BikeID || '').trim().toUpperCase();
    var activeB = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES).filter(function (a) {
      return String(a.AssignmentStatus || '').toUpperCase() === 'ACTIVE' && String(a.BikeID || '').trim().toUpperCase() === bId;
    });
    if (activeB.length > 0 || String(rowObj.BikeStatus || '').toUpperCase() === 'ASSIGNED') {
      return { allowed: false, reason: 'Bike ' + bId + ' is currently assigned to a rider. Complete Receiving first.' };
    }
  }

  if (tab === FLEDX_SHEETS.FINE_PAYMENTS) {
    var pv = String(rowObj.Verification_Status || '').trim().toUpperCase();
    if (pv === 'APPROVED' || pv === 'VERIFIED') {
      return { allowed: false, reason: 'Verified financial payment proof is protected from deletion.' };
    }
  }

  if (tab === FLEDX_SHEETS.FINE_INVOICES) {
    var fp = String(rowObj.FLEDX_Payment_Status || '').trim().toUpperCase();
    if (fp === 'PAID' || fp === 'VERIFIED') {
      return { allowed: false, reason: 'Verified paid fine invoice is protected from deletion.' };
    }
  }

  if (tab === FLEDX_SHEETS.FINE_RECORDS) {
    var fPay = String(rowObj.FLEDX_Payment_Status || '').trim().toUpperCase();
    var fVer = String(rowObj.Payment_Verification_Status || '').trim().toUpperCase();
    if (fPay === 'PAID' || fVer === 'APPROVED') {
      return { allowed: false, reason: 'Paid or verified fine record is protected from deletion.' };
    }
  }

  if (tab === FLEDX_SHEETS.OIL_CHANGE_INVOICES) {
    var invSt = String(rowObj.Invoice_Status || '').trim().toUpperCase();
    if (invSt === 'APPROVED' || invSt === 'VERIFIED') {
      return { allowed: false, reason: 'Approved oil change invoice is protected from deletion.' };
    }
  }

  if (tab === FLEDX_SHEETS.PENALTY_RECORDS) {
    var penPay = String(rowObj.PaymentStatus || '').trim().toUpperCase();
    if (penPay === 'PAID' || penPay === 'PARTIALLY_PAID') {
      return { allowed: false, reason: 'Penalty with recorded payment is protected from deletion.' };
    }
  }

  if (tab === FLEDX_SHEETS.ADMIN_USERS) {
    var role = String(rowObj.Role || '').trim().toUpperCase();
    var targetId = String(rowObj.AdminID || '').trim().toUpperCase();
    if (role === 'SUPER_ADMIN') {
      var remainingSuperAdmins = getAllRows_(FLEDX_SHEETS.ADMIN_USERS).filter(function (a) {
        return String(a.Role || '').trim().toUpperCase() === 'SUPER_ADMIN' &&
          String(a.IsActive || 'TRUE').trim().toUpperCase() === 'TRUE' &&
          String(a.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
          String(a.AdminID || '').trim().toUpperCase() !== targetId;
      });
      if (remainingSuperAdmins.length === 0) {
        return { allowed: false, reason: 'Cannot delete the last active SUPER_ADMIN account.' };
      }
    }
  }

  return { allowed: true };
}

function getActiveTombstoneMapGas_() {
  var byKey = {};
  try {
    ensureSheetWithHeaders_(FLEDX_SHEETS.SYNC_DELETIONS);
    var rows = getAllRows_(FLEDX_SHEETS.SYNC_DELETIONS);
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (String(r.Restored_At || '').trim() !== '') continue;
      var tab = String(r.Sheet_Tab || r.Module_Name || '').trim();
      var recId = String(r.Record_ID || '').trim().toUpperCase();
      if (!tab || !recId) continue;
      var key = tab + '::' + recId;
      var existing = byKey[key];
      if (!existing || String(r.Deleted_At || '') >= String(existing.Deleted_At || '')) {
        byKey[key] = r;
      }
    }
  } catch (e) {}
  return byKey;
}

function isRecordTombstonedGas_(sheetTab, recordId, tombstoneMap, modeFilter) {
  var tab = String(sheetTab || '').trim();
  var recId = String(recordId || '').trim().toUpperCase();
  if (!tab || !recId) return null;
  var map = tombstoneMap || getActiveTombstoneMapGas_();
  var entry = map[tab + '::' + recId] || null;
  if (!entry) return null;
  if (modeFilter && String(entry.Deletion_Mode || '').trim().toUpperCase() !== String(modeFilter).toUpperCase()) {
    return null;
  }
  return entry;
}

function recordSheetDeletionTombstoneGas_(sheetTab, recordId, deletedBy, deletionMode, reason, sourceSystem) {
  try {
    ensureSheetWithHeaders_(FLEDX_SHEETS.SYNC_DELETIONS);
    var tab = String(sheetTab || '').trim();
    var recId = String(recordId || '').trim();
    if (!tab || !recId) return null;
    var upperId = recId.toUpperCase();
    var nowStr = nowDubai_();
    var mode = String(deletionMode || 'SOFT_DELETE').trim().toUpperCase();
    var src = String(sourceSystem || 'APPS_SCRIPT').trim().toUpperCase();
    var rows = getAllRows_(FLEDX_SHEETS.SYNC_DELETIONS);
    for (var i = rows.length - 1; i >= 0; i--) {
      var r = rows[i];
      if (
        String(r.Sheet_Tab || '').trim() === tab &&
        String(r.Record_ID || '').trim().toUpperCase() === upperId &&
        String(r.Restored_At || '').trim() === ''
      ) {
        var nextMode = (String(r.Deletion_Mode || '').toUpperCase() === 'HARD_DELETE' || mode === 'HARD_DELETE')
          ? 'HARD_DELETE'
          : mode;
        updateRowObj_(FLEDX_SHEETS.SYNC_DELETIONS, r._rowIndex, {
          Deleted_By: String(deletedBy || 'SYSTEM'),
          Source_System: src,
          Deletion_Mode: nextMode,
          Reason: String(reason || r.Reason || 'Deleted in Google Sheets'),
          Deleted_At: nowStr,
          Propagated_To_Sheets: 'TRUE',
          Propagated_At: nowStr
        });
        return nextMode;
      }
    }
    appendRowObj_(FLEDX_SHEETS.SYNC_DELETIONS, {
      Deletion_ID: generateId_('SDEL'),
      Module_Name: tab,
      Sheet_Tab: tab,
      Record_ID: recId,
      Deleted_By: String(deletedBy || 'SYSTEM'),
      Source_System: src,
      Deletion_Mode: mode,
      Reason: String(reason || 'Deleted in Google Sheets'),
      Deleted_At: nowStr,
      Restored_At: '',
      Restored_By: '',
      Propagated_To_Sheets: 'TRUE',
      Propagated_At: nowStr
    });
    return mode;
  } catch (e) {
    return null;
  }
}

function markTombstoneRestoredGas_(sheetTab, recordId, restoredBy) {
  try {
    ensureSheetWithHeaders_(FLEDX_SHEETS.SYNC_DELETIONS);
    var tab = String(sheetTab || '').trim();
    var upperId = String(recordId || '').trim().toUpperCase();
    var nowStr = nowDubai_();
    var rows = getAllRows_(FLEDX_SHEETS.SYNC_DELETIONS);
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (
        String(r.Sheet_Tab || '').trim() === tab &&
        String(r.Record_ID || '').trim().toUpperCase() === upperId &&
        String(r.Restored_At || '').trim() === ''
      ) {
        updateRowObj_(FLEDX_SHEETS.SYNC_DELETIONS, r._rowIndex, {
          Restored_At: nowStr,
          Restored_By: String(restoredBy || 'ADMIN')
        });
      }
    }
  } catch (e) {}
}

/**
 * Deletes every row matching the unique record ID strictly bottom-up (never using stale row numbers),
 * flushes Google Sheets, and re-scans to verify the record no longer exists.
 */
function deleteRowsByRecordIdVerifiedGas_(sheet, idCol, recordId) {
  if (!sheet || !idCol || !recordId) return { deletedRows: 0, verifiedGone: false };
  var targetUpper = String(recordId || '').trim().toUpperCase();
  var lastRow = sheet.getLastRow();
  if (lastRow <= 1) return { deletedRows: 0, verifiedGone: true };
  var values = sheet.getDataRange().getValues();
  var headers = values[0].map(function (h) { return String(h || '').trim(); });
  var idIdx = headers.indexOf(idCol);
  if (idIdx === -1) return { deletedRows: 0, verifiedGone: false };

  var deletedRows = 0;
  for (var r = values.length - 1; r >= 1; r--) {
    var cellVal = String((values[r] && values[r][idIdx]) || '').trim().toUpperCase();
    if (cellVal === targetUpper) {
      sheet.deleteRow(r + 1);
      deletedRows++;
    }
  }
  if (deletedRows > 0) {
    SpreadsheetApp.flush();
  }
  // Verify deletion by re-reading Google Sheets
  var checkLastRow = sheet.getLastRow();
  if (checkLastRow <= 1) return { deletedRows: deletedRows, verifiedGone: true };
  var checkValues = sheet.getDataRange().getValues();
  var stillExists = false;
  for (var c = 1; c < checkValues.length; c++) {
    var checkVal = String((checkValues[c] && checkValues[c][idIdx]) || '').trim().toUpperCase();
    if (checkVal === targetUpper) {
      stillExists = true;
      break;
    }
  }
  return { deletedRows: deletedRows, verifiedGone: !stillExists };
}

