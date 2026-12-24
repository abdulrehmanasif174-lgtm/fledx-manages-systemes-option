export type FledxManifestKey = 'rider' | 'mechanic' | 'forms' | 'admin';

export interface AppManifestMeta {
  id: FledxManifestKey;
  name: string;
  shortName: string;
  description: string;
  orientation: 'portrait' | 'any';
  themeColor: string;
  bgColor: string;
}

export const APP_MANIFEST_META: Record<FledxManifestKey, AppManifestMeta> = {
  rider: {
    id: 'rider',
    name: 'FLEDX Rider App',
    shortName: 'FLEDX Rider',
    description: 'FLEDX Delivery Service — Bilingual Rider Portal, Live Alerts, Oil Change & Mulkiya.',
    orientation: 'portrait',
    themeColor: '#142B3C',
    bgColor: '#FFFFFF',
  },
  mechanic: {
    id: 'mechanic',
    name: 'FLEDX Mechanic App',
    shortName: 'FLEDX Mech',
    description: 'FLEDX Unified Mechanic App — Repair Jobs, Oil Change Service, Attendance & Invoices.',
    orientation: 'portrait',
    themeColor: '#1C1917',
    bgColor: '#FFFFFF',
  },
  forms: {
    id: 'forms',
    name: 'FLEDX Fleet Forms',
    shortName: 'FLEDX Forms',
    description: 'FLEDX Fleet Operations Forms — Handover, Receiving, Add Bike & Inspections.',
    orientation: 'any',
    themeColor: '#1E1B4B',
    bgColor: '#FFFFFF',
  },
  admin: {
    id: 'admin',
    name: 'FLEDX Admin Panel',
    shortName: 'FLEDX Admin',
    description: 'FLEDX Unified Fleet Admin & Desktop Control Panel.',
    orientation: 'any',
    themeColor: '#102139',
    bgColor: '#FFFFFF',
  },
};

export function resolveAppKey(raw?: unknown): FledxManifestKey {
  const val = String(raw || '').trim().toLowerCase();
  if (val === 'mechanic' || val === 'oil-mechanic') return 'mechanic';
  if (val === 'forms' || val === 'admin') return val;
  if (val === 'code') return 'admin';
  return 'rider';
}

export function resolveAppKeyFromRequest(reqUrl: string, queryApp?: unknown): FledxManifestKey {
  if (queryApp) return resolveAppKey(queryApp);
  const lowerUrl = reqUrl.toLowerCase().split('?')[0];
  if (lowerUrl.startsWith('/mechanic') || lowerUrl.startsWith('/oil-mechanic')) return 'mechanic';
  if (lowerUrl.startsWith('/forms')) return 'forms';
  if (lowerUrl.startsWith('/admin') || lowerUrl.startsWith('/code')) return 'admin';
  return 'rider';
}

export function injectAppHeadMetadata(html: string, reqUrl: string, queryApp?: unknown): string {
  const appKey = resolveAppKeyFromRequest(reqUrl, queryApp);
  const meta = APP_MANIFEST_META[appKey] || APP_MANIFEST_META.rider;
  let out = html
    .replace(/<title>.*?<\/title>/i, `<title>${meta.name}</title>`)
    .replace(/<meta name="theme-color" content="[^"]*"\s*\/?>/i, `<meta name="theme-color" content="${meta.themeColor}" />`)
    .replace(/<meta name="apple-mobile-web-app-title" content="[^"]*"\s*\/?>/i, `<meta name="apple-mobile-web-app-title" content="${meta.shortName}" />`)
    .replace(/<link rel="apple-touch-icon" href="[^"]*"\s*\/?>/i, `<link rel="apple-touch-icon" href="/${meta.id}/icons/${meta.id}-180.png" />`)
    .replace(/<link rel="icon"[^>]*href="[^"]*"\s*\/?>/i, `<link rel="icon" type="image/svg+xml" href="/${meta.id}/icons/${meta.id}.svg" />`)
    .replace(/<meta property="og:title" content="[^"]*"\s*\/?>/i, `<meta property="og:title" content="${meta.name}" />`)
    .replace(/<meta property="og:description" content="[^"]*"\s*\/?>/i, `<meta property="og:description" content="${meta.description}" />`);

  const manifestLinkTag = `<link rel="manifest" href="/${meta.id}/manifest.webmanifest">`;
  if (/<link rel="manifest"[^>]*>/i.test(out)) {
    out = out.replace(/<link rel="manifest"[^>]*>/i, manifestLinkTag);
  } else {
    out = out.replace('</head>', `  ${manifestLinkTag}\n  </head>`);
  }
  return out;
}

