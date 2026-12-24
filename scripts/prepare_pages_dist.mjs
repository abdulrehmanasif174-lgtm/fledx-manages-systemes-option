import fs from 'node:fs';
import path from 'node:path';

function normalizeBase(raw) {
  const s = String(raw || '/').trim();
  if (!s || s === '/' || s === './') return '/';
  const withLead = s.startsWith('/') ? s : `/${s}`;
  return withLead.endsWith('/') ? withLead : `${withLead}/`;
}

function prefixPath(base, sub) {
  const cleanSub = String(sub || '').replace(/^\/+/, '');
  return `${base}${cleanSub}`;
}

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const base = normalizeBase(process.argv[2] || process.env.PAGES_BASE_PATH || '/');

if (!fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
  console.error('dist/index.html not found. Run vite build first.');
  process.exit(1);
}

const APPS = [
  {
    route: 'rider',
    manifestKey: 'rider',
    title: 'FLEDX Rider App — FLEDX',
    shortName: 'FLEDX Rider',
  },
  {
    route: 'admin',
    manifestKey: 'admin',
    title: 'FLEDX Admin Panel — FLEDX',
    shortName: 'FLEDX Admin',
  },
  {
    route: 'mechanic',
    manifestKey: 'mechanic',
    title: 'FLEDX Mechanic App — FLEDX',
    shortName: 'FLEDX Mech',
  },
  {
    route: 'oil-mechanic',
    manifestKey: 'mechanic',
    title: 'FLEDX Mechanic App — FLEDX',
    shortName: 'FLEDX Mech',
  },
  {
    route: 'forms',
    manifestKey: 'forms',
    title: 'FLEDX Fleet Forms — FLEDX',
    shortName: 'FLEDX Forms',
  },
  {
    route: 'code',
    manifestKey: 'admin',
    title: 'FLEDX Code Hub — FLEDX',
    shortName: 'FLEDX Admin',
  },
];

function renderAppHtml(templateHtml, meta) {
  const k = meta.manifestKey;
  let out = templateHtml;
  out = out.replace(/<title>[^<]*<\/title>/i, `<title>${meta.title}</title>`);
  out = out.replace(
    /(<meta\s+name="apple-mobile-web-app-title"\s+content=")[^"]*(")/i,
    `$1${meta.shortName}$2`
  );
  out = out.replace(
    /(<link\s+rel="manifest"\s+href=")[^"]*(")/i,
    `$1${prefixPath(base, `${k}/manifest.webmanifest`)}$2`
  );
  out = out.replace(
    /(<link\s+rel="apple-touch-icon"\s+href=")[^"]*(")/i,
    `$1${prefixPath(base, `${k}/icons/${k}-180.png`)}$2`
  );
  out = out.replace(
    /(<link\s+rel="icon"[^>]*href=")[^"]*(")/i,
    `$1${prefixPath(base, `${k}/icons/${k}.svg`)}$2`
  );
  return out;
}

const rawIndexHtml = fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf8');
const rootHtml = renderAppHtml(rawIndexHtml, APPS[0]);

fs.writeFileSync(path.join(DIST_DIR, 'index.html'), rootHtml, 'utf8');
fs.writeFileSync(path.join(DIST_DIR, '404.html'), rootHtml, 'utf8');
fs.writeFileSync(path.join(DIST_DIR, '.nojekyll'), '', 'utf8');

for (const appMeta of APPS) {
  const appDir = path.join(DIST_DIR, appMeta.route);
  fs.mkdirSync(appDir, { recursive: true });
  fs.writeFileSync(path.join(appDir, 'index.html'), renderAppHtml(rawIndexHtml, appMeta), 'utf8');
}

for (const appId of ['rider', 'admin', 'mechanic', 'forms']) {
  const manifestPath = path.join(DIST_DIR, appId, 'manifest.webmanifest');
  if (fs.existsSync(manifestPath)) {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    manifest.id = prefixPath(base, `${appId}/`);
    manifest.start_url = prefixPath(base, `${appId}/`);
    manifest.scope = prefixPath(base, `${appId}/`);
    if (Array.isArray(manifest.icons)) {
      manifest.icons = manifest.icons.map((ic) => {
        const src = String(ic?.src || '');
        if (src.startsWith('/') && !src.startsWith(base)) {
          return { ...ic, src: prefixPath(base, src) };
        }
        return ic;
      });
    }
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  }

  const swPath = path.join(DIST_DIR, appId, 'sw.js');
  if (fs.existsSync(swPath)) {
    let sw = fs.readFileSync(swPath, 'utf8');
    if (base !== '/') {
      sw = sw
        .replaceAll("'/offline.html'", `'${prefixPath(base, 'offline.html')}'`)
        .replaceAll(`'/${appId}/`, `'${prefixPath(base, `${appId}/`)}`)
        .replaceAll("'/assets/'", `'${prefixPath(base, 'assets/')}'`);
    }
    fs.writeFileSync(swPath, sw, 'utf8');
  }
}

console.log(`Prepared GitHub Pages dist with base "${base}"`);
