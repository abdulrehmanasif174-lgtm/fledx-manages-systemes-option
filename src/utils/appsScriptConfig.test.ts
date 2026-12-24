import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_APPS_SCRIPT_ADMIN_EMAIL,
  DEFAULT_APPS_SCRIPT_ADMIN_PASSWORD,
  isRealAppsScriptUrl,
  mergePermanentAppsScriptConfig,
  shouldRunScheduledPush,
  validateAppsScriptUrl,
} from './appsScriptConfig';

test('validateAppsScriptUrl accepts standard and Workspace /exec URLs and rejects editor links', () => {
  const std = validateAppsScriptUrl('  https://script.google.com/macros/s/AKfycb1234567890/exec#top  ');
  assert.equal(std.valid, true);
  assert.equal(std.normalizedUrl, 'https://script.google.com/macros/s/AKfycb1234567890/exec');

  const workspace = validateAppsScriptUrl('https://script.google.com/a/macros/fledx.ae/s/AKfycb123456/exec');
  assert.equal(workspace.valid, true);

  const editor = validateAppsScriptUrl('https://script.google.com/home/projects/abc123/edit');
  assert.equal(editor.valid, false);
  assert.match(editor.error || '', /Editor link/i);

  const foreign = validateAppsScriptUrl('https://evil.example.com/macros/s/abc/exec');
  assert.equal(foreign.valid, false);
});

test('mergePermanentAppsScriptConfig never removes a saved Apps Script URL or credentials when incoming fields are blank', () => {
  const savedUrl = 'https://script.google.com/macros/s/AKfycbPermanentUrl999/exec';
  const merged = mergePermanentAppsScriptConfig(
    {
      appsScriptUrl: '',
      appsScriptAdminEmail: '',
      appsScriptAdminPassword: '',
    },
    {
      appsScriptUrl: savedUrl,
      appsScriptAdminEmail: 'admin@fledx.ae',
      appsScriptAdminPassword: 'CustomSecretPassword!',
    },
    null
  );

  assert.equal(merged.appsScriptUrl, savedUrl);
  assert.equal(merged.appsScriptAdminEmail, 'admin@fledx.ae');
  assert.equal(merged.appsScriptAdminPassword, 'CustomSecretPassword!');

  // Restores from backup even if primary existing config was wiped or missing
  const restored = mergePermanentAppsScriptConfig(
    { appsScriptUrl: '' },
    { appsScriptUrl: '' },
    {
      appsScriptUrl: savedUrl,
      appsScriptAdminEmail: 'ops@fledx.ae',
      appsScriptAdminPassword: '',
    }
  );
  assert.equal(restored.appsScriptUrl, savedUrl);
  assert.equal(restored.appsScriptAdminEmail, 'ops@fledx.ae');
  assert.equal(restored.appsScriptAdminPassword, DEFAULT_APPS_SCRIPT_ADMIN_PASSWORD);

  // Replaces only when a new valid URL is explicitly provided
  const updatedUrl = 'https://script.google.com/macros/s/AKfycbUpdatedUrl111/exec';
  const replaced = mergePermanentAppsScriptConfig(
    {
      appsScriptUrl: updatedUrl,
      appsScriptAdminEmail: '',
      appsScriptAdminPassword: '',
    },
    {
      appsScriptUrl: savedUrl,
      appsScriptAdminEmail: DEFAULT_APPS_SCRIPT_ADMIN_EMAIL,
      appsScriptAdminPassword: 'OldPassword123',
    }
  );
  assert.equal(replaced.appsScriptUrl, updatedUrl);
  assert.equal(replaced.appsScriptAdminEmail, DEFAULT_APPS_SCRIPT_ADMIN_EMAIL);
  assert.equal(replaced.appsScriptAdminPassword, 'OldPassword123');
  assert.equal(isRealAppsScriptUrl(replaced.appsScriptUrl), true);
});

test('shouldRunScheduledPush retries errors, pushes mutations, and runs 24/7 heartbeat', () => {
  const now = 1_000_000;
  // Never synced yet -> push immediately
  assert.equal(
    shouldRunScheduledPush({
      nowMs: now,
      lastSyncedAtMs: 0,
      lastLocalMutationAtMs: 0,
      lastSyncAttemptPushAtMs: 0,
      hasSyncError: false,
      isSyncInFlight: false,
    }),
    true
  );

  // Synced 10s ago, no error, no mutation -> skip push
  assert.equal(
    shouldRunScheduledPush({
      nowMs: now,
      lastSyncedAtMs: now - 10_000,
      lastLocalMutationAtMs: now - 20_000,
      lastSyncAttemptPushAtMs: now - 10_000,
      hasSyncError: false,
      isSyncInFlight: false,
    }),
    false
  );

  // Local mutation happened after last sync -> push
  assert.equal(
    shouldRunScheduledPush({
      nowMs: now,
      lastSyncedAtMs: now - 20_000,
      lastLocalMutationAtMs: now - 5_000,
      lastSyncAttemptPushAtMs: now - 20_000,
      hasSyncError: false,
      isSyncInFlight: false,
    }),
    true
  );

  // Previous sync error -> retry after cooldown
  assert.equal(
    shouldRunScheduledPush({
      nowMs: now,
      lastSyncedAtMs: now - 20_000,
      lastLocalMutationAtMs: now - 30_000,
      lastSyncAttemptPushAtMs: now - 20_000,
      hasSyncError: true,
      isSyncInFlight: false,
    }),
    true
  );

  // Heartbeat elapsed (>= 60s) -> push even with no mutation
  assert.equal(
    shouldRunScheduledPush({
      nowMs: now,
      lastSyncedAtMs: now - 61_000,
      lastLocalMutationAtMs: now - 90_000,
      lastSyncAttemptPushAtMs: now - 61_000,
      hasSyncError: false,
      isSyncInFlight: false,
    }),
    true
  );

  // Cooldown or in-flight blocks duplicate simultaneous push
  assert.equal(
    shouldRunScheduledPush({
      nowMs: now,
      lastSyncedAtMs: now - 90_000,
      lastLocalMutationAtMs: now - 5_000,
      lastSyncAttemptPushAtMs: now - 5_000,
      hasSyncError: true,
      isSyncInFlight: false,
    }),
    false
  );
  assert.equal(
    shouldRunScheduledPush({
      nowMs: now,
      lastSyncedAtMs: 0,
      lastLocalMutationAtMs: 0,
      lastSyncAttemptPushAtMs: 0,
      hasSyncError: false,
      isSyncInFlight: true,
    }),
    false
  );
});
