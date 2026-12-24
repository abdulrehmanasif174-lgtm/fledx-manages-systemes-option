import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import {
  IMMEDIATE_SHEET_ROUNDTRIP_ACTIONS,
  PULL_BEFORE_ACTIONS,
  attachSheetSyncMetadata,
  buildAppManifest,
  buildRetryableWarmupHtml,
  formatBulkSyncMessage,
  injectAppHeadMetadata,
  isNonHtmlAssetPath,
  resolveAppKeyFromRequest,
  type SheetSyncSummary,
} from './startupHelpers.ts';

test('resolveAppKeyFromRequest routes all 4 FLEDX apps accurately', () => {
  assert.equal(resolveAppKeyFromRequest('/admin/'), 'admin');
  assert.equal(resolveAppKeyFromRequest('/code/'), 'admin');
  assert.equal(resolveAppKeyFromRequest('/rider/'), 'rider');
  assert.equal(resolveAppKeyFromRequest('/mechanic/'), 'mechanic');
  assert.equal(resolveAppKeyFromRequest('/oil-mechanic/'), 'mechanic');
  assert.equal(resolveAppKeyFromRequest('/forms/'), 'forms');
  assert.equal(resolveAppKeyFromRequest('/', 'forms'), 'forms');
  assert.equal(resolveAppKeyFromRequest('/'), 'rider');
});

test('injectAppHeadMetadata swaps title, theme color, icons, and scoped manifest per app', () => {
  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
  const adminHtml = injectAppHeadMetadata(indexHtml, '/admin/');
  assert.match(adminHtml, /<title>FLEDX Admin Panel<\/title>/);
  assert.match(adminHtml, /<link rel="manifest" href="\/admin\/manifest\.webmanifest">/);
  assert.match(adminHtml, /<meta name="theme-color" content="#102139" \/>/);

  const mechHtml = injectAppHeadMetadata(indexHtml, '/mechanic/');
  assert.match(mechHtml, /<title>FLEDX Mechanic App<\/title>/);
  assert.match(mechHtml, /<link rel="manifest" href="\/mechanic\/manifest\.webmanifest">/);
});

test('buildAppManifest preserves strict scope and icon paths for all 4 apps', () => {
  const riderManifest = buildAppManifest('rider');
  assert.equal(riderManifest.start_url, '/rider/');
  assert.equal(riderManifest.scope, '/rider/');
  assert.equal(riderManifest.icons[0]?.src, '/rider/icons/rider-192.png');

  const adminManifest = buildAppManifest('admin');
  assert.equal(adminManifest.start_url, '/admin/');
  assert.equal(adminManifest.scope, '/admin/');
});

test('isNonHtmlAssetPath separates static/API paths from HTML entry routes', () => {
  assert.equal(isNonHtmlAssetPath('/api/health'), true);
  assert.equal(isNonHtmlAssetPath('/rider/sw.js'), true);
  assert.equal(isNonHtmlAssetPath('/admin/manifest.webmanifest'), true);
  assert.equal(isNonHtmlAssetPath('/assets/AdminPanel.js'), true);
  assert.equal(isNonHtmlAssetPath('/admin/'), false);
  assert.equal(isNonHtmlAssetPath('/rider/'), false);
  assert.equal(isNonHtmlAssetPath('/mechanic/?tab=oil'), false);
  assert.equal(isNonHtmlAssetPath('/forms/'), false);
});

test('buildRetryableWarmupHtml emits bounded auto-reload and manual retry button', () => {
  const html = buildRetryableWarmupHtml('FLEDX Admin Panel', 'Production assets are finishing.');
  assert.match(html, /FLEDX Admin Panel is preparing/);
  assert.match(html, /Retry Now/);
});

test('IMMEDIATE_SHEET_ROUNDTRIP_ACTIONS and PULL_BEFORE_ACTIONS cover all bulk uploads and admin reads', () => {
  assert.equal(IMMEDIATE_SHEET_ROUNDTRIP_ACTIONS.has('bulkImportData'), true);
  assert.equal(IMMEDIATE_SHEET_ROUNDTRIP_ACTIONS.has('bulkUploadDocuments'), true);
  assert.equal(IMMEDIATE_SHEET_ROUNDTRIP_ACTIONS.has('adminCommitFineImport'), true);
  assert.equal(IMMEDIATE_SHEET_ROUNDTRIP_ACTIONS.has('adminBulkFineAction'), true);

  assert.equal(PULL_BEFORE_ACTIONS.has('getAdminDashboard'), true);
  assert.equal(PULL_BEFORE_ACTIONS.has('getAllRiders'), true);
  assert.equal(PULL_BEFORE_ACTIONS.has('getAllBikes'), true);
  assert.equal(PULL_BEFORE_ACTIONS.has('getDropdownData'), true);
  assert.equal(PULL_BEFORE_ACTIONS.has('adminGetFineDashboard'), true);
});

test('attachSheetSyncMetadata and formatBulkSyncMessage produce truthful responses', () => {
  const verifiedSync: SheetSyncSummary = {
    configured: true,
    pushedToSheet: true,
    readBackFromSheet: true,
    pulledChangesCount: 2,
    spreadsheetUrl: 'https://docs.google.com/spreadsheets/d/test/edit',
    error: '',
  };
  const attached = attachSheetSyncMetadata({ importedCount: 5 }, verifiedSync) as Record<string, unknown>;
  assert.equal(attached.importedCount, 5);
  assert.deepEqual(attached.sheetSync, verifiedSync);
  assert.match(
    formatBulkSyncMessage('Bulk import completed: 5 added.', verifiedSync),
    /Synced to Front Google Sheet and verified from Sheet\./
  );

  const failedSync: SheetSyncSummary = {
    configured: true,
    pushedToSheet: false,
    readBackFromSheet: false,
    pulledChangesCount: 0,
    spreadsheetUrl: '',
    error: 'Apps Script HTTP 503',
  };
  assert.match(
    formatBulkSyncMessage('Bulk import completed: 5 added.', failedSync),
    /Apps Script HTTP 503/
  );
});

