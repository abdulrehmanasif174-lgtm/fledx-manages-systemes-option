import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { normalizeBasePath, resolveStandaloneApp, withBasePath } from './utils/appRouting.ts';

declare global {
  interface Window {
    __fledxSwStatus?: { ok: boolean; scope?: string; error?: string };
  }
}

async function initServiceWorker() {
  if (!('serviceWorker' in navigator)) {
    window.__fledxSwStatus = { ok: false, error: 'Service Workers are not supported in this browser.' };
    window.dispatchEvent(new CustomEvent('fledx-sw-status'));
    return;
  }

  const base = normalizeBasePath(import.meta.env.BASE_URL);
  const p = window.location.pathname.toLowerCase();
  // Unify legacy /oil-mechanic URL directly into unified Mechanic App Oil tab
  if (/(^|\/)oil-mechanic(\/|$)/.test(p)) {
    const params = new URLSearchParams(window.location.search);
    if (!params.has('tab')) params.set('tab', 'oil');
    window.history.replaceState(null, '', `${withBasePath('/mechanic/', base)}?${params.toString()}${window.location.hash}`);
  }

  const resolved = resolveStandaloneApp(window.location.pathname, window.location.hash, window.location.search);
  const swAppKey = resolved.app === 'code' ? 'admin' : resolved.app;
  const scopedSwUrl = withBasePath(`/${swAppKey}/sw.js`, base);
  const scopedScope = withBasePath(`/${swAppKey}/`, base);

  try {
    // Normalize bare / or /<repo>/ or /rider to /<base>rider/ so start_url and scope match cleanly
    const currentPath = window.location.pathname.toLowerCase();
    const bareBase = base.toLowerCase();
    const bareAppPath = scopedScope.slice(0, -1).toLowerCase();
    if (currentPath === '/' || currentPath === bareBase || currentPath === bareAppPath) {
      window.history.replaceState(null, '', `${scopedScope}${window.location.search}${window.location.hash}`);
    }

    // Remove stale registrations from different scopes (e.g. legacy / or /oil-mechanic/)
    const regs = await navigator.serviceWorker.getRegistrations();
    await Promise.all(
      regs
        .filter((reg) => {
          try {
            const regPath = new URL(reg.scope).pathname;
            return regPath !== scopedScope;
          } catch {
            return true;
          }
        })
        .map((reg) => reg.unregister().catch(() => false))
    );

    const reg = await navigator.serviceWorker.register(scopedSwUrl, { scope: scopedScope });
    reg.update().catch(() => {});

    const notifyReady = () => {
      window.__fledxSwStatus = { ok: true, scope: reg.scope || scopedScope };
      window.dispatchEvent(new CustomEvent('fledx-sw-status'));
    };

    if (reg.active) {
      notifyReady();
    } else {
      const installing = reg.installing || reg.waiting;
      if (installing) {
        installing.addEventListener('statechange', () => {
          if (installing.state === 'activated' || installing.state === 'installed') {
            notifyReady();
          }
        });
      }
      Promise.race([
        navigator.serviceWorker.ready,
        new Promise((resolve) => setTimeout(resolve, 2500)),
      ]).then(() => notifyReady());
    }

    navigator.serviceWorker.addEventListener('controllerchange', notifyReady);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Service Worker registration blocked by browser policy or cookies.';
    window.__fledxSwStatus = { ok: false, scope: scopedScope, error: msg };
    window.dispatchEvent(new CustomEvent('fledx-sw-status'));
  }
}

initServiceWorker();

createRoot(document.getElementById('root')!).render(<App />);
