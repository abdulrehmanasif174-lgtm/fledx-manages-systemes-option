/**
 * FLEDX V2 — Client-side Push Notification Helper (FCM Web Push)
 *
 * Uses firebase-applet-config.json (public Firebase web config) plus server-provided
 * public VAPID key (via getPushConfig or VITE_FIREBASE_VAPID_KEY).
 * Never hardcodes private keys or fakes enabled status.
 */

import { initializeApp, getApps } from 'firebase/app';
import { getMessaging, getToken, isSupported } from 'firebase/messaging';
import firebaseWebConfig from '../../firebase-applet-config.json';
import { callFledxApi } from '../services/fledxClient.ts';
import { withBasePath } from './appRouting.ts';

export type PushEnableState =
  | 'idle'
  | 'enabled'
  | 'unsupported'
  | 'denied'
  | 'setup_pending'
  | 'error';

export interface PushEnableResult {
  state: PushEnableState;
  message: string;
  token?: string;
}

const TOKEN_STORAGE_PREFIX = 'fledx_push_token_';

export async function enableFledxPushAlerts(
  appScope: '/rider/' | '/admin/' | '/mechanic/' | '/forms/',
  authRole: 'rider' | 'admin' | 'mechanic'
): Promise<PushEnableResult> {
  if (typeof window === 'undefined' || !('Notification' in window) || !('serviceWorker' in navigator)) {
    return {
      state: 'unsupported',
      message: 'This browser does not support Web Push notifications.',
    };
  }

  try {
    const supported = await isSupported().catch(() => false);
    if (!supported) {
      return {
        state: 'unsupported',
        message: 'Firebase Cloud Messaging is not supported on this browser context.',
      };
    }

    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      return {
        state: 'denied',
        message: 'Notifications are blocked. Enable them in your browser site settings.',
      };
    }

    // Fetch public VAPID key from server (falls back to build-time VITE_FIREBASE_VAPID_KEY)
    const cfgRes = await callFledxApi<{
      serverConfigured: boolean;
      vapidKeyConfigured: boolean;
      publicVapidKey: string;
    }>('getPushConfig', {}, authRole).catch(() => null);

    const vapidKey =
      cfgRes?.data?.publicVapidKey ||
      String((import.meta as any).env?.VITE_FIREBASE_VAPID_KEY || '').trim();

    if (!vapidKey) {
      return {
        state: 'setup_pending',
        message: 'Notification permission granted, waiting for FCM VAPID key configuration on server.',
      };
    }

    const resolvedScope = withBasePath(appScope, import.meta.env.BASE_URL);
    const swReg =
      (await navigator.serviceWorker.getRegistration(resolvedScope)) ||
      (await navigator.serviceWorker.register(`${resolvedScope}sw.js`, { scope: resolvedScope }));

    const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseWebConfig);
    const messaging = getMessaging(app);
    const token = await getToken(messaging, {
      vapidKey,
      serviceWorkerRegistration: swReg,
    });

    if (!token) {
      return {
        state: 'error',
        message: 'Could not retrieve a push registration token from FCM.',
      };
    }

    const regRes = await callFledxApi<{ serverConfigured: boolean }>(
      'registerDeviceToken',
      {
        DeviceToken: token,
        Platform: 'WEB',
        AppScope: appScope,
        DeviceLabel: `${navigator.platform || 'Web'} · ${appScope}`,
      },
      authRole
    );

    if (!regRes.success) {
      return { state: 'error', message: regRes.message || 'Failed to save device push token.' };
    }

    try {
      window.localStorage.setItem(`${TOKEN_STORAGE_PREFIX}${appScope}`, token);
    } catch {
      // ignore storage failure
    }

    return {
      state: 'enabled',
      token,
      message: regRes.data?.serverConfigured
        ? 'Background push alerts enabled on this device.'
        : 'Device token saved. Add FCM_SERVICE_ACCOUNT_JSON on the server to start background delivery.',
    };
  } catch (err) {
    return {
      state: 'error',
      message: err instanceof Error ? err.message : 'Unable to enable push notifications.',
    };
  }
}

export function getSavedPushToken(appScope: string): string {
  try {
    if (typeof window === 'undefined') return '';
    return window.localStorage.getItem(`${TOKEN_STORAGE_PREFIX}${appScope}`) || '';
  } catch {
    return '';
  }
}
