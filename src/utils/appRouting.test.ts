import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PUBLIC_APPS_SCRIPT_ENDPOINT,
  SHARED_CLOUD_RUN_ORIGIN,
  isCloudPreviewHost,
  isStaticNoServerHost,
  isStaticOrExternalGasBackend,
  normalizeBasePath,
  resolveDefaultApiEndpoint,
  resolveServerApiUrl,
  resolveStandaloneApp,
  withBasePath,
} from './appRouting';

test('resolveStandaloneApp works at root and under GitHub Pages repo subpaths', () => {
  assert.deepEqual(resolveStandaloneApp('/'), { app: 'rider', mechDefaultTab: 'dashboard' });
  assert.deepEqual(resolveStandaloneApp('/rider/'), { app: 'rider', mechDefaultTab: 'dashboard' });
  assert.deepEqual(resolveStandaloneApp('/admin/'), { app: 'admin', mechDefaultTab: 'dashboard' });
  assert.deepEqual(resolveStandaloneApp('/mechanic/', '', '?tab=oil'), { app: 'mechanic', mechDefaultTab: 'oil' });
  assert.deepEqual(resolveStandaloneApp('/forms/'), { app: 'forms', mechDefaultTab: 'dashboard' });

  // GitHub Pages subpath prefix (/fledx-app/...)
  assert.deepEqual(resolveStandaloneApp('/fledx-app/'), { app: 'rider', mechDefaultTab: 'dashboard' });
  assert.deepEqual(resolveStandaloneApp('/fledx-app/rider/'), { app: 'rider', mechDefaultTab: 'dashboard' });
  assert.deepEqual(resolveStandaloneApp('/fledx-app/admin/'), { app: 'admin', mechDefaultTab: 'dashboard' });
  assert.deepEqual(resolveStandaloneApp('/fledx-app/forms/'), { app: 'forms', mechDefaultTab: 'dashboard' });
  assert.deepEqual(resolveStandaloneApp('/fledx-app/oil-mechanic/'), { app: 'mechanic', mechDefaultTab: 'oil' });
  assert.deepEqual(resolveStandaloneApp('/fledx-app/code/'), { app: 'code', mechDefaultTab: 'dashboard' });
});

test('withBasePath joins base URL and app subpaths without double slashes', () => {
  assert.equal(normalizeBasePath('/'), '/');
  assert.equal(normalizeBasePath('/fledx-repo'), '/fledx-repo/');
  assert.equal(withBasePath('/rider/manifest.webmanifest', '/'), '/rider/manifest.webmanifest');
  assert.equal(withBasePath('/rider/manifest.webmanifest', '/fledx-repo/'), '/fledx-repo/rider/manifest.webmanifest');
  assert.equal(withBasePath('admin/sw.js', '/fledx-repo'), '/fledx-repo/admin/sw.js');
});

test('static GitHub Pages and AI Studio hosts resolve API URLs to live Apps Script while keeping local/Vercel relative', () => {
  assert.equal(isStaticNoServerHost('abdulrehman.github.io'), true);
  assert.equal(isStaticNoServerHost('localhost'), false);
  assert.equal(isStaticNoServerHost('my-app.vercel.app'), false);

  assert.equal(
    isCloudPreviewHost('ais-dev-gfbejxfum4f7x6coxtsskp-1008582889432.europe-west2.run.app'),
    true
  );
  assert.equal(
    isCloudPreviewHost('ais-pre-gfbejxfum4f7x6coxtsskp-1008582889432.europe-west2.run.app'),
    true
  );
  assert.equal(isCloudPreviewHost('localhost'), false);

  assert.equal(isStaticOrExternalGasBackend('abdulrehman.github.io', ''), true);
  assert.equal(
    isStaticOrExternalGasBackend('ais-dev-gfbejxfum4f7x6coxtsskp-1008582889432.europe-west2.run.app', ''),
    true
  );
  assert.equal(
    isStaticOrExternalGasBackend('localhost', 'https://script.google.com/macros/s/123/exec'),
    true
  );
  assert.equal(isStaticOrExternalGasBackend('localhost', '/api/fledx'), false);

  assert.equal(resolveDefaultApiEndpoint('localhost', ''), '/api/fledx');
  assert.equal(resolveDefaultApiEndpoint('my-app.vercel.app', ''), '/api/fledx');
  assert.equal(
    resolveDefaultApiEndpoint('abdulrehman.github.io', ''),
    PUBLIC_APPS_SCRIPT_ENDPOINT
  );
  assert.equal(
    resolveDefaultApiEndpoint('abdulrehman.github.io', '/api/fledx'),
    PUBLIC_APPS_SCRIPT_ENDPOINT
  );
  assert.equal(
    resolveDefaultApiEndpoint('ais-dev-gfbejxfum4f7x6coxtsskp-1008582889432.europe-west2.run.app', '/api/fledx'),
    PUBLIC_APPS_SCRIPT_ENDPOINT
  );
  assert.equal(
    resolveDefaultApiEndpoint('abdulrehman.github.io', 'https://script.google.com/macros/s/123/exec'),
    'https://script.google.com/macros/s/123/exec'
  );
  assert.equal(
    resolveServerApiUrl('/api/google/status', 'abdulrehman.github.io'),
    `${SHARED_CLOUD_RUN_ORIGIN}/api/google/status`
  );
});
