import express from 'express';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import type { ViteDevServer } from 'vite';
import {
  downloadGoogleDriveFile,
  getGoogleRuntimeStatus,
  getPublicGoogleSyncConfig,
  getRuntimeGoogleToken,
  linkExistingSpreadsheet,
  loadGoogleSyncConfig,
  provisionFledxDriveFolders,
  provisionFledxGoogleWorkspace,
  pullApprovalsFromGoogleSheet,
  pushAndReadBackGoogleSheet,
  pushDatabaseToGoogleSheets,
  pushSnapshotToAppsScript,
  runContinuous247SyncTick,
  runRealConnectionTest,
  saveAppsScriptBridge,
  saveGoogleSyncConfig,
  setLiveServerBaseUrl,
  setRuntimeGoogleToken,
  syncNow,
  triggerBackgroundGoogleSync,
  verifyGoogleDriveFileAccess,
  waitForPendingGoogleSync,
} from './src/server/googleSheetsSync.ts';
import { getSyncControlOverview } from './src/server/syncEngine.ts';
import { buildSanitizedFirestoreExport } from './src/server/firebaseMigrationExport.ts';
import { getRealtimeVersionState, registerSseClient, unregisterSseClient } from './src/server/realtimeHub.ts';
import { validateAppsScriptUrl } from './src/utils/appsScriptConfig.ts';
import {
  APP_MANIFEST_META,
  IMMEDIATE_SHEET_ROUNDTRIP_ACTIONS,
  PULL_BEFORE_ACTIONS,
  attachSheetSyncMetadata,
  buildAppManifest,
  buildRetryableWarmupHtml,
  formatBulkSyncMessage,
  injectAppHeadMetadata,
  isNonHtmlAssetPath,
  resolveAppKey,
  resolveAppKeyFromRequest,
  type SheetSyncSummary,
} from './src/server/startupHelpers.ts';

type FledxEngineModule = typeof import('./src/server/fledxEngine.ts');
let enginePromise: Promise<FledxEngineModule> | null = null;
function getEngine(): Promise<FledxEngineModule> {
  if (!enginePromise) {
    enginePromise = import('./src/server/fledxEngine.ts');
  }
  return enginePromise;
}

const MUTATING_ACTIONS = new Set([
  'registerRider',
  'updateRiderProfile',
  'uploadProfilePhoto',
  'uploadDocument',
  'submitOilChangeRequest',
  'attachOilChangeFiles',
  'syncPendingDriveFiles',
  'submitRequest',
  'sendChatMessage',
  'markNotificationRead',
  'approveRider',
  'rejectRider',
  'suspendRider',
  'adminUpdateRider',
  'addBike',
  'updateBike',
  'createHandover',
  'createReceiving',
  'createBikeInspection',
  'resolveMaintenance',
  'createPenalty',
  'reviewPenalty',
  'recordPenaltyPayment',
  'updatePenaltyRecord',
  'reviewDocument',
  'reviewRequest',
  'addOilBaseline',
  'deleteOilBaseline',
  'approveOilChange',
  'rejectOilChange',
  'adminReviewOilRequest',
  'adminVerifyOilCompletion',
  'mechanicAcceptOilJob',
  'mechanicStartOilService',
  'mechanicCompleteOilService',
  'sendAdminMessage',
  'manageDropdowns',
  'manageAdminUser',
  'updateSettings',
  'registerMechanic',
  'mechanicUpdateJob',
  'mechanicCheckIn',
  'mechanicCheckOut',
  'mechanicBreakToggle',
  'mechanicRequestOvertime',
  'adminApproveMechanic',
  'adminCreateMechanic',
  'adminToggleMechanicStatus',
  'adminResetMechanicPassword',
  'adminAssignOilMechanic',
  'adminAssignMechanicJob',
  'adminReviewMechanicOvertime',
  'adminSaveTeamContact',
  'adminDeleteTeamContact',
  'submitEmergencyAlert',
  'resolveEmergencyAlert',
  'adminSendAlertNotification',
  'markMechanicNotificationRead',
  'updateAppDownload',
  'adminSavePart',
  'adminTogglePartStatus',
  'riderSubmitPartRequest',
  'riderSubmitRepairRequest',
  'adminReviewRiderPartRequest',
  'adminReviewRepairRequest',
  'mechanicSubmitOtherPartRequest',
  'adminReviewOtherPartRequest',
  'replaceDocument',
  'runMulkiyaExpiryCheck',
  'softDeleteRecord',
  'bulkSoftDeleteRecords',
  'restoreRecord',
  'permanentDeleteRecord',
  'bulkPermanentDeleteRecords',
  'emptyRecycleBin',
  'bulkImportData',
  'bulkUploadDocuments',
  'logBulkExport',
  'adminCommitFineImport',
  'adminBulkFineAction',
  'adminResolveUnmatchedFine',
  'adminVerifyFinePayment',
  'adminUpdateBlackPoints',
  'adminSaveFineSettings',
  'riderSubmitFinePayment',
  'riderSubmitFineDispute',
  'adminSetRiderAccountStatus',
  'adminLogoutRiderAllDevices',
  'adminForceRiderPasswordReset',
  'adminApprovePasswordResetRequest',
  'riderChangePassword',
  'riderRequestPasswordReset',
  'riderCompletePasswordReset',
  'adminLogout',
  'adminLogoutAllDevices',
  'refreshAdminSession',
  'adminRetryFailedSyncEvents',
  'adminResolveSyncConflict',
  'adminRunDataReconciliation',
]);

const APPROVAL_ACTIONS = new Set([
  'approveRider',
  'rejectRider',
  'suspendRider',
  'approveOilChange',
  'rejectOilChange',
  'adminReviewOilRequest',
  'adminVerifyOilCompletion',
  'mechanicAcceptOilJob',
  'mechanicStartOilService',
  'mechanicCompleteOilService',
  'attachOilChangeFiles',
  'reviewDocument',
  'replaceDocument',
  'createPenalty',
  'reviewPenalty',
  'recordPenaltyPayment',
  'updatePenaltyRecord',
  'reviewRequest',
  'adminApproveMechanic',
  'adminToggleMechanicStatus',
  'adminAssignOilMechanic',
  'adminReviewMechanicOvertime',
  'resolveEmergencyAlert',
  'resolveMaintenance',
  'adminSavePart',
  'adminTogglePartStatus',
  'adminReviewRiderPartRequest',
  'adminReviewRepairRequest',
  'adminReviewOtherPartRequest',
  'adminVerifyFinePayment',
  'adminApprovePasswordResetRequest',
]);

const PORT = Number(process.env.PORT) || 3000;

