/**
 * FLEDX DELIVERY SERVICE — Google Apps Script Installable Triggers (onEdit, onChange, scheduled reconciliation)
 */

function notifyCloudSyncWebhook_(eventMeta) {
  try {
    var webhookUrl = String(getProp_(PROP_KEYS.CLOUD_WEBHOOK_URL) || '').trim();
    if (!webhookUrl) return;
    var endpoint = webhookUrl.replace(/\/+$/, '') + '/api/google/sync-now';
    UrlFetchApp.fetch(endpoint, {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify(eventMeta || { source: 'APPS_SCRIPT_TRIGGER' }),
      muteHttpExceptions: true
    });
  } catch (e) {}
}

function onEditTrigger_(e) {
  try {
    if (!e || !e.range) return;
    var sheet = e.range.getSheet();
    var sheetName = sheet.getName();
    var row = e.range.getRow();
    if (row <= 1) return;
    var idColName = SYNC_TAB_ID_COL_[sheetName];
    if (!idColName) return;
    var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    var idIdx = headers.indexOf(idColName);
    if (idIdx === -1) return;
    var rowValues = sheet.getRange(row, 1, 1, headers.length).getValues()[0];
    var recordId = String(rowValues[idIdx] || '').trim();
    if (!recordId) return;

    var rowObj = {};
    for (var c = 0; c < headers.length; c++) {
      rowObj[String(headers[c] || '')] = rowValues[c];
    }

    // Check if an edit marked Is_Deleted === TRUE on a financially protected row
    if (String(rowObj.Is_Deleted || '').toUpperCase() === 'TRUE') {
      var guard = checkProtectedFinancialDeletionGas_(sheetName, rowObj);
      if (!guard.allowed) {
        var delColIdx = headers.indexOf('Is_Deleted');
        if (delColIdx !== -1) {
          sheet.getRange(row, delColIdx + 1).setValue('FALSE');
        }
        appendSyncAuditGas_(sheetName, recordId, 'SHEET_DELETE_BLOCKED', 'GOOGLE_SHEET', Session.getActiveUser().getEmail() || 'SHEET_EDITOR', 'BLOCKED', guard.reason);
        return;
      }
      recordSheetDeletionTombstoneGas_(sheetName, recordId, Session.getActiveUser().getEmail() || 'SHEET_EDITOR', 'SOFT_DELETE', 'Marked Is_Deleted in Google Sheets');
    }

    var editedCol = String(headers[e.range.getColumn() - 1] || '');
    var iKey = sheetName + ':' + recordId + ':SHEET_EDIT:' + Date.now();
    enqueueSheetSyncEvent_(sheetName, sheetName, recordId, 'UPDATE', 1, Session.getActiveUser().getEmail() || 'SHEET_EDITOR', iKey, 'PENDING', 'Edited column ' + editedCol);
    appendSyncAuditGas_(sheetName, recordId, 'SHEET_ON_EDIT', 'GOOGLE_SHEET', Session.getActiveUser().getEmail() || 'SHEET_EDITOR', 'QUEUED', 'Column ' + editedCol + ' edited on row ' + row);

    notifyCloudSyncWebhook_({
      source: 'APPS_SCRIPT_ON_EDIT',
      tab: sheetName,
      recordId: recordId,
      column: editedCol
    });
  } catch (err) {}
}

function onChangeTrigger_(e) {
  try {
    var changeType = e && e.changeType ? String(e.changeType) : 'OTHER';
    if (changeType === 'REMOVE_ROW' || changeType === 'INSERT_ROW' || changeType === 'EDIT') {
      appendSyncAuditGas_('SPREADSHEET', 'GLOBAL', 'SHEET_ON_CHANGE_' + changeType, 'GOOGLE_SHEET', Session.getActiveUser().getEmail() || 'SHEET_EDITOR', 'QUEUED', 'Detected changeType=' + changeType);
      notifyCloudSyncWebhook_({
        source: 'APPS_SCRIPT_ON_CHANGE',
        changeType: changeType
      });
    }
  } catch (err) {}
}

function scheduledSyncReconciliationTrigger_() {
  try {
    notifyCloudSyncWebhook_({
      source: 'APPS_SCRIPT_SCHEDULED_RECONCILIATION'
    });
    appendSyncAuditGas_('SYSTEM', 'SCHEDULED', 'TRIGGER_RECONCILIATION', 'APPS_SCRIPT', 'TIME_TRIGGER', 'OK', 'Scheduled 10-minute reconciliation heartbeat executed.');
  } catch (err) {}
}

function ensureSyncTriggersInstalled_() {
  var ss = getSpreadsheet_();
  var triggers = ScriptApp.getProjectTriggers();
  var hasOnEdit = false;
  var hasOnChange = false;
  var hasScheduled = false;

  for (var i = 0; i < triggers.length; i++) {
    var fn = triggers[i].getHandlerFunction();
    if (fn === 'onEditTrigger_') hasOnEdit = true;
    if (fn === 'onChangeTrigger_') hasOnChange = true;
    if (fn === 'scheduledSyncReconciliationTrigger_') hasScheduled = true;
  }

  if (!hasOnEdit) {
    ScriptApp.newTrigger('onEditTrigger_').forSpreadsheet(ss).onEdit().create();
  }
  if (!hasOnChange) {
    ScriptApp.newTrigger('onChangeTrigger_').forSpreadsheet(ss).onChange().create();
  }
  if (!hasScheduled) {
    ScriptApp.newTrigger('scheduledSyncReconciliationTrigger_').timeBased().everyMinutes(10).create();
  }
  if (typeof ensureDailyMulkiyaTrigger_ === 'function') {
    ensureDailyMulkiyaTrigger_();
  }
  return {
    hasOnEdit: true,
    hasOnChange: true,
    hasScheduled: true
  };
}

/**
 * Run once manually from the Apps Script Editor if only updating triggers.
 */
function setupFledxTriggers() {
  return ensureSyncTriggersInstalled_();
}
