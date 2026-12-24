import type { Response } from 'express';

export interface RealtimeChangeEvent {
  bootId: string;
  version: number;
  updatedAt: string;
  module: string;
  action: string;
  recordId?: string;
  actor?: string;
  sourceApp?: string;
}

interface SseClient {
  id: string;
  res: Response;
  connectedAt: number;
}

const serverBootId = `boot_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
let currentVersion = 1;
let lastEvent: RealtimeChangeEvent = {
  bootId: serverBootId,
  version: currentVersion,
  updatedAt: new Date().toISOString(),
  module: 'system',
  action: 'BOOT',
  sourceApp: 'server',
};

const clients = new Map<string, SseClient>();
let clientSeq = 0;

export function getRealtimeVersionState(): RealtimeChangeEvent & { activeSubscribers: number; serverTime: string } {
  return {
    ...lastEvent,
    bootId: serverBootId,
    version: currentVersion,
    activeSubscribers: clients.size,
    serverTime: new Date().toISOString(),
  };
}

export function publishRealtimeChange(input: Omit<RealtimeChangeEvent, 'bootId' | 'version' | 'updatedAt'> & { updatedAt?: string }): RealtimeChangeEvent {
  currentVersion += 1;
  lastEvent = {
    bootId: serverBootId,
    version: currentVersion,
    updatedAt: input.updatedAt || new Date().toISOString(),
    module: input.module || 'general',
    action: input.action || 'MUTATION',
    recordId: input.recordId || '',
    actor: input.actor || '',
    sourceApp: input.sourceApp || 'backend',
  };

  const payload = `event: fledx-change\ndata: ${JSON.stringify(lastEvent)}\n\n`;
  for (const [id, client] of clients.entries()) {
    try {
      client.res.write(payload);
    } catch {
      clients.delete(id);
    }
  }
  return lastEvent;
}

export function registerSseClient(res: Response): string {
  const id = `sse_${++clientSeq}_${Date.now()}`;
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  if (typeof res.flushHeaders === 'function') {
    res.flushHeaders();
  }

  clients.set(id, { id, res, connectedAt: Date.now() });
  try {
    res.write(`event: fledx-init\ndata: ${JSON.stringify(getRealtimeVersionState())}\n\n`);
  } catch {
    clients.delete(id);
  }
  return id;
}

export function unregisterSseClient(id: string): void {
  clients.delete(id);
}

// Keep-alive ping every 20s so Cloud Run / reverse proxies keep SSE streams warm
const heartbeatTimer = setInterval(() => {
  if (clients.size === 0) return;
  const ping = `: ping ${Date.now()}\n\n`;
  for (const [id, client] of clients.entries()) {
    try {
      client.res.write(ping);
    } catch {
      clients.delete(id);
    }
  }
}, 20_000);
if (typeof heartbeatTimer.unref === 'function') {
  heartbeatTimer.unref();
}
