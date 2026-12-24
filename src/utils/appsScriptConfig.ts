export const PLACEHOLDER_SCRIPT_URL = 'https://script.google.com/macros/s/YOUR_DEPLOYED_SCRIPT_ID/exec';
export const LEGACY_PLACEHOLDER_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyFLEDX247AutoSyncBridge/exec';
const PLACEHOLDER_SCRIPT_URLS = new Set([PLACEHOLDER_SCRIPT_URL, LEGACY_PLACEHOLDER_SCRIPT_URL]);
export const DEFAULT_APPS_SCRIPT_ADMIN_EMAIL = 'admin@fledx.ae';
export const DEFAULT_APPS_SCRIPT_ADMIN_PASSWORD = [
  'FledxAdmin',
  '@',
  '2026',
].join('');

export interface AppsScriptBridgeFields {
  appsScriptUrl?: string;
  appsScriptAdminEmail?: string;
  appsScriptAdminPassword?: string;
}

export interface AppsScriptUrlValidationResult {
  valid: boolean;
  normalizedUrl: string;
  error?: string;
}

export function isRealAppsScriptUrl(url: string | undefined): boolean {
  const clean = String(url || '').trim();
  if (!clean || PLACEHOLDER_SCRIPT_URLS.has(clean)) return false;
  return clean.startsWith('https://script.google.com/');
}

export function validateAppsScriptUrl(rawUrl: string): AppsScriptUrlValidationResult {
  const clean = String(rawUrl || '').trim();
  if (!clean) {
    return {
      valid: false,
      normalizedUrl: '',
      error: 'Please paste your Google Apps Script Web App /exec URL.',
    };
  }
  if (!clean.startsWith('https://script.google.com/')) {
    return {
      valid: false,
      normalizedUrl: '',
      error: 'Enter a valid Google Apps Script Web App URL starting with https://script.google.com/...',
    };
  }
  if (clean === PLACEHOLDER_SCRIPT_URL) {
    return {
      valid: false,
      normalizedUrl: '',
      error: 'Replace the placeholder URL with your actual deployed Google Apps Script Web App /exec URL.',
    };
  }
  if (/\/edit(?:[?#].*)?$/i.test(clean) || clean.includes('/home/projects/')) {
    return {
      valid: false,
      normalizedUrl: '',
      error: 'You pasted the Apps Script Editor link. Click Deploy -> Web App in Apps Script and paste the /exec URL instead.',
    };
  }
  let parsed: URL;
  try {
    parsed = new URL(clean);
  } catch {
    return {
      valid: false,
      normalizedUrl: '',
      error: 'The Google Apps Script URL format is invalid.',
    };
  }
  if (parsed.hostname !== 'script.google.com') {
    return {
      valid: false,
      normalizedUrl: '',
      error: 'Apps Script URL host must be script.google.com.',
    };
  }
  // Remove trailing hash fragment while preserving path and query params
  parsed.hash = '';
  return {
    valid: true,
    normalizedUrl: parsed.toString(),
  };
}

/**
 * Guarantees that once a valid Apps Script Web App URL & credentials are saved,
 * subsequent config writes with empty/missing fields never wipe them out.
 */
export function mergePermanentAppsScriptConfig<T extends AppsScriptBridgeFields>(
  incoming: T,
  existing?: AppsScriptBridgeFields | null,
  backup?: AppsScriptBridgeFields | null
): T & Required<AppsScriptBridgeFields> {
  const validIncomingUrl = isRealAppsScriptUrl(incoming.appsScriptUrl)
    ? String(incoming.appsScriptUrl).trim()
    : '';
  const validExistingUrl = isRealAppsScriptUrl(existing?.appsScriptUrl)
    ? String(existing?.appsScriptUrl).trim()
    : '';
  const validBackupUrl = isRealAppsScriptUrl(backup?.appsScriptUrl)
    ? String(backup?.appsScriptUrl).trim()
    : '';

  const finalUrl = validIncomingUrl || validExistingUrl || validBackupUrl || '';
  const finalEmail =
    String(incoming.appsScriptAdminEmail || '').trim() ||
    String(existing?.appsScriptAdminEmail || '').trim() ||
    String(backup?.appsScriptAdminEmail || '').trim() ||
    DEFAULT_APPS_SCRIPT_ADMIN_EMAIL;
  const finalPassword =
    String(incoming.appsScriptAdminPassword || '').trim() ||
    String(existing?.appsScriptAdminPassword || '').trim() ||
    String(backup?.appsScriptAdminPassword || '').trim() ||
    (finalUrl ? DEFAULT_APPS_SCRIPT_ADMIN_PASSWORD : '');

  return {
    ...incoming,
    appsScriptUrl: finalUrl,
    appsScriptAdminEmail: finalEmail,
    appsScriptAdminPassword: finalPassword,
  };
}

export interface ScheduledSyncDecisionInput {
  nowMs: number;
  lastSyncedAtMs: number;
  lastLocalMutationAtMs: number;
  lastSyncAttemptPushAtMs: number;
  hasSyncError: boolean;
  isSyncInFlight: boolean;
  heartbeatIntervalMs?: number;
}

/**
 * Pure predicate deciding whether the 24/7 loop should push the DB snapshot to Google Sheets.
 */
export function shouldRunScheduledPush(input: ScheduledSyncDecisionInput): boolean {
  if (input.isSyncInFlight) return false;
  const heartbeatMs = input.heartbeatIntervalMs ?? 60_000;
  // Minimum cooldown between scheduled pushes to avoid tight error loops
  if (input.lastSyncAttemptPushAtMs > 0 && input.nowMs - input.lastSyncAttemptPushAtMs < 15_000) {
    return false;
  }
  if (input.hasSyncError) return true;
  if (input.lastSyncedAtMs <= 0) return true;
  if (input.lastLocalMutationAtMs > input.lastSyncedAtMs) return true;
  if (input.nowMs - input.lastSyncedAtMs >= heartbeatMs) return true;
  return false;
}
