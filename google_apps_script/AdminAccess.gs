/**
 * FLEDX DELIVERY SERVICE — Central Drive Structure, Individual Gmail Sharing & Real-Time Version Sync
 * Uses DriveApp, SpreadsheetApp, LockService, CacheService, and Asia/Dubai timezone.
 */

var FLEDX_CENTRAL_DRIVE_ROOT_NAME = 'FLEDX Master Fleet System';
var FLEDX_CENTRAL_DRIVE_SUBFOLDERS = [
  'Riders',
  'Rider Documents',
  'Rider Photos',
  'Bikes',
  'Bike Photos',
  'Mechanics',
  'Mechanic Documents',
  'Invoices',
  'Maintenance',
  'Oil Changes',
  'Other Attachments',
  'Archived Files'
];

function getOrBumpSyncVersion_(moduleName, actionName, recordId, actorEmail) {
  var props = PropertiesService.getScriptProperties();
  var nowMs = new Date().getTime();
  var prev = Number(props.getProperty('FLEDX_DB_VERSION') || 0);
  var next = Math.max(prev + 1, nowMs);
  var meta = {
    version: next,
    updatedAt: nowDubai_(),
    module: String(moduleName || 'general'),
    action: String(actionName || 'UPDATE'),
    recordId: String(recordId || ''),
    actor: String(actorEmail || '')
  };
  props.setProperty('FLEDX_DB_VERSION', String(next));
  props.setProperty('FLEDX_DB_VERSION_META', JSON.stringify(meta));
  try {
    CacheService.getScriptCache().put('FLEDX_DB_VERSION_META', JSON.stringify(meta), 300);
  } catch (e) {}
  return meta;
}

function handleGetSyncVersion_() {
  var cache = CacheService.getScriptCache();
  try {
    var cached = cache.get('FLEDX_DB_VERSION_META');
    if (cached) {
      return jsonOk_('Sync version ready.', JSON.parse(cached));
    }
  } catch (e) {}
  var props = PropertiesService.getScriptProperties();
  var raw = props.getProperty('FLEDX_DB_VERSION_META');
  if (raw) {
    try {
      return jsonOk_('Sync version ready.', JSON.parse(raw));
    } catch (e) {}
  }
  return jsonOk_('Sync version ready.', {
    version: Number(props.getProperty('FLEDX_DB_VERSION') || Date.now()),
    updatedAt: nowDubai_(),
    module: 'system',
    action: 'READY',
    recordId: '',
    actor: ''
  });
}

function ensureCentralFledxDriveFolders_() {
  return withLock_(function () {
    var props = PropertiesService.getScriptProperties();
    var rootId = props.getProperty('CENTRAL_DRIVE_FOLDER_ID') || '';
    var rootFolder = null;
    if (rootId) {
      try {
        rootFolder = DriveApp.getFolderById(rootId);
        if (rootFolder.isTrashed()) rootFolder = null;
      } catch (e) {
        rootFolder = null;
      }
    }
    if (!rootFolder) {
      var found = DriveApp.getFoldersByName(FLEDX_CENTRAL_DRIVE_ROOT_NAME);
      rootFolder = found.hasNext() ? found.next() : DriveApp.createFolder(FLEDX_CENTRAL_DRIVE_ROOT_NAME);
      props.setProperty('CENTRAL_DRIVE_FOLDER_ID', rootFolder.getId());
    }

    var map = {};
    for (var i = 0; i < FLEDX_CENTRAL_DRIVE_SUBFOLDERS.length; i++) {
      var name = FLEDX_CENTRAL_DRIVE_SUBFOLDERS[i];
      var subIt = rootFolder.getFoldersByName(name);
      var subFolder = subIt.hasNext() ? subIt.next() : rootFolder.createFolder(name);
      map[name] = subFolder.getId();
    }
    props.setProperty('CENTRAL_DRIVE_SUBFOLDERS_JSON', JSON.stringify(map));

    return {
      rootFolderId: rootFolder.getId(),
      rootFolderUrl: rootFolder.getUrl(),
      subfolders: map
    };
  });
}

