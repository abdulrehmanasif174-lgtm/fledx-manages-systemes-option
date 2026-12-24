export type StartupFailureKind =
  | 'cold_start'
  | 'timeout'
  | 'offline'
  | 'server_error'
  | 'chunk_reload'
  | 'auth'
  | 'unknown';

export interface StartupFailureInfo {
  kind: StartupFailureKind;
  title: string;
  guidance: string;
  retryable: boolean;
}

export interface HealthProbeResult {
  ok: boolean;
  status: number;
  latencyMs: number;
  message: string;
  timezone?: string;
  uptimeSec?: number;
}

const SAFE_READ_ACTIONS = new Set<string>([
  'validateSession',
  'validateAdminSession',
  'getDropdownData',
  'getRiderDashboard',
  'getRiderDocuments',
  'getRiderNotifications',
  'getRiderChatMessages',
  'getRiderOilStatus',
  'getRiderOilHistory',
  'getRiderRequests',
  'getRiderPenalties',
  'getTeamContacts',
  'getPartsCatalogue',
  'getRiderPartsAndRepairRequests',
  'riderGetMyFines',
  'getFineInvoiceDetail',
  'getAdminDashboard',
  'getAllRiders',
  'getAllBikes',
  'getLiveAssignments',
  'getAllDocuments',
  'getBikeInspections',
  'getMaintenanceHistory',
  'getPenaltyRecords',
  'getOilChangeRequests',
  'getOilBaselines',
  'getAllRequests',
  'getAllConversations',
  'getEmergencyAlerts',
  'getActivityLogs',
  'getAdminUsers',
  'getSettings',
  'adminGetTeamContacts',
  'adminGetAllMechanics',
  'adminGetMechanicJobs',
  'adminGetMechanicAttendance',
  'adminGetMechanicOvertime',
  'adminGetSentAlerts',
  'getAppDownloads',
  'adminGetPartsAndRepairRequests',
  'getOilChangeInvoices',
  'getDriveFilesRegistry',
  'getRecycleBin',
  'getAdminSessionAudit',
  'adminGetSyncOverview',
  'adminGetFineDashboard',
  'adminGetFineRecords',
  'adminGetUnmatchedFines',
  'adminGetFinePayments',
  'adminGetFineBlackPoints',
  'adminGetFineImportHistory',
  'adminGetFineAuditLog',
  'adminGetFineSettings',
  'getMechanicDashboard',
  'getMechanicJobs',
  'getMechanicOilRequests',
  'getMechanicAttendance',
  'getMechanicOvertime',
  'getMechanicNotifications',
  'searchRiders',
  'getAvailableBikes',
  'searchBikes',
]);

export function isSafeReadAction(action: string): boolean {
  return SAFE_READ_ACTIONS.has(String(action || '').trim());
}

export function isTransientRetryableStatus(status: number): boolean {
  return status === 408 || status === 429 || status === 502 || status === 503 || status === 504;
}

export function isChunkLoadError(messageOrError: unknown): boolean {
  const msg =
    messageOrError instanceof Error
      ? `${messageOrError.name} ${messageOrError.message}`
      : String(messageOrError || '');
  return /failed to fetch dynamically imported module|loading chunk|importing a module script failed|chunkloaderror|error loading dynamically imported module/i.test(
    msg
  );
}

export function classifyStartupFailure(
  err: unknown,
  httpStatus?: number,
  isOffline = typeof navigator !== 'undefined' ? navigator.onLine === false : false
): StartupFailureInfo {
  const rawMessage = err instanceof Error ? err.message : String(err || '');

  if (isOffline) {
    return {
      kind: 'offline',
      title: 'No Internet Connection',
      guidance: 'Check your mobile data or Wi-Fi connection and tap Retry.',
      retryable: true,
    };
  }

  if (isChunkLoadError(err)) {
    return {
      kind: 'chunk_reload',
      title: 'New App Version Available',
      guidance: 'A newer deployment was published. Reload the page to fetch the latest app files.',
      retryable: true,
    };
  }

  if (
    (err instanceof Error && err.name === 'AbortError') ||
    /timed out|timeout|aborted/i.test(rawMessage)
  ) {
    return {
      kind: 'timeout',
      title: 'Server Startup Is Taking Longer Than Usual',
      guidance: 'The cloud service may be waking up from inactivity. Wait a moment and tap Retry Connection.',
      retryable: true,
    };
  }

  if (httpStatus && isTransientRetryableStatus(httpStatus)) {
    return {
      kind: 'cold_start',
      title: 'Application Service Starting Up',
      guidance: `Backend returned temporary status HTTP ${httpStatus} while initializing. Safe to retry now.`,
      retryable: true,
    };
  }

  if (httpStatus === 401 || httpStatus === 403 || /unauthorized/i.test(rawMessage)) {
    return {
      kind: 'auth',
      title: 'Session Verification Required',
      guidance: 'Your previous session expired or could not be verified. Sign in again to continue.',
      retryable: false,
    };
  }

  if (httpStatus && httpStatus >= 500) {
    return {
      kind: 'server_error',
      title: 'Backend Service Error',
      guidance: `The server encountered an error (HTTP ${httpStatus}). Retry in a few seconds.`,
      retryable: true,
    };
  }

  if (/failed to fetch|networkerror|load failed|network request failed/i.test(rawMessage)) {
    return {
      kind: 'cold_start',
      title: 'Connecting to FLEDX Server',
      guidance: 'Unable to reach the cloud backend yet. Verify your connection or retry.',
      retryable: true,
    };
  }

  return {
    kind: 'unknown',
    title: 'Startup Check Interrupted',
    guidance: rawMessage || 'Unexpected startup interruption. Retry or reload the page.',
    retryable: true,
  };
}

export async function probeBackendHealth(
  healthUrl: string,
  timeoutMs = 8000,
  fetchImpl: typeof fetch = fetch
): Promise<HealthProbeResult> {
  const startedAt = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetchImpl(healthUrl, {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal,
    });
    const latencyMs = Date.now() - startedAt;
    const text = await res.text();
    let parsed: Record<string, any> | null = null;
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = null;
    }

    if (!res.ok || !parsed?.success) {
      return {
        ok: false,
        status: res.status,
        latencyMs,
        message: parsed?.message || `Health check returned HTTP ${res.status}`,
      };
    }

    return {
      ok: true,
      status: res.status,
      latencyMs,
      message: String(parsed.message || 'FLEDX Server Active'),
      timezone: parsed.data?.timezone ? String(parsed.data.timezone) : undefined,
      uptimeSec: typeof parsed.data?.uptimeSec === 'number' ? parsed.data.uptimeSec : undefined,
    };
  } catch (err) {
    const latencyMs = Date.now() - startedAt;
    const info = classifyStartupFailure(err);
    return {
      ok: false,
      status: 0,
      latencyMs,
      message: info.guidance,
    };
  } finally {
    clearTimeout(timer);
  }
}
