import { useCallback, useEffect, useRef, useState } from 'react';
import { isStaticOrExternalGasBackend } from '../utils/appRouting.ts';

export type RealtimeConnectionStatus = 'LIVE' | 'SYNCING' | 'RECONNECTING' | 'OFFLINE';

export interface RealtimeChangePayload {
  bootId?: string;
  version: number;
  updatedAt: string;
  module: string;
  action: string;
  recordId?: string;
  actor?: string;
  sourceApp?: string;
  source?: 'local-client' | 'server';
}

const BROADCAST_CHANNEL_NAME = 'fledx_realtime_sync_v1';

export function shouldApplyRealtimeServerEvent(
  event: { bootId?: string; version?: number; source?: string },
  state: { bootId: string; version: number }
): { apply: boolean; nextBootId: string; nextVersion: number } {
  // Local same-browser mutation broadcasts must ALWAYS trigger a refresh
  // and must NEVER overwrite the server version cursor.
  if (event.source === 'local-client') {
    return { apply: true, nextBootId: state.bootId, nextVersion: state.version };
  }
  const evtBoot = String(event.bootId || '');
  const evtVersion = Number(event.version || 0);
  if (evtBoot && state.bootId && evtBoot !== state.bootId) {
    return { apply: true, nextBootId: evtBoot, nextVersion: evtVersion };
  }
  const nextBootId = evtBoot || state.bootId;
  if (evtVersion > 0 && evtVersion <= state.version) {
    return { apply: false, nextBootId, nextVersion: state.version };
  }
  return {
    apply: true,
    nextBootId,
    nextVersion: evtVersion > state.version ? evtVersion : state.version,
  };
}

export function broadcastLocalSyncEvent(event: Partial<RealtimeChangePayload>): void {
  try {
    if (typeof BroadcastChannel === 'undefined') return;
    const ch = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
    ch.postMessage({
      version: 0,
      updatedAt: event.updatedAt || new Date().toISOString(),
      module: event.module || 'general',
      action: event.action || 'CLIENT_MUTATION',
      recordId: event.recordId || '',
      actor: event.actor || '',
      sourceApp: event.sourceApp || 'pwa',
      source: 'local-client',
    } satisfies RealtimeChangePayload);
    ch.close();
  } catch {
    // BroadcastChannel unavailable or blocked in restricted browser contexts
  }
}

export interface UseRealtimeSyncResult {
  status: RealtimeConnectionStatus;
  version: number;
  lastSyncAt: string | null;
  lastEvent: RealtimeChangePayload | null;
  notifySyncNow: () => void;
}