function shareCentralAccessForAdmin_(targetEmail, role) {
  var email = String(targetEmail || '').trim().toLowerCase();
  var isViewer = String(role || '').toUpperCase() === 'VIEWER';
  var result = {
    driveStatus: 'NOT_SHARED',
    driveError: '',
    sheetStatus: 'NOT_SHARED',
    sheetError: ''
  };

  if (!email) {
    result.driveStatus = 'SHARING_FAILED';
    result.driveError = 'Missing Gmail address.';
    result.sheetStatus = 'SHARING_FAILED';
    result.sheetError = 'Missing Gmail address.';
    return result;
  }

  // Share Central Drive Folder
  try {
    var folders = ensureCentralFledxDriveFolders_();
    var folder = DriveApp.getFolderById(folders.rootFolderId);
    if (isViewer) {
      try { folder.removeEditor(email); } catch (e) {}
      folder.addViewer(email);
    } else {
      try { folder.removeViewer(email); } catch (e) {}
      folder.addEditor(email);
    }
    result.driveStatus = 'SHARED_SUCCESSFULLY';
  } catch (err) {
    result.driveStatus = 'SHARING_FAILED';
    result.driveError = String(err && err.message ? err.message : err);
  }

  // Share Master Google Spreadsheet
  try {
    var ss = getSpreadsheet_();
    if (isViewer) {
      try { ss.removeEditor(email); } catch (e) {}
      ss.addViewer(email);
    } else {
      try { ss.removeViewer(email); } catch (e) {}
      ss.addEditor(email);
    }
    result.sheetStatus = 'SHARED_SUCCESSFULLY';
  } catch (err2) {
    result.sheetStatus = 'SHARING_FAILED';
    result.sheetError = String(err2 && err2.message ? err2.message : err2);
  }

  return result;
}

function revokeCentralAccessForAdmin_(targetEmail) {
  var email = String(targetEmail || '').trim().toLowerCase();
  var result = {
    driveStatus: 'ACCESS_REVOKED',
    driveError: '',
    sheetStatus: 'ACCESS_REVOKED',
    sheetError: ''
  };
  if (!email) return result;

  try {
    var rootId = PropertiesService.getScriptProperties().getProperty('CENTRAL_DRIVE_FOLDER_ID') || '';
    if (rootId) {
      var folder = DriveApp.getFolderById(rootId);
      try { folder.removeEditor(email); } catch (e) {}
      try { folder.removeViewer(email); } catch (e) {}
    }
  } catch (err) {
    result.driveStatus = 'SHARING_FAILED';
    result.driveError = String(err && err.message ? err.message : err);
  }

  try {
    var ss = getSpreadsheet_();
    try { ss.removeEditor(email); } catch (e) {}
    try { ss.removeViewer(email); } catch (e) {}
  } catch (err2) {
    result.sheetStatus = 'SHARING_FAILED';
    result.sheetError = String(err2 && err2.message ? err2.message : err2);
  }

  return result;
}

function handleEnsureCentralDriveFolders_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN']);
  var folders = ensureCentralFledxDriveFolders_();
  logActivity_('ADMIN', ctx.admin.AdminID, 'ENSURE_DRIVE_FOLDERS', 'Verified central Drive folder ' + folders.rootFolderId);
  return jsonOk_('Central FLEDX Google Drive folders ready.', folders);
}

function handleShareAdminAccessGas_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN']);
  var email = String(payload.AdminEmail || '').trim().toLowerCase();
  var role = String(payload.Role || 'ADMIN').toUpperCase();
  var mode = String(payload.Mode || 'SHARE').toUpperCase();
  var res = mode === 'REVOKE' ? revokeCentralAccessForAdmin_(email) : shareCentralAccessForAdmin_(email, role);
  var adminRow = findRowObj_(FLEDX_SHEETS.ADMIN_USERS, 'AdminEmail', email);
  if (adminRow) {
    updateRowObj_(FLEDX_SHEETS.ADMIN_USERS, adminRow._rowIndex, {
      Drive_Sharing_Status: res.driveStatus,
      Sheet_Sharing_Status: res.sheetStatus,
      Drive_Share_Error: res.driveError,
      Sheet_Share_Error: res.sheetError,
      Updated_At: nowDubai_()
    });
  }
  getOrBumpSyncVersion_('admins', mode === 'REVOKE' ? 'REVOKE_ACCESS' : 'SHARE_ACCESS', email, ctx.admin.AdminEmail);
  logActivity_('ADMIN', ctx.admin.AdminID, mode === 'REVOKE' ? 'REVOKE_GOOGLE_ACCESS' : 'SHARE_GOOGLE_ACCESS', email + ' => Drive:' + res.driveStatus + ', Sheet:' + res.sheetStatus);
  return jsonOk_('Google Drive and Sheets sharing status updated.', res);
}
