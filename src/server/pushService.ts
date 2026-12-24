/**
 * FLEDX V2 — Firebase Cloud Messaging (FCM) Device Token Registry & Server Delivery
 *
 * Uses Firebase HTTP v1 API when FCM_SERVICE_ACCOUNT_JSON is provided via server env vars.
 * Never hardcodes secrets, private keys, or VAPID keys. Gracefully records delivery status
 * when server credentials are not configured.
 */

import crypto from 'node:crypto';

export interface PushNotificationPayload {
  title: string;
  body: string;
  type: string;
  targetUrl?: string;
  data?: Record<string, string>;
}

export interface ServiceAccountConfig {
  project_id: string;
  client_email: string;
  private_key: string;
}

let cachedAccessToken: { token: string; expiresAt: number } | null = null;

function readServiceAccountFromEnv(): ServiceAccountConfig | null {
  const raw = process.env.FCM_SERVICE_ACCOUNT_JSON;
  if (!raw || !raw.trim()) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<ServiceAccountConfig>;
    if (!parsed.project_id || !parsed.client_email || !parsed.private_key) return null;
    return {
      project_id: String(parsed.project_id),
      client_email: String(parsed.client_email),
      private_key: String(parsed.private_key).replace(/\\n/g, '\n'),
    };
  } catch {
    return null;
  }
}

export function isFcmServerConfigured(): boolean {
  return readServiceAccountFromEnv() !== null;
}

export function getPublicPushConfig() {
  return {
    serverConfigured: isFcmServerConfigured(),
    vapidKeyConfigured: Boolean(process.env.VITE_FIREBASE_VAPID_KEY || process.env.FCM_VAPID_KEY),
    publicVapidKey: String(process.env.VITE_FIREBASE_VAPID_KEY || process.env.FCM_VAPID_KEY || '').trim(),
  };
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

async function getGoogleOAuthTokenForFcm(sa: ServiceAccountConfig): Promise<string | null> {
  if (cachedAccessToken && Date.now() < cachedAccessToken.expiresAt - 60_000) {
    return cachedAccessToken.token;
  }
  const nowSec = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = base64UrlEncode(
    JSON.stringify({
      iss: sa.client_email,
      scope: 'https://www.googleapis.com/auth/firebase.messaging',
      aud: 'https://oauth2.googleapis.com/token',
      iat: nowSec,
      exp: nowSec + 3600,
    })
  );
  const signingInput = `${header}.${claim}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(signingInput);
  const signature = base64UrlEncode(signer.sign(sa.private_key));
  const assertion = `${signingInput}.${signature}`;

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
  });
  if (!res.ok) return null;
  const json = (await res.json()) as { access_token?: string; expires_in?: number };
  if (!json.access_token) return null;
  cachedAccessToken = {
    token: json.access_token,
    expiresAt: Date.now() + (Number(json.expires_in || 3600) * 1000),
  };
  return json.access_token;
}

export function upsertDeviceToken(
  db: Record<string, any>,
  input: {
    tokenId: string;
    userType: 'ADMIN' | 'RIDER' | 'MECHANIC' | 'FORMS';
    userId: string;
    deviceToken: string;
    platform: string;
    appScope: string;
    deviceLabel?: string;
    timestamp: string;
  }
) {
  if (!Array.isArray(db.Device_Tokens)) db.Device_Tokens = [];
  const cleanToken = String(input.deviceToken || '').trim();
  const cleanUserId = String(input.userId || '').trim().toUpperCase();
  const existing = db.Device_Tokens.find(
    (t: Record<string, any>) => String(t.Device_Token || '').trim() === cleanToken
  );
  if (existing) {
    existing.User_Type = input.userType;
    existing.User_ID = cleanUserId;
    existing.Platform = input.platform || existing.Platform || 'WEB';
    existing.App_Scope = input.appScope || existing.App_Scope || '/rider/';
    existing.Device_Label = input.deviceLabel || existing.Device_Label || '';
    existing.Is_Active = 'TRUE';
    existing.Last_Seen_At = input.timestamp;
    existing.updated_at = input.timestamp;
    existing.updated_by = cleanUserId;
    return existing;
  }
  const rec = {
    Token_ID: input.tokenId,
    User_Type: input.userType,
    User_ID: cleanUserId,
    Device_Token: cleanToken,
    Platform: input.platform || 'WEB',
    App_Scope: input.appScope || '/rider/',
    Device_Label: input.deviceLabel || '',
    Is_Active: 'TRUE',
    Last_Seen_At: input.timestamp,
    created_at: input.timestamp,
    updated_at: input.timestamp,
    updated_by: cleanUserId,
  };
  db.Device_Tokens.unshift(rec);
  return rec;
}

export async function dispatchFcmPushToTargets(
  db: Record<string, any>,
  targetUserId: string,
  payload: PushNotificationPayload
): Promise<{ attempted: number; sent: number; failed: number; skippedReason?: string }> {
  const sa = readServiceAccountFromEnv();
  if (!sa) {
    return {
      attempted: 0,
      sent: 0,
      failed: 0,
      skippedReason: 'FCM_SERVICE_ACCOUNT_JSON is not configured on the server.',
    };
  }
  const targetNorm = String(targetUserId || '').trim().toUpperCase();
  const tokens = ((db.Device_Tokens || []) as Array<Record<string, any>>).filter((t) => {
    if (String(t.Is_Active || '').toUpperCase() !== 'TRUE') return false;
    if (!t.Device_Token) return false;
    if (targetNorm === 'ALL') return true;
    if (targetNorm === 'ADMIN') return String(t.User_Type || '').toUpperCase() === 'ADMIN';
    return String(t.User_ID || '').trim().toUpperCase() === targetNorm;
  });
  if (tokens.length === 0) {
    return { attempted: 0, sent: 0, failed: 0, skippedReason: 'No active registered device tokens.' };
  }

  const accessToken = await getGoogleOAuthTokenForFcm(sa);
  if (!accessToken) {
    return { attempted: tokens.length, sent: 0, failed: tokens.length, skippedReason: 'Failed to mint FCM OAuth token.' };
  }

  let sent = 0;
  let failed = 0;
  const endpoint = `https://fcm.googleapis.com/v1/projects/${encodeURIComponent(sa.project_id)}/messages:send`;

  await Promise.allSettled(
    tokens.map(async (tok) => {
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: {
              token: String(tok.Device_Token),
              notification: {
                title: payload.title,
                body: payload.body,
              },
              webpush: {
                fcm_options: {
                  link: payload.targetUrl || String(tok.App_Scope || '/rider/'),
                },
              },
              data: {
                type: payload.type,
                url: payload.targetUrl || String(tok.App_Scope || '/rider/'),
                ...(payload.data || {}),
              },
            },
          }),
        });
        if (res.ok) {
          sent++;
        } else {
          failed++;
          if (res.status === 404 || res.status === 410) {
            tok.Is_Active = 'FALSE';
          }
        }
      } catch {
        failed++;
      }
    })
  );

  return { attempted: tokens.length, sent, failed };
}
