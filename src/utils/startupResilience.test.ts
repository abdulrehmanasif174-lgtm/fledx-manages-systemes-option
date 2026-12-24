import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyStartupFailure,
  isChunkLoadError,
  isSafeReadAction,
  isTransientRetryableStatus,
  probeBackendHealth,
} from './startupResilience.ts';

test('isSafeReadAction allows idempotent read/session actions and blocks all mutations', () => {
  assert.equal(isSafeReadAction('validateAdminSession'), true);
  assert.equal(isSafeReadAction('validateSession'), true);
  assert.equal(isSafeReadAction('getDropdownData'), true);
  assert.equal(isSafeReadAction('getRiderDashboard'), true);
  assert.equal(isSafeReadAction('getAdminDashboard'), true);
  assert.equal(isSafeReadAction('getMechanicDashboard'), true);
  assert.equal(isSafeReadAction('searchRiders'), true);

  // Mutations must NEVER auto-retry to avoid duplicate submissions
  assert.equal(isSafeReadAction('createHandover'), false);
  assert.equal(isSafeReadAction('createReceiving'), false);
  assert.equal(isSafeReadAction('submitOilChangeRequest'), false);
  assert.equal(isSafeReadAction('submitEmergencyAlert'), false);
  assert.equal(isSafeReadAction('adminCommitFineImport'), false);
  assert.equal(isSafeReadAction('riderSubmitFinePayment'), false);
  assert.equal(isSafeReadAction('registerRider'), false);
});

test('detects chunk load errors and classifies timeout / cold start / offline failures', () => {
  assert.equal(
    isChunkLoadError(new TypeError('Failed to fetch dynamically imported module: /assets/AdminPanel-123.js')),
    true
  );
  assert.equal(isChunkLoadError(new Error('Normal network error')), false);

  const chunkInfo = classifyStartupFailure(new Error('Loading chunk 42 failed'), undefined, false);
  assert.equal(chunkInfo.kind, 'chunk_reload');
  assert.equal(chunkInfo.retryable, true);

  const abortErr = new Error('The operation was aborted');
  abortErr.name = 'AbortError';
  const timeoutInfo = classifyStartupFailure(abortErr, undefined, false);
  assert.equal(timeoutInfo.kind, 'timeout');
  assert.equal(timeoutInfo.retryable, true);

  const coldStartInfo = classifyStartupFailure(new Error('Bad Gateway'), 503, false);
  assert.equal(coldStartInfo.kind, 'cold_start');
  assert.equal(coldStartInfo.retryable, true);
  assert.equal(isTransientRetryableStatus(503), true);
  assert.equal(isTransientRetryableStatus(400), false);

  const offlineInfo = classifyStartupFailure(new Error('Failed to fetch'), undefined, true);
  assert.equal(offlineInfo.kind, 'offline');
  assert.equal(offlineInfo.retryable, true);

  const authInfo = classifyStartupFailure(new Error('UNAUTHORIZED: Invalid token'), 401, false);
  assert.equal(authInfo.kind, 'auth');
  assert.equal(authInfo.retryable, false);
});

test('probeBackendHealth reports success, HTTP errors, and timeouts cleanly', async () => {
  const okRes = await probeBackendHealth('/api/health', 2000, async () =>
    new Response(JSON.stringify({ success: true, message: 'FLEDX Server Active', data: { uptimeSec: 12, timezone: 'Asia/Dubai' } }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  );
  assert.equal(okRes.ok, true);
  assert.equal(okRes.status, 200);
  assert.equal(okRes.uptimeSec, 12);

  const htmlInterstitialRes = await probeBackendHealth('/api/health', 2000, async () =>
    new Response('<html>Please wait while your application starts...</html>', {
      status: 503,
      headers: { 'Content-Type': 'text/html' },
    })
  );
  assert.equal(htmlInterstitialRes.ok, false);
  assert.equal(htmlInterstitialRes.status, 503);

  const abortRes = await probeBackendHealth(
    '/api/health',
    30,
    async (_input, init) =>
      await new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          const e = new Error('Aborted');
          e.name = 'AbortError';
          reject(e);
        });
      })
  );
  assert.equal(abortRes.ok, false);
  assert.equal(abortRes.status, 0);
});
