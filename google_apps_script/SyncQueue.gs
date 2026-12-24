/**
 * FLEDX DELIVERY SERVICE — Google Apps Script Idempotent Sync Queue Helpers
 */

function getProcessedIdempotencySet_() {
  var props = PropertiesService.getScriptProperties();
  var raw = props.getProperty(PROP_KEYS.PROCESSED_KEYS_CACHE);
  var list = [];
  if (raw) {
    try {
      var parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) list = parsed;
    } catch (e) {}
  }
  var set = {};
  for (var i = 0; i < list.length; i++) {
    if (list[i]) set[String(list[i])] = true;
  }
  return { set: set, list: list };
}

function recordProcessedIdempotencyKey_(key) {
  var k = String(key || '').trim();
  if (!k) return;
  var state = getProcessedIdempotencySet_();
  if (state.set[k]) return;
  state.list.push(k);
  if (state.list.length > 500) {
    state.list = state.list.slice(state.list.length - 500);
  }
  try {
    PropertiesService.getScriptProperties().setProperty(PROP_KEYS.PROCESSED_KEYS_CACHE, JSON.stringify(state.list));
  } catch (e) {}
}

function enqueueSheetSyncEvent_(entityType, sheetTab, recordId, operation, version, actor, idempotencyKey, status, details) {
  try {
    ensureSheetWithHeaders_(FLEDX_SHEETS.SYNC_QUEUE);
    var nowStr = nowDubai_();
    var evId = generateId_('SEQ');
    var iKey = String(idempotencyKey || (sheetTab + ':' + recordId + ':' + operation + ':v' + (version || 1)));
    appendRowObj_(FLEDX_SHEETS.SYNC_QUEUE, {
      Event_ID: evId,
      Entity_Type: String(entityType || sheetTab),
      Sheet_Tab: String(sheetTab || entityType),
      Record_ID: String(recordId || ''),
      Operation: String(operation || 'UPDATE'),
      Version: Number(version || 1),
      Idempotency_Key: iKey,
      Source_System: 'GOOGLE_SHEET',
      Created_By: String(actor || 'GOOGLE_SHEET_USER'),
      Created_At: nowStr,
      Updated_At: nowStr,
      Status: String(status || 'PENDING'),
      Retry_Count: 0,
      Next_Retry_At: '',
      Last_Error: details ? String(details) : '',
      Synced_At: status === 'SYNCED' ? nowStr : ''
    });
    return evId;
  } catch (e) {
    return '';
  }
}