export function useRealtimeSync(
  onDataChanged: (event?: RealtimeChangePayload) => Promise<unknown> | void,
  enabled = true
): UseRealtimeSyncResult {
  const [status, setStatus] = useState<RealtimeConnectionStatus>(() => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) return 'OFFLINE';
    if (typeof window !== 'undefined' && isStaticOrExternalGasBackend(window.location.hostname)) return 'LIVE';
    return 'RECONNECTING';
  });
  const [version, setVersion] = useState<number>(0);
  const [lastSyncAt, setLastSyncAt] = useState<string | null>(null);
  const [lastEvent, setLastEvent] = useState<RealtimeChangePayload | null>(null);

  const callbackRef = useRef(onDataChanged);
  callbackRef.current = onDataChanged;
  const bootIdRef = useRef<string>('');
  const latestVersionRef = useRef<number>(0);
  const inFlightRef = useRef<boolean>(false);
  const pendingRef = useRef<RealtimeChangePayload | null>(null);
  const debounceTimerRef = useRef<number | null>(null);

  const triggerCallback = useCallback((evt?: RealtimeChangePayload) => {
    if (!enabled) return;
    if (inFlightRef.current) {
      pendingRef.current = evt || {
        version: 0,
        updatedAt: new Date().toISOString(),
        module: 'general',
        action: 'REFRESH',
        source: 'local-client',
      };
      return;
    }
    inFlightRef.current = true;
    setStatus('SYNCING');
    Promise.resolve(callbackRef.current(evt))
      .catch(() => {})
      .finally(() => {
        inFlightRef.current = false;
        setLastSyncAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
        setStatus(typeof navigator !== 'undefined' && navigator.onLine ? 'LIVE' : 'OFFLINE');
        if (pendingRef.current) {
          const next = pendingRef.current;
          pendingRef.current = null;
          window.setTimeout(() => triggerCallback(next), 120);
        }
      });
  }, [enabled]);

  const scheduleChange = useCallback((evt: RealtimeChangePayload) => {
    const decision = shouldApplyRealtimeServerEvent(evt, {
      bootId: bootIdRef.current,
      version: latestVersionRef.current,
    });
    if (!decision.apply) return;
    bootIdRef.current = decision.nextBootId;
    if (decision.nextVersion !== latestVersionRef.current) {
      latestVersionRef.current = decision.nextVersion;
      setVersion(decision.nextVersion);
    }
    setLastEvent(evt);
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = window.setTimeout(() => {
      debounceTimerRef.current = null;
      triggerCallback(evt);
    }, 100);
  }, [triggerCallback]);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    const staticHost = isStaticOrExternalGasBackend(window.location.hostname);
    let es: EventSource | null = null;
    let bc: BroadcastChannel | null = null;
    let versionTimer: number | null = null;
    let cancelled = false;

    if (staticHost) {
      setStatus(navigator.onLine ? 'LIVE' : 'OFFLINE');
    }

    const connectSse = () => {
      if (staticHost || cancelled || typeof EventSource === 'undefined') return;
      try {
        es = new EventSource('/api/events/stream');
        es.onopen = () => {
          if (!cancelled) setStatus('LIVE');
        };
        es.addEventListener('fledx-init', (e: MessageEvent) => {
          if (cancelled) return;
          try {
            const data = JSON.parse(e.data) as RealtimeChangePayload;
            if (latestVersionRef.current === 0 && !bootIdRef.current) {
              bootIdRef.current = String(data.bootId || '');
              latestVersionRef.current = Number(data.version || 0);
              setVersion(latestVersionRef.current);
            } else {
              scheduleChange({ ...data, source: 'server' });
            }
            setStatus('LIVE');
          } catch {
            // ignore parse failure
          }
        });
        es.addEventListener('fledx-change', (e: MessageEvent) => {
          if (cancelled) return;
          try {
            const data = JSON.parse(e.data) as RealtimeChangePayload;
            scheduleChange({ ...data, source: 'server' });
          } catch {
            // ignore parse failure
          }
        });
        es.onerror = () => {
          if (!cancelled) {
            setStatus(navigator.onLine ? 'RECONNECTING' : 'OFFLINE');
          }
        };
      } catch {
        setStatus('RECONNECTING');
      }
    };

    connectSse();

    // Instant same-browser cross-tab updates (Form App <-> Admin Panel <-> Rider App)
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        bc = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
        bc.onmessage = (e: MessageEvent) => {
          if (cancelled || !e.data) return;
          const incoming = e.data as RealtimeChangePayload;
          scheduleChange({ ...incoming, source: 'local-client' });
        };
      } catch {
        bc = null;
      }
    }

    // Lightweight version-check fallback (every 3s while tab is active; only triggers refresh when version or bootId changes)
    const checkVersion = async () => {
      if (staticHost || cancelled || document.hidden || !navigator.onLine) return;
      try {
        const res = await fetch('/api/sync/version', { cache: 'no-store' });
        if (!res.ok) return;
        const ct = String(res.headers.get('content-type') || '').toLowerCase();
        if (!ct.includes('json')) return;
        const json = (await res.json()) as { success?: boolean; data?: RealtimeChangePayload };
        const remote = json?.data;
        if (remote) {
          scheduleChange({ ...remote, source: 'server' });
        }
      } catch {
        // transient network error handled gracefully
      }
    };

    if (!staticHost) {
      versionTimer = window.setInterval(checkVersion, 3000);
    }

    const onOnline = () => {
      setStatus(staticHost ? 'LIVE' : 'RECONNECTING');
      if (!staticHost) checkVersion();
    };
    const onOffline = () => setStatus('OFFLINE');
    const onVisible = () => {
      if (!document.hidden) checkVersion();
    };

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      cancelled = true;
      if (debounceTimerRef.current !== null) window.clearTimeout(debounceTimerRef.current);
      if (versionTimer !== null) window.clearInterval(versionTimer);
      if (es) es.close();
      if (bc) bc.close();
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [enabled, scheduleChange]);

  return {
    status,
    version,
    lastSyncAt,
    lastEvent,
    notifySyncNow: () => triggerCallback(),
  };
}
