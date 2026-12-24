/**
 * FLEDX DELIVERY SERVICE — Google Apps Script Sheet Reconciliation Helper
 */

function handleRunDataReconciliationGas_(payload) {
  var email = String((payload && payload.AdminEmail) || '').trim().toLowerCase();
  var password = String((payload && payload.Password) || '').trim();
  if (email && password) {
    var admin = findRowObj_(FLEDX_SHEETS.ADMIN_USERS, 'AdminEmail', email);
    if (!admin || String(admin.IsActive).toUpperCase() !== 'TRUE' || !verifySecret_(password, admin.PasswordHash)) {
      return jsonErr_('Invalid Apps Script Admin email or password.');
    }
  } else {
    requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  }

  return withLock_(function () {
    var allTabs = Object.keys(FLEDX_HEADERS);
    var ensuredTabs = 0;
    var rowCounts = {};
    for (var i = 0; i < allTabs.length; i++) {
      var tabName = allTabs[i];
      var sheet = ensureSheetWithHeaders_(tabName);
      ensuredTabs++;
      rowCounts[tabName] = Math.max(0, sheet.getLastRow() - 1);
    }
    appendSyncAuditGas_('SYSTEM', 'ALL', 'RECONCILIATION_GAS', 'GOOGLE_SHEET', email || 'ADMIN', 'OK', 'Verified ' + ensuredTabs + ' tabs and headers.');
    return jsonOk_('Apps Script reconciliation completed.', {
      ensuredTabs: ensuredTabs,
      rowCounts: rowCounts,
      timestamp: nowDubai_()
    });
  });
}