function readSourceFolder(dirName: string) {
  const baseDir = path.resolve(process.cwd(), dirName);
  const files: Array<{ path: string; content: string }> = [];
  function walk(current: string) {
    if (!fs.existsSync(current)) return;
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else {
        files.push({
          path: path.relative(process.cwd(), full),
          content: fs.readFileSync(full, 'utf8'),
        });
      }
    }
  }
  walk(baseDir);
  return files;
}

function readZipEntries(targets: string[]): Array<{ name: string; content: Buffer }> {
  const entries: Array<{ name: string; content: Buffer }> = [];
  const skipDirs = new Set(['node_modules', 'dist', '.git', 'data', 'uploads']);

  function walk(targetPath: string) {
    if (!fs.existsSync(targetPath)) return;
    const stat = fs.statSync(targetPath);
    if (stat.isFile()) {
      entries.push({
        name: path.relative(process.cwd(), targetPath),
        content: fs.readFileSync(targetPath),
      });
      return;
    }
    for (const entry of fs.readdirSync(targetPath, { withFileTypes: true })) {
      if (skipDirs.has(entry.name)) continue;
      walk(path.join(targetPath, entry.name));
    }
  }

  for (const t of targets) {
    walk(path.resolve(process.cwd(), t));
  }
  return entries;
}

async function requireAdminHeader(req: express.Request): Promise<boolean> {
  const adminToken = String(req.headers['x-fledx-admin-token'] || '').trim();
  if (!adminToken) return false;
  const { validateSessionToken } = await getEngine();
  const sess = validateSessionToken(adminToken);
  return Boolean(sess && sess.type === 'ADMIN');
}