export function buildAppManifest(rawKey: string) {
  const appKey = resolveAppKey(rawKey);
  const meta = APP_MANIFEST_META[appKey] || APP_MANIFEST_META.rider;
  const scopedStart = `/${meta.id}/`;

  if (meta.id === 'rider') {
    return {
      id: '/rider/',
      name: 'FLEDX Rider App',
      short_name: 'FLEDX Rider',
      start_url: '/rider/',
      scope: '/rider/',
      display: 'standalone',
      orientation: 'portrait',
      background_color: '#FFFFFF',
      theme_color: '#142B3C',
      icons: [
        {
          src: '/rider/icons/rider-192.png',
          sizes: '192x192',
          type: 'image/png',
        },
        {
          src: '/rider/icons/rider-512.png',
          sizes: '512x512',
          type: 'image/png',
        },
        {
          src: '/rider/icons/rider-maskable-512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'maskable',
        },
      ],
    };
  }
  return {
    id: scopedStart,
    name: meta.name,
    short_name: meta.shortName,
    description: meta.description,
    start_url: scopedStart,
    scope: scopedStart,
    display: 'standalone',
    orientation: meta.orientation,
    background_color: meta.bgColor,
    theme_color: meta.themeColor,
    prefer_related_applications: false,
    icons: [
      {
        src: `/${meta.id}/icons/${meta.id}-192.png`,
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: `/${meta.id}/icons/${meta.id}-512.png`,
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: `/${meta.id}/icons/${meta.id}-maskable-512.png`,
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}

export function isNonHtmlAssetPath(urlPath: string): boolean {
  const clean = urlPath.split('?')[0].toLowerCase();
  if (
    clean.startsWith('/api/') ||
    clean.startsWith('/icons/') ||
    clean.includes('/icons/') ||
    clean === '/sw.js' ||
    clean.endsWith('/sw.js') ||
    clean === '/dev-sw.js' ||
    clean.startsWith('/workbox-') ||
    clean.startsWith('/@') ||
    clean.startsWith('/src/') ||
    clean.startsWith('/node_modules/')
  ) {
    return true;
  }
  return /\.(js|mjs|ts|tsx|css|png|jpg|jpeg|svg|ico|webp|webmanifest|json|map|woff2?)$/i.test(clean);
}

export function buildRetryableWarmupHtml(appLabel: string, reason: string): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${appLabel} — Starting</title>
    <style>
      body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#102139;color:#fff;font-family:system-ui,-apple-system,sans-serif;padding:24px}
      .card{max-width:420px;width:100%;background:#142B3C;border:1px solid rgba(255,255,255,.12);border-radius:16px;padding:28px;box-sizing:border-box}
      h1{font-size:18px;margin:0 0 8px}
      p{font-size:13px;line-height:1.5;color:#cbd5e1;margin:0 0 18px}
      button{background:#16C5AC;color:#102139;border:0;border-radius:10px;padding:10px 18px;font-weight:700;font-size:13px;cursor:pointer}
    </style>
  </head>
  <body>
    <div class="card">
      <h1>${appLabel} is preparing</h1>
      <p>${reason}</p>
      <button type="button" onclick="window.location.reload()">Retry Now</button>
    </div>
    <script>setTimeout(function(){window.location.reload();},2500);</script>
  </body>
</html>`;
}

export interface SheetSyncSummary {
  configured: boolean;
  pushedToSheet: boolean;
  readBackFromSheet: boolean;
  pulledChangesCount: number;
  spreadsheetUrl: string;
  error: string;
}

export const IMMEDIATE_SHEET_ROUNDTRIP_ACTIONS = new Set([
  'bulkImportData',
  'bulkUploadDocuments',
  'adminCommitFineImport',
  'adminBulkFineAction',
]);

export const PULL_BEFORE_ACTIONS = new Set([
  'loginRider',
  'loginMechanic',
  'loginOilChangeMechanic',
  'validateAdminSession',
  'getAdminDashboard',
  'getLiveAssignments',
  'searchRiders',
  'getAvailableBikes',
  'searchBikes',
  'getAllRiders',
  'getAllBikes',
  'getAllDocuments',
  'getPenaltyRecords',
  'getPartsCatalogue',
  'getDropdownData',
  'adminGetAllMechanics',
  'adminGetFineDashboard',
  'adminGetFineRecords',
]);

export function attachSheetSyncMetadata<T>(data: T, sheetSync: SheetSyncSummary): T | Record<string, unknown> {
  if (data && typeof data === 'object' && !Array.isArray(data)) {
    return { ...(data as Record<string, unknown>), sheetSync };
  }
  return { result: data, sheetSync };
}

export function formatBulkSyncMessage(baseMessage: string, sheetSync: SheetSyncSummary): string {
  const cleanBase = String(baseMessage || 'Completed.').trim();
  if (!sheetSync.configured) {
    return `${cleanBase} (Saved locally; connect Google Sheets to mirror rows directly in the front spreadsheet.)`;
  }
  if (sheetSync.pushedToSheet && sheetSync.readBackFromSheet) {
    return `${cleanBase} Synced to Front Google Sheet and verified from Sheet.`;
  }
  if (sheetSync.pushedToSheet) {
    const errSuffix = sheetSync.error ? ` (${sheetSync.error})` : '';
    return `${cleanBase} Added to Front Google Sheet; Sheet read-back pending${errSuffix}.`;
  }
  return `${cleanBase} Saved to Cloud DB, but Front Google Sheet sync reported an error: ${sheetSync.error || 'Connection error'}.`;
}

