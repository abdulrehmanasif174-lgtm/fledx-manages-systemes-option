/**
 * FLEDX DELIVERY SERVICE — Google Apps Script Sync Audit & Conflict Logging
 */

function appendSyncAuditGas_(entityType, recordId, action, sourceSystem, actor, status, details) {
  try {
    ensureSheetWithHeaders_(FLEDX_SHEETS.SYNC_AUDIT);
    appendRowObj_(FLEDX_SHEETS.SYNC_AUDIT, {
      Audit_ID: generateId_('SAUD'),
      Entity_Type: String(entityType || ''),
      Record_ID: String(recordId || ''),
      Action: String(action || ''),
      Source_System: String(sourceSystem || 'APPS_SCRIPT'),
      Actor: String(actor || 'SYSTEM'),
      Status: String(status || 'OK'),
      Details: String(details || ''),
      Timestamp: nowDubai_()
    });
  } catch (e) {}
}

function appendSyncConflictGas_(entityType, sheetTab, recordId, fieldNames, cloudUpdatedAt, sheetUpdatedAt) {
  try {
    ensureSheetWithHeaders_(FLEDX_SHEETS.SYNC_CONFLICTS);
    appendRowObj_(FLEDX_SHEETS.SYNC_CONFLICTS, {
      Conflict_ID: generateId_('CONF'),
      Entity_Type: String(entityType || ''),
      Sheet_Tab: String(sheetTab || entityType || ''),
      Record_ID: String(recordId || ''),
      Field_Names: Array.isArray(fieldNames) ? fieldNames.join(', ') : String(fieldNames || ''),
      Cloud_Updated_At: String(cloudUpdatedAt || ''),
      Sheet_Updated_At: String(sheetUpdatedAt || ''),
      Status: 'PENDING',
      Resolution: '',
      Resolved_By: '',
      Resolved_At: '',
      Created_At: nowDubai_()
    });
  } catch (e) {}
}