function getGoogleBearer(req: express.Request): string {
  const auth = String(req.headers.authorization || '');
  if (!auth.startsWith('Bearer ')) return '';
  return auth.slice(7).trim();
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: '30mb' }));
  app.use(express.text({ type: 'text/plain', limit: '30mb' }));

  app.use('/api', (req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-fledx-admin-token');
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  app.use((req, _res, next) => {
    const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').trim();
    const rawProto = String(req.headers['x-forwarded-proto'] || req.protocol || 'http').split(',')[0].trim();
    if (host && !host.includes('127.0.0.1') && !host.includes('localhost')) {
      setLiveServerBaseUrl(`${rawProto}://${host}`);
    } else if (host) {
      setLiveServerBaseUrl(`${rawProto}://${host}`);
    }
    next();
  });

  const serverStartedAt = new Date().toISOString();
  const bootEpochMs = Date.now();

  app.get('/api/health', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({
      success: true,
      status: 'ready',
      message: 'FLEDX Server Active',
      data: {
        timezone: 'Asia/Dubai',
        startedAt: serverStartedAt,
        uptimeSec: Math.round((Date.now() - bootEpochMs) / 1000),
        apps: ['/rider/', '/admin/', '/mechanic/', '/forms/'],
      },
    });
  });

  // Real-time Server-Sent Events stream for instant Form <-> Rider <-> Mechanic <-> Admin updates
  app.get('/api/events/stream', (req, res) => {
    const clientId = registerSseClient(res);
    req.on('close', () => {
      unregisterSseClient(clientId);
    });
  });

  // Lightweight version check so clients skip heavy full-dashboard fetches when nothing changed
  app.get('/api/sync/version', (_req, res) => {
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.json({ success: true, data: getRealtimeVersionState() });
  });

  app.post('/api/fledx', async (req, res) => {
    let payload = req.body;
    if (typeof payload === 'string') {
      try {
        payload = JSON.parse(payload);
      } catch {
        payload = {};
      }
    }
    if (!payload || typeof payload !== 'object') payload = {};
    const authHeader = String(req.headers.authorization || '');
    if (authHeader.startsWith('Bearer ') && !payload.token) {
      payload.token = authHeader.slice(7).trim();
    }
    const googleTokenHeader = String(req.headers['x-google-access-token'] || '').trim();
    if (googleTokenHeader && !payload.googleAccessToken) {
      payload.googleAccessToken = googleTokenHeader;
    }
    const engine = await getEngine();
    const action = String(payload?.action || '').trim();
    if (PULL_BEFORE_ACTIONS.has(action)) {
      try {
        const forcePull = Boolean(payload?.forceSheetPull);
        const pullBudgetMs = action.startsWith('login') || action === 'validateAdminSession' ? 3500 : 2500;
        await Promise.race([
          pullApprovalsFromGoogleSheet(engine.mergeSheetApprovalsIntoDb, undefined, forcePull),
          new Promise<void>((resolve) => setTimeout(resolve, pullBudgetMs)),
        ]);
      } catch {
        // Ignore transient or slow sheet pull error so dashboard/login stays responsive
      }
    }
    const isBulkRoundtrip = IMMEDIATE_SHEET_ROUNDTRIP_ACTIONS.has(action);
    const dispatchPayload = isBulkRoundtrip ? { ...payload, _skipBackgroundSyncTrigger: true } : payload;
    const result = await engine.dispatchFledxAction(dispatchPayload);
    if (result.success && isBulkRoundtrip) {
      const roundTripTimeoutFallback: SheetSyncSummary = {
        configured: true,
        pushedToSheet: false,
        readBackFromSheet: false,
        pulledChangesCount: 0,
        spreadsheetUrl: loadGoogleSyncConfig()?.spreadsheetUrl || '',
        error: 'Google Sheet sync timed out after 18s and is finishing in the background.',
      };
      const sheetSync = await Promise.race([
        pushAndReadBackGoogleSheet(engine.getDatabaseSnapshot, engine.mergeSheetApprovalsIntoDb),
        new Promise<SheetSyncSummary>((resolve) => setTimeout(() => resolve(roundTripTimeoutFallback), 18_000)),
      ]);
      if (!sheetSync.pushedToSheet && sheetSync.configured) {
        triggerBackgroundGoogleSync(engine.getDatabaseSnapshot, engine.mergeSheetApprovalsIntoDb);
      }
      result.data = attachSheetSyncMetadata(result.data, sheetSync);
      result.message = formatBulkSyncMessage(result.message, sheetSync);
    } else if (result.success && MUTATING_ACTIONS.has(action)) {
      triggerBackgroundGoogleSync(engine.getDatabaseSnapshot, engine.mergeSheetApprovalsIntoDb);
      if (APPROVAL_ACTIONS.has(action)) {
        await waitForPendingGoogleSync(2500);
      }
    }
    res.json(result);
  });

  app.get('/api/fines/:fineId/invoice.pdf', async (req, res) => {
    const token = String(req.query.token || req.headers.authorization?.replace('Bearer ', '') || '');
    const fineId = req.params.fineId;
    const asAttachment =
      String(req.query.download || '') === '1' ||
      String(req.query.download || '').toLowerCase() === 'true';

    const { buildFineInvoicePdfForRequest } = await getEngine();
    const pdfRes = await buildFineInvoicePdfForRequest(fineId, token);
    if (!pdfRes.ok) {
      res.status(pdfRes.status).json({ success: false, message: pdfRes.message, data: null });
      return;
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader(
      'Content-Disposition',
      `${asAttachment ? 'attachment' : 'inline'}; filename="${pdfRes.fileName}"`
    );
    res.send(pdfRes.buffer);
  });

  app.get('/api/files/:fileId/meta', async (req, res) => {
    const token = String(req.query.token || req.headers.authorization?.replace('Bearer ', '') || '');
    const { getAuthorizedFileRecord } = await getEngine();
    const record = getAuthorizedFileRecord(req.params.fileId, token);
    if (!record) {
      res.status(403).json({ success: false, message: 'Forbidden or file not found.', data: null });
      return;
    }
    let driveAccess: { checked: boolean; accessible: boolean; error?: string; mimeType?: string } = {
      checked: false,
      accessible: Boolean(record.driveFileId),
    };
    if (record.driveFileId) {
      const check = await verifyGoogleDriveFileAccess(record.driveFileId);
      driveAccess = {
        checked: true,
        accessible: check.accessible,
        error: check.reason,
        mimeType: check.mimeType,
      };
    }
    res.json({
      success: true,
      message: 'Authorized file metadata loaded.',
      data: {
        fileId: record.fileId,
        fileName: record.fileName,
        mimeType: record.mimeType,
        driveFileId: record.driveFileId,
        driveSyncStatus: record.driveSyncStatus,
        uploadError: record.uploadError,
        fileUrl: record.fileUrl,
        uploadDate: record.uploadDate,
        bikeNumber: record.bikeNumber,
        riderId: record.riderId,
        oilChangeRecordId: record.oilChangeRecordId,
        hasLocalDiskFile: record.hasLocalDiskFile,
        driveAccess,
      },
    });
  });

  app.get('/api/files/:fileId', async (req, res) => {
    const token = String(req.query.token || req.headers.authorization?.replace('Bearer ', '') || '');
    const { getAuthorizedFileRecord } = await getEngine();
    const record = getAuthorizedFileRecord(req.params.fileId, token);
    if (!record) {
      res.status(403).json({ success: false, message: 'Forbidden or file not found.', data: null });
      return;
    }

    const asAttachment =
      String(req.query.download || '') === '1' ||
      String(req.query.download || '').toLowerCase() === 'true';

    // If stored on private Google Drive, verify Drive permission when configured (never expose broken/unauthorized Drive files)
    if (record.driveFileId) {
      const driveCheck = await verifyGoogleDriveFileAccess(record.driveFileId);
      if (driveCheck.checked && !driveCheck.accessible && !record.hasLocalDiskFile) {
        res.status(403).json({
          success: false,
          message: driveCheck.reason || 'Google Drive permission check failed for this private file.',
          data: null,
        });
        return;
      }
    }

    if (record.hasLocalDiskFile && record.filePath) {
      res.setHeader('Content-Type', record.mimeType);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader(
        'Content-Disposition',
        `${asAttachment ? 'attachment' : 'inline'}; filename="${record.fileName}"`
      );
      fs.createReadStream(record.filePath).pipe(res);
      return;
    }

    if (record.driveFileId) {
      const driveData = await downloadGoogleDriveFile(record.driveFileId);
      if (!driveData.ok || !driveData.buffer) {
        res.status(403).json({
          success: false,
          message: driveData.error || 'Unable to download private file from Google Drive.',
          data: null,
        });
        return;
      }
      res.setHeader('Content-Type', driveData.mimeType || record.mimeType);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader(
        'Content-Disposition',
        `${asAttachment ? 'attachment' : 'inline'}; filename="${driveData.fileName || record.fileName}"`
      );
      res.send(driveData.buffer);
      return;
    }

    res.status(404).json({ success: false, message: 'File contents unavailable.', data: null });
  });

function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function createZipBuffer(entries: Array<{ name: string; content: Buffer }>): Buffer {
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name.replace(/\\/g, '/'), 'utf8');
    const data = entry.content;
    const crc = crc32(data);

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0, 6);
    localHeader.writeUInt16LE(0, 8);
    localHeader.writeUInt16LE(0, 10);
    localHeader.writeUInt16LE(0, 12);
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(data.length, 18);
    localHeader.writeUInt32LE(data.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);

    localParts.push(localHeader, nameBuf, data);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0, 8);
    centralHeader.writeUInt16LE(0, 10);
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(data.length, 20);
    centralHeader.writeUInt32LE(data.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + data.length;
  }

  const centralDir = Buffer.concat(centralParts);
  const endRecord = Buffer.alloc(22);
  endRecord.writeUInt32LE(0x06054b50, 0);
  endRecord.writeUInt16LE(0, 4);
  endRecord.writeUInt16LE(0, 6);
  endRecord.writeUInt16LE(entries.length, 8);
  endRecord.writeUInt16LE(entries.length, 10);
  endRecord.writeUInt32LE(centralDir.length, 12);
  endRecord.writeUInt32LE(offset, 16);
  endRecord.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralDir, endRecord]);
}

  app.get('/api/source-files', (_req, res) => {
    res.json({
      success: true,
      data: {
        appsScript: readSourceFolder('google_apps_script'),
        flutterApp: readSourceFolder('flutter_rider_app'),
      },
    });
  });

  app.get('/api/download-flutter-zip', (_req, res) => {
    const zipEntries = readZipEntries(['flutter_rider_app']);
    const zipBuf = createZipBuffer(zipEntries);
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="fledx_rider_flutter_app.zip"');
    res.send(zipBuf);
  });

  app.get('/api/download-backend-zip', (_req, res) => {
    const zipEntries = readZipEntries([
      'google_apps_script',
      'src',
      'public',
      'server.ts',
      'index.html',
      'package.json',
      'tsconfig.json',
      'vite.config.ts',
      'metadata.json',
    ]);
    const zipBuf = createZipBuffer(zipEntries);
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="fledx_backend_and_admin_panel.zip"');
    res.send(zipBuf);
  });

  app.get('/api/download-full-project-zip', (_req, res) => {
    const zipEntries = readZipEntries([
      'google_apps_script',
      'flutter_rider_app',
      'src',
      'public',
      'server.ts',
      'index.html',
      'package.json',
      'tsconfig.json',
      'vite.config.ts',
      'metadata.json',
    ]);
    const zipBuf = createZipBuffer(zipEntries);
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="fledx_complete_project.zip"');
    res.send(zipBuf);
  });

  // Google Sheets & Google Drive 1P Sync Routes (Admin-only + OAuth Bearer token / Apps Script Bridge)
  app.get('/api/google/status', async (req, res) => {
    if (!(await requireAdminHeader(req))) {
      res.status(401).json({ success: false, message: 'Unauthorized admin session.', data: null });
      return;
    }
    const { getDatabaseSnapshot } = await getEngine();
    res.json({
      success: true,
      message: 'Google sync status loaded.',
      data: {
        config: getPublicGoogleSyncConfig(),
        runtime: getGoogleRuntimeStatus(),
        syncOverview: getSyncControlOverview(getDatabaseSnapshot(), getGoogleRuntimeStatus(), getPublicGoogleSyncConfig()),
      },
    });
  });

  app.post('/api/google/register-token', async (req, res) => {
    if (!(await requireAdminHeader(req))) {
      res.status(401).json({ success: false, message: 'Unauthorized admin session.', data: null });
      return;
    }
    const bearer = getGoogleBearer(req);
    if (!bearer) {
      res.status(400).json({ success: false, message: 'Missing Google OAuth Bearer token.', data: null });
      return;
    }
    setRuntimeGoogleToken(bearer);
    const engine = await getEngine();
    const snap = engine.getDatabaseSnapshot() as Record<string, any>;
    const hasPendingDeletions = Array.isArray(snap.Sync_Deletions) &&
      snap.Sync_Deletions.some(
        (d: Record<string, any>) => !String(d.Restored_At || '').trim() && String(d.Propagated_To_Sheets || '').toUpperCase() !== 'TRUE'
      );
    if (hasPendingDeletions) {
      triggerBackgroundGoogleSync(engine.getDatabaseSnapshot, engine.mergeSheetApprovalsIntoDb);
    }
    engine.syncPendingDriveFilesInternal()
      .then((s) => {
        if (s.syncedCount > 0) triggerBackgroundGoogleSync(engine.getDatabaseSnapshot, engine.mergeSheetApprovalsIntoDb);
      })
      .catch(() => {});
    res.json({
      success: true,
      message: 'Google Workspace session linked cleanly.',
      data: {
        config: getPublicGoogleSyncConfig(),
        runtime: getGoogleRuntimeStatus(),
      },
    });
  });

  app.post('/api/google/provision-drive', async (req, res) => {
    if (!(await requireAdminHeader(req))) {
      res.status(401).json({ success: false, message: 'Unauthorized admin session.', data: null });
      return;
    }
    const bearer = getGoogleBearer(req) || getRuntimeGoogleToken() || '';
    if (!bearer) {
      res.status(401).json({ success: false, message: 'Sign in with Google first to create private Drive folders.', data: null });
      return;
    }
    try {
      await provisionFledxDriveFolders(bearer, req.body?.email);
      res.json({
        success: true,
        message: 'Private FLEDX Google Drive folder hierarchy verified/created.',
        data: {
          config: getPublicGoogleSyncConfig(),
          runtime: getGoogleRuntimeStatus(),
        },
      });
    } catch (e) {
      res.status(400).json({
        success: false,
        message: e instanceof Error ? e.message : 'Failed to create Google Drive folders.',
        data: null,
      });
    }
  });

  app.post('/api/google/apps-script-bridge', async (req, res) => {
    if (!(await requireAdminHeader(req))) {
      res.status(401).json({ success: false, message: 'Unauthorized admin session.', data: null });
      return;
    }
    const rawUrl = String(req.body?.appsScriptUrl || '').trim();
    const adminEmail = String(req.body?.adminEmail || 'admin@fledx.ae').trim();
    const adminPassword = String(req.body?.adminPassword || '').trim();
    const urlCheck = validateAppsScriptUrl(rawUrl);
    if (!urlCheck.valid) {
      res.status(400).json({
        success: false,
        message: urlCheck.error || 'Enter a valid Google Apps Script Web App URL (https://script.google.com/...).',
        data: {
          config: getPublicGoogleSyncConfig(),
          runtime: getGoogleRuntimeStatus(),
        },
      });
      return;
    }
    try {
      const engine = await getEngine();
      const googleToken = getGoogleBearer(req);
      if (googleToken) {
        setRuntimeGoogleToken(googleToken);
      }
      const bridgeResult = await saveAppsScriptBridge(
        urlCheck.normalizedUrl,
        adminEmail,
        adminPassword,
        engine.getDatabaseSnapshot()
      );
      engine.syncPendingDriveFilesInternal()
        .then((s) => {
          if (s.syncedCount > 0) triggerBackgroundGoogleSync(engine.getDatabaseSnapshot, engine.mergeSheetApprovalsIntoDb);
        })
        .catch(() => {});
      res.json({
        success: true,
        message: bridgeResult.synced
          ? 'Permanent Apps Script URL saved forever & 24/7 two-way Google Sheets sync is active!'
          : `Permanent Apps Script URL saved forever and will auto-sync 24/7 every 20s (Initial Sheet check: ${bridgeResult.syncError})`,
        data: {
          synced: bridgeResult.synced,
          syncWarning: bridgeResult.syncError || '',
          config: getPublicGoogleSyncConfig(),
          runtime: getGoogleRuntimeStatus(),
        },
      });
    } catch (e) {
      res.status(400).json({
        success: false,
        message: e instanceof Error ? e.message : 'Failed to save Apps Script Web App URL.',
        data: {
          config: getPublicGoogleSyncConfig(),
          runtime: getGoogleRuntimeStatus(),
        },
      });
    }
  });

  app.post('/api/google/provision', async (req, res) => {
    if (!(await requireAdminHeader(req))) {
      res.status(401).json({ success: false, message: 'Unauthorized admin session.', data: null });
      return;
    }
    const bearer = getGoogleBearer(req) || getRuntimeGoogleToken() || '';
    if (!bearer) {
      res.status(401).json({ success: false, message: 'Sign in with Google first to provision a Workspace.', data: null });
      return;
    }
    try {
      const { getDatabaseSnapshot } = await getEngine();
      await provisionFledxGoogleWorkspace(bearer, req.body?.email);
      await pushDatabaseToGoogleSheets(bearer, getDatabaseSnapshot());
      res.json({
        success: true,
        message: '21-tab FLEDX Google Spreadsheet & private Drive folders created and live auto-sync enabled!',
        data: {
          config: getPublicGoogleSyncConfig(),
          runtime: getGoogleRuntimeStatus(),
        },
      });
    } catch (e) {
      res.status(400).json({ success: false, message: e instanceof Error ? e.message : 'Google Sheets provision failed', data: null });
    }
  });

  app.post('/api/google/link-existing', async (req, res) => {
    if (!(await requireAdminHeader(req))) {
      res.status(401).json({ success: false, message: 'Unauthorized admin session.', data: null });
      return;
    }
    const bearer = getGoogleBearer(req) || getRuntimeGoogleToken() || '';
    const spreadsheetId = String(req.body?.spreadsheetId || '').trim();
    if (!bearer || !spreadsheetId) {
      res.status(400).json({ success: false, message: 'Google Bearer token and Spreadsheet ID are required.', data: null });
      return;
    }
    try {
      const { mergeSheetApprovalsIntoDb } = await getEngine();
      const linked = await linkExistingSpreadsheet(bearer, spreadsheetId, req.body?.email);
      const pullResult = await pullApprovalsFromGoogleSheet(mergeSheetApprovalsIntoDb, bearer, true);
      const createdCount = linked.inspection?.createdTabs?.length || 0;
      const addedColsTabsCount = Object.keys(linked.inspection?.addedColumnsByTab || {}).length;
      res.json({
        success: true,
        message: `Spreadsheet linked cleanly (preserved existing data; added ${createdCount} missing tab(s), updated ${addedColsTabsCount} tab header(s), pulled ${pullResult.updatedCount} record update(s)).`,
        data: {
          config: getPublicGoogleSyncConfig(),
          runtime: getGoogleRuntimeStatus(),
          inspection: linked.inspection,
          pullResult,
        },
      });
    } catch (e) {
      res.status(400).json({ success: false, message: e instanceof Error ? e.message : 'Failed to link spreadsheet', data: null });
    }
  });

  app.post('/api/google/push', async (req, res) => {
    if (!(await requireAdminHeader(req))) {
      res.status(401).json({ success: false, message: 'Unauthorized admin session.', data: null });
      return;
    }
    const reqBearer = getGoogleBearer(req);
    if (reqBearer) setRuntimeGoogleToken(reqBearer);
    const bearer = reqBearer || getRuntimeGoogleToken() || '';
    const existingCfg = loadGoogleSyncConfig();
    if (!bearer && !existingCfg?.appsScriptUrl) {
      res.status(401).json({ success: false, message: 'Sign in with Google or connect an Apps Script Web App URL first.', data: null });
      return;
    }
    let oauthPushed = false;
    try {
      const { getDatabaseSnapshot } = await getEngine();
      if (bearer && existingCfg?.spreadsheetId) {
        await pushDatabaseToGoogleSheets(bearer, getDatabaseSnapshot());
        oauthPushed = true;
      }
      if (existingCfg?.appsScriptUrl && existingCfg.appsScriptAdminEmail && existingCfg.appsScriptAdminPassword) {
        await pushSnapshotToAppsScript(
          existingCfg.appsScriptUrl,
          existingCfg.appsScriptAdminEmail,
          existingCfg.appsScriptAdminPassword,
          getDatabaseSnapshot()
        );
        existingCfg.lastSyncedAt = new Date().toISOString();
        existingCfg.lastSyncError = '';
        saveGoogleSyncConfig(existingCfg);
      }
      res.json({
        success: true,
        message: 'All 29 tabs synchronized to Google Sheets.',
        data: {
          config: getPublicGoogleSyncConfig(),
          runtime: getGoogleRuntimeStatus(),
        },
      });
    } catch (e) {
      const rawMsg = e instanceof Error ? e.message : 'Sync failed';
      const msg =
        oauthPushed && /invalid apps script admin email or password/i.test(rawMsg)
          ? 'Google Sheet updated via Google Sign-In, but your Apps Script Web App URL still rejected admin credentials. Open script.google.com, Run setupFledxSystem(), and Deploy → Manage deployments → New version.'
          : rawMsg;
      res.status(400).json({ success: false, message: msg, data: null });
    }
  });

  app.post('/api/google/sync-now', async (req, res) => {
    if (!(await requireAdminHeader(req))) {
      res.status(401).json({ success: false, message: 'Unauthorized admin session.', data: null });
      return;
    }
    const bearer = getGoogleBearer(req);
    if (bearer) setRuntimeGoogleToken(bearer);
    try {
      const engine = await getEngine();
      const result = await syncNow(engine.getDatabaseSnapshot, engine.mergeSheetApprovalsIntoDb, bearer || undefined);
      res.json({
        success: true,
        message:
          result.pulledCount > 0
            ? `Synced with Google Sheets & pulled ${result.pulledCount} update(s).`
            : 'All tabs & Dashboard synchronized cleanly with Google Sheets.',
        data: {
          config: getPublicGoogleSyncConfig(),
          runtime: getGoogleRuntimeStatus(),
          syncOverview: getSyncControlOverview(engine.getDatabaseSnapshot(), getGoogleRuntimeStatus(), getPublicGoogleSyncConfig()),
          pullResult: result,
        },
      });
    } catch (e) {
      res.status(400).json({
        success: false,
        message: e instanceof Error ? e.message : 'Manual sync failed.',
        data: {
          config: getPublicGoogleSyncConfig(),
          runtime: getGoogleRuntimeStatus(),
          pullResult: null,
        },
      });
    }
  });

  app.post('/api/google/pull', async (req, res) => {
    if (!(await requireAdminHeader(req))) {
      res.status(401).json({ success: false, message: 'Unauthorized admin session.', data: null });
      return;
    }
    const bearer = getGoogleBearer(req) || getRuntimeGoogleToken() || '';
    if (bearer) setRuntimeGoogleToken(bearer);
    const existingCfg = loadGoogleSyncConfig();
    if (!bearer && !existingCfg?.appsScriptUrl) {
      res.status(401).json({ success: false, message: 'Sign in with Google or connect an Apps Script Web App URL first.', data: null });
      return;
    }
    try {
      const { mergeSheetApprovalsIntoDb } = await getEngine();
      const pullResult = await pullApprovalsFromGoogleSheet(mergeSheetApprovalsIntoDb, bearer || undefined, true);
      res.json({
        success: true,
        message:
          pullResult.updatedCount > 0
            ? `Pulled ${pullResult.updatedCount} approval/update(s) from Google Sheet (${pullResult.changes.slice(0, 3).join(', ')})`
            : 'Checked Google Sheet — all approvals are already up to date.',
        data: {
          config: getPublicGoogleSyncConfig(),
          runtime: getGoogleRuntimeStatus(),
          pullResult,
        },
      });
    } catch (e) {
      res.status(400).json({ success: false, message: e instanceof Error ? e.message : 'Pull from Google Sheet failed', data: null });
    }
  });

  app.post('/api/google/test-connection', async (req, res) => {
    if (!(await requireAdminHeader(req))) {
      res.status(401).json({ success: false, message: 'Unauthorized admin session.', data: null });
      return;
    }
    const bearer = getGoogleBearer(req);
    if (bearer) setRuntimeGoogleToken(bearer);
    try {
      const { getDatabaseSnapshot } = await getEngine();
      const testResult = await runRealConnectionTest(getDatabaseSnapshot, bearer || undefined);
      const failedChecks = testResult.checks.filter((c) => !c.passed);
      res.json({
        success: testResult.ok,
        message: testResult.ok
          ? 'All Google Sheets & Drive connection checks passed.'
          : `${failedChecks.length} check(s) need attention: ${failedChecks.map((c) => `${c.label} — ${c.detail}`).join(' | ')}`,
        data: {
          ...testResult,
          config: getPublicGoogleSyncConfig(),
          runtime: getGoogleRuntimeStatus(),
        },
      });
    } catch (e) {
      res.status(400).json({
        success: false,
        message: e instanceof Error ? e.message : 'Connection test failed.',
        data: {
          ok: false,
          checks: [],
          testedAt: new Date().toISOString(),
          config: getPublicGoogleSyncConfig(),
          runtime: getGoogleRuntimeStatus(),
        },
      });
    }
  });

  app.get('/api/google/public-sync-info', async (_req, res) => {
    const publicCfg = getPublicGoogleSyncConfig();
    const runtime = getGoogleRuntimeStatus();
    let pollingIntervalSeconds = 30;
    try {
      const { dispatchFledxAction } = await getEngine();
      const appCfgRes = await dispatchFledxAction({ action: 'getPublicAppConfig' });
      const rawPoll = Number((appCfgRes?.data as Record<string, unknown> | null)?.pollingIntervalSeconds);
      if (Number.isFinite(rawPoll) && rawPoll >= 10 && rawPoll <= 300) {
        pollingIntervalSeconds = rawPoll;
      }
    } catch {
      // Fallback to 30s default
    }
    res.json({
      success: true,
      message: 'Public sync status loaded.',
      data: {
        syncState: runtime.syncState,
        spreadsheetName: runtime.spreadsheetName,
        spreadsheetId: publicCfg?.spreadsheetId || '',
        spreadsheetUrl: publicCfg?.spreadsheetUrl || '',
        lastSyncedAt: publicCfg?.lastSyncedAt || '',
        lastFailedSyncAt: publicCfg?.lastFailedSyncAt || '',
        lastSyncError: publicCfg?.lastSyncError || '',
        driveFolderReady: Boolean(
          publicCfg?.subfolders?.Oil_Change_Invoices || publicCfg?.rootFolderId || publicCfg?.appsScriptUrl
        ),
        isAutoSyncReady: runtime.isAutoSyncReady,
        pollingIntervalSeconds,
      },
    });
  });

  // Firebase Cloud Firestore Migration, Backup & Controlled Reporting Push Routes
  const backupsDir = path.resolve(process.cwd(), 'data', 'backups');
  const ensureBackupsDir = () => {
    if (!fs.existsSync(backupsDir)) fs.mkdirSync(backupsDir, { recursive: true });
  };
  const resolveSafeBackupPath = (fileName: string): string | null => {
    if (!/^[a-zA-Z0-9._-]+\.json$/.test(fileName)) return null;
    const resolved = path.resolve(backupsDir, fileName);
    if (!resolved.startsWith(backupsDir + path.sep)) return null;
    return resolved;
  };

  app.get('/api/firebase/migration-export', async (req, res) => {
    if (!(await requireAdminHeader(req))) {
      res.status(401).json({ success: false, message: 'Unauthorized admin session.', data: null });
      return;
    }
    const { getDatabaseSnapshot } = await getEngine();
    const bundle = buildSanitizedFirestoreExport(getDatabaseSnapshot());
    res.json({
      success: true,
      message: `Prepared ${bundle.totalRecords} sanitized records for Firestore migration.`,
      data: bundle,
    });
  });

  app.post('/api/firebase/backup', async (req, res) => {
    if (!(await requireAdminHeader(req))) {
      res.status(401).json({ success: false, message: 'Unauthorized admin session.', data: null });
      return;
    }
    ensureBackupsDir();
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const sourceType = body.sourceType === 'FIRESTORE' ? 'FIRESTORE' : 'LEGACY_JSON';
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const fileName = `fledx_${sourceType.toLowerCase()}_backup_${stamp}.json`;
    const filePath = resolveSafeBackupPath(fileName);
    if (!filePath) {
      res.status(400).json({ success: false, message: 'Invalid backup filename.', data: null });
      return;
    }

    let payloadToSave: Record<string, unknown>;
    let totalRecords = 0;
    if (sourceType === 'FIRESTORE' && body.collections && typeof body.collections === 'object') {
      totalRecords = Number(body.totalRecords || 0);
      payloadToSave = {
        sourceType: 'FIRESTORE',
        exportedAt: new Date().toISOString(),
        createdBy: String(body.createdBy || 'admin'),
        totalRecords,
        collections: body.collections,
      };
    } else {
      const { getDatabaseSnapshot } = await getEngine();
      const exported = buildSanitizedFirestoreExport(getDatabaseSnapshot());
      totalRecords = exported.totalRecords;
      payloadToSave = {
        sourceType: 'LEGACY_JSON',
        exportedAt: exported.exportedAt,
        totalRecords,
        counts: exported.counts,
        collections: exported.collections,
      };
    }

    fs.writeFileSync(filePath, JSON.stringify(payloadToSave, null, 2), 'utf8');
    const stat = fs.statSync(filePath);
    res.json({
      success: true,
      message: `Backup saved (${totalRecords} records).`,
      data: {
        fileName,
        sizeBytes: stat.size,
        createdAt: stat.mtime.toISOString(),
        sourceType,
        totalRecords,
      },
    });
  });

  app.get('/api/firebase/backups', async (req, res) => {
    if (!(await requireAdminHeader(req))) {
      res.status(401).json({ success: false, message: 'Unauthorized admin session.', data: null });
      return;
    }
    ensureBackupsDir();
    const entries = fs
      .readdirSync(backupsDir)
      .filter((f) => f.endsWith('.json') && resolveSafeBackupPath(f))
      .map((fileName) => {
        const filePath = resolveSafeBackupPath(fileName)!;
        const stat = fs.statSync(filePath);
        let sourceType = fileName.includes('firestore') ? 'FIRESTORE' : 'LEGACY_JSON';
        let totalRecords: number | undefined;
        try {
          const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8')) as Record<string, unknown>;
          if (typeof parsed.sourceType === 'string') sourceType = parsed.sourceType;
          if (typeof parsed.totalRecords === 'number') totalRecords = parsed.totalRecords;
        } catch {
          // Leave optional metadata blank if file is raw legacy snapshot
        }
        return {
          fileName,
          sizeBytes: stat.size,
          createdAt: stat.mtime.toISOString(),
          sourceType,
          totalRecords,
        };
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    res.json({
      success: true,
      message: `Loaded ${entries.length} backup checkpoint(s).`,
      data: entries,
    });
  });

  app.get('/api/firebase/backups/:fileName', async (req, res) => {
    if (!(await requireAdminHeader(req))) {
      res.status(401).json({ success: false, message: 'Unauthorized admin session.', data: null });
      return;
    }
    const filePath = resolveSafeBackupPath(String(req.params.fileName || ''));
    if (!filePath || !fs.existsSync(filePath)) {
      res.status(404).json({ success: false, message: 'Backup file not found.', data: null });
      return;
    }
    res.setHeader('Content-Type', 'application/json');
    res.sendFile(filePath);
  });

  app.post('/api/firebase/sheets-push-snapshot', async (req, res) => {
    if (!(await requireAdminHeader(req))) {
      res.status(401).json({ success: false, message: 'Unauthorized admin session.', data: null });
      return;
    }
    const bearer = getGoogleBearer(req) || getRuntimeGoogleToken() || '';
    if (!bearer) {
      res.status(401).json({
        success: false,
        message: 'Google Sheets authorization token missing. Please sign in with Google first.',
        data: null,
      });
      return;
    }
    try {
      const { getDatabaseSnapshot } = await getEngine();
      const updatedCfg = await pushDatabaseToGoogleSheets(bearer, getDatabaseSnapshot());
      res.json({
        success: true,
        message: 'Controlled Firestore reporting push to Google Sheets completed.',
        data: {
          spreadsheetId: updatedCfg.spreadsheetId,
          spreadsheetUrl: updatedCfg.spreadsheetUrl,
          lastSyncedAt: updatedCfg.lastSyncedAt,
        },
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        message: err instanceof Error ? err.message : 'Google Sheets push failed.',
        data: null,
      });
    }
  });

  // Redirect legacy /oil-mechanic URL cleanly into the unified Mechanic App Oil tab (strictly 4 apps)
  app.get(['/oil-mechanic', '/oil-mechanic/'], (_req, res) => {
    return res.redirect(302, '/mechanic/?tab=oil');
  });
  app.get('/oil-mechanic/*', (_req, res) => {
    return res.redirect(302, '/mechanic/?tab=oil');
  });

  // Serve per-app static icons from public/<app>/icons first, with fallback to public/icons
  for (const appDir of ['rider', 'mechanic', 'forms', 'admin'] as const) {
    app.use(`/${appDir}/icons`, express.static(path.resolve(process.cwd(), 'public', appDir, 'icons'), { maxAge: '7d' }));
  }
  const PUBLIC_ICONS_DIR = path.resolve(process.cwd(), 'public/icons');
  app.use(
    ['/icons', '/rider/icons', '/mechanic/icons', '/forms/icons', '/admin/icons'],
    express.static(PUBLIC_ICONS_DIR, { maxAge: '7d' })
  );

  function applyPwaHeaders(req: express.Request, res: express.Response) {
    const origin = req.headers.origin;
    if (origin) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Vary', 'Origin');
    }
  }

  app.get('/:appKey(rider|mechanic|forms|admin)/manifest.webmanifest', (req, res) => {
    applyPwaHeaders(req, res);
    res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');
    res.status(200).json(buildAppManifest(req.params.appKey));
  });

  app.get('/api/manifest/:appFile', (req, res) => {
    applyPwaHeaders(req, res);
    const raw = String(req.params.appFile || '').replace('.webmanifest', '');
    res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');
    res.status(200).json(buildAppManifest(raw));
  });

  // Always serve a valid scoped Service Worker at /<app>/sw.js
  function buildScopedSwScript(appKey: string): string {
    const safeApp = resolveAppKey(appKey);
    return `
const CACHE_NAME = 'fledx-pwa-${safeApp}-v8';
const STATIC_PRECACHE = [
  '/offline.html',
  '/${safeApp}/icons/${safeApp}-192.png',
  '/${safeApp}/icons/${safeApp}-512.png',
  '/${safeApp}/icons/${safeApp}.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(STATIC_PRECACHE))
      .catch(() => {})
      .finally(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter((k) => k.startsWith('fledx-pwa-${safeApp}-') && k !== CACHE_NAME)
        .map((k) => caches.delete(k))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Never intercept or cache API calls, auth, manifests, service workers, or dev bundler modules
  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.endsWith('/sw.js') ||
    url.pathname === '/sw.js' ||
    url.pathname === '/dev-sw.js' ||
    url.pathname.endsWith('.webmanifest') ||
    url.pathname.startsWith('/@') ||
    url.pathname.startsWith('/src/') ||
    url.pathname.startsWith('/node_modules/')
  ) {
    return;
  }

  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        return await fetch(req);
      } catch {
        const offline = await caches.match('/offline.html');
        if (offline) return offline;
        return new Response('Offline — Please reconnect to continue.', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      }
    })());
    return;
  }

  const isStaticAsset =
    url.pathname.includes('/icons/') ||
    url.pathname.startsWith('/assets/') ||
    url.pathname === '/offline.html' ||
    /\\.(js|css|png|svg|ico|webp|woff2?)$/i.test(url.pathname);

  if (!isStaticAsset) return;

  event.respondWith((async () => {
    try {
      const networkRes = await fetch(req);
      if (networkRes && networkRes.ok) {
        const cache = await caches.open(CACHE_NAME);
        cache.put(req, networkRes.clone()).catch(() => {});
      }
      return networkRes;
    } catch {
      const cached = await caches.match(req);
      if (cached) return cached;
      return new Response('', { status: 503, statusText: 'Offline asset unavailable' });
    }
  })());
});

self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { notification: { title: 'FLEDX ${safeApp.toUpperCase()}', body: event.data ? event.data.text() : '' } };
  }
  const n = payload.notification || payload;
  const title = n.title || 'FLEDX Alert';
  const rawUrl = (payload.data && payload.data.url) || '/${safeApp}/';
  const safeUrl = (typeof rawUrl === 'string' && rawUrl.startsWith('/') && !rawUrl.startsWith('//')) ? rawUrl : '/${safeApp}/';
  const options = {
    body: n.body || 'You have a new FLEDX notification.',
    icon: '/${safeApp}/icons/${safeApp}-192.png',
    badge: '/${safeApp}/icons/${safeApp}-192.png',
    data: { url: safeUrl },
    tag: (payload.data && payload.data.type) || 'fledx-${safeApp}-alert',
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const rawUrl = (event.notification.data && event.notification.data.url) || '/${safeApp}/';
  const targetUrl = (typeof rawUrl === 'string' && rawUrl.startsWith('/') && !rawUrl.startsWith('//')) ? rawUrl : '/${safeApp}/';
  event.waitUntil((async () => {
    const windowClients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of windowClients) {
      if (client.url.includes('/${safeApp}/') && 'focus' in client) {
        return client.focus();
      }
    }
    if (self.clients.openWindow) {
      return self.clients.openWindow(targetUrl);
    }
  })());
});
`.trim();
  }

  app.get('/:appKey(rider|mechanic|forms|admin)/sw.js', (req, res) => {
    applyPwaHeaders(req, res);
    const appKey = resolveAppKey(req.params.appKey || 'rider');
    res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
    res.setHeader('Service-Worker-Allowed', `/${appKey}/`);
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.status(200).send(buildScopedSwScript(appKey));
  });

  // Canonicalize bare app entry URLs (/rider -> /rider/) so every installed PWA stays strictly inside its /<app>/ scope
  app.get(/^\/(rider|mechanic|forms|admin|code)$/, (req, res) => {
    const qIdx = req.originalUrl.indexOf('?');
    const qs = qIdx >= 0 ? req.originalUrl.slice(qIdx) : '';
    return res.redirect(302, `${req.path}/${qs}`);
  });

  // Redirect only explicit /?app=<other> queries; serve HTTP 200 on / directly for readiness probes
  app.get('/', (req, res, next) => {
    if (req.query?.app) {
      const targetApp = resolveAppKey(req.query.app);
      return res.redirect(302, `/${targetApp}/`);
    }
    return next();
  });

  // Serve /<app>/ routes directly with HTTP 200 (bind TCP port 3000 BEFORE heavy Vite/engine warmup)
  const isProduction = process.env.NODE_ENV === 'production';
  let vitePromise: Promise<ViteDevServer> | null = null;
  const getViteServer = (): Promise<ViteDevServer> => {
    if (!vitePromise) {
      vitePromise = import('vite').then(({ createServer }) =>
        createServer({
          server: {
            middlewareMode: true,
            allowedHosts: true,
            hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
            ...(process.env.DISABLE_HMR === 'true' ? { ws: false } : {}),
          },
          appType: 'spa',
        })
      );
    }
    return vitePromise;
  };

  if (!isProduction) {
    const devTemplatePath = path.resolve(process.cwd(), 'index.html');
    const cachedDevTemplate = fs.readFileSync(devTemplatePath, 'utf-8');

    const serveDevHtml = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
      if (isNonHtmlAssetPath(req.originalUrl)) return next();
      try {
        const vite = await getViteServer();
        const rawTemplate = fs.existsSync(devTemplatePath)
          ? fs.readFileSync(devTemplatePath, 'utf-8')
          : cachedDevTemplate;
        let html = await vite.transformIndexHtml(req.originalUrl, rawTemplate);
        html = injectAppHeadMetadata(html, req.originalUrl, req.query?.app);
        res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' }).end(html);
      } catch (e) {
        next(e);
      }
    };

    app.get(
      ['/admin', '/admin/', '/forms', '/forms/', '/mechanic', '/mechanic/', '/rider', '/rider/', '/code', '/code/', '/admin/*', '/forms/*', '/mechanic/*', '/rider/*', '/code/*'],
      serveDevHtml
    );
    app.use((req, res, next) => {
      getViteServer()
        .then((vite) => vite.middlewares(req, res, next))
        .catch(next);
    });
    app.use('*', serveDevHtml);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    const distIndexPath = path.join(distDir, 'index.html');
    let cachedProdHtml = fs.existsSync(distIndexPath) ? fs.readFileSync(distIndexPath, 'utf-8') : null;

    app.use('/assets', express.static(path.join(distDir, 'assets'), { index: false, maxAge: '7d', immutable: true }));
    app.use(express.static(distDir, { index: false, maxAge: '1h' }));
    app.get('*', (req, res, next) => {
      if (isNonHtmlAssetPath(req.originalUrl)) return next();
      if (!cachedProdHtml && fs.existsSync(distIndexPath)) {
        cachedProdHtml = fs.readFileSync(distIndexPath, 'utf-8');
      }
      if (!cachedProdHtml) {
        const appKey = resolveAppKeyFromRequest(req.originalUrl, req.query?.app);
        const appMeta = APP_MANIFEST_META[appKey] || APP_MANIFEST_META.rider;
        res
          .status(503)
          .set({
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-store',
            'Retry-After': '2',
          })
          .end(buildRetryableWarmupHtml(appMeta.name, 'Production build assets are still finalizing. Retrying automatically...'));
        return;
      }
      const html = injectAppHeadMetadata(cachedProdHtml, req.originalUrl, req.query?.app);
      res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' }).end(html);
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`FLEDX Delivery Service running on http://localhost:${PORT}`);
    // Warm engine & Vite in parallel right after TCP port 3000 is open
    void getEngine().catch(() => {});
    if (!isProduction) {
      void getViteServer().catch((err) => {
        console.error('[Vite startup error]', err);
      });
    }
  });

  // Run non-blocking background initialization only after port 3000 is open for health checks
  setTimeout(() => {
    getEngine()
      .then((engine) => {
        engine.runDailyMulkiyaExpiryCheck();
      })
      .catch(() => {});
  }, 1500);

  setInterval(() => {
    getEngine()
      .then((engine) => {
        const res = engine.runDailyMulkiyaExpiryCheck();
        if (res.notificationsCreated > 0) {
          triggerBackgroundGoogleSync(engine.getDatabaseSnapshot, engine.mergeSheetApprovalsIntoDb);
        }
      })
      .catch(() => {});
  }, 6 * 60 * 60 * 1000);

  // Continuous 24/7 two-way Google Sheets sync (boot warm-up + every 20 seconds permanently)
  setTimeout(() => {
    getEngine()
      .then((engine) =>
        runContinuous247SyncTick(
          engine.getDatabaseSnapshot,
          engine.mergeSheetApprovalsIntoDb,
          engine.syncPendingDriveFilesInternal
        )
      )
      .catch(() => {});
  }, 4000);
  setInterval(() => {
    getEngine()
      .then((engine) =>
        runContinuous247SyncTick(
          engine.getDatabaseSnapshot,
          engine.mergeSheetApprovalsIntoDb,
          engine.syncPendingDriveFilesInternal
        )
      )
      .catch(() => {});
  }, 20000);
}

startServer();
