import React, { Component, Suspense, lazy, useEffect, useState } from 'react';
import {
  Bike,
  ClipboardList,
  Code2,
  Shield,
  Wrench,
} from 'lucide-react';
import { resolveStandaloneApp, withBasePath, type FledxAppMode } from './utils/appRouting.ts';
import { StartupShell } from './components/StartupShell.tsx';
import { classifyStartupFailure } from './utils/startupResilience.ts';
import { FledxLanguageProvider } from './hooks/useFledxLanguage.tsx';

const AdminPanel = lazy(() => import('./components/AdminPanel.tsx'));
const DeploymentAndCodeHub = lazy(() => import('./components/DeploymentAndCodeHub.tsx'));
const FormsApp = lazy(() => import('./components/FormsApp.tsx'));
const RiderMobileApp = lazy(() => import('./components/RiderMobileApp.tsx'));
const MechanicPortal = lazy(() => import('./components/MechanicPortal.tsx'));

class AppErrorBoundary extends Component<
  { children: React.ReactNode; appLabel: string; appIconSrc: string },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode; appLabel: string; appIconSrc: string }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      const failure = classifyStartupFailure(this.state.error);
      return (
        <StartupShell
          appLabel={this.props.appLabel}
          appIconSrc={this.props.appIconSrc}
          failure={failure}
          onRetry={() => {
            if (failure.kind === 'chunk_reload') {
              window.location.reload();
              return;
            }
            this.setState({ hasError: false, error: null });
          }}
        />
      );
    }
    return this.props.children;
  }
}

export type AppMode = FledxAppMode;

const APPS_META: Record<
  AppMode,
  {
    label: string;
    shortName: string;
    manifestKey: string;
    icon: React.ComponentType<{ className?: string }>;
    logo: string;
    path: string;
  }
> = {
  rider: {
    label: 'FLEDX Rider App',
    shortName: 'FLEDX Rider',
    manifestKey: 'rider',
    icon: Bike,
    logo: '/rider/icons/rider-192.png',
    path: '/rider/',
  },
  mechanic: {
    label: 'FLEDX Mechanic App',
    shortName: 'FLEDX Mech',
    manifestKey: 'mechanic',
    icon: Wrench,
    logo: '/mechanic/icons/mechanic-192.png',
    path: '/mechanic/',
  },
  forms: {
    label: 'FLEDX Fleet Forms',
    shortName: 'FLEDX Forms',
    manifestKey: 'forms',
    icon: ClipboardList,
    logo: '/forms/icons/forms-192.png',
    path: '/forms/',
  },
  admin: {
    label: 'FLEDX Admin Panel',
    shortName: 'FLEDX Admin',
    manifestKey: 'admin',
    icon: Shield,
    logo: '/admin/icons/admin-192.png',
    path: '/admin/',
  },
  code: {
    label: 'FLEDX Code Hub',
    shortName: 'FLEDX Admin',
    manifestKey: 'admin',
    icon: Code2,
    logo: '/admin/icons/admin-192.png',
    path: '/code/',
  },
};

export default function App() {
  const [resolved, setResolved] = useState<{ app: AppMode; mechDefaultTab: 'dashboard' | 'oil' }>(() =>
    resolveStandaloneApp(window.location.pathname, window.location.hash, window.location.search)
  );
  const currentApp = resolved.app;

  useEffect(() => {
    const handleUrlChange = () => {
      setResolved(
        resolveStandaloneApp(window.location.pathname, window.location.hash, window.location.search)
      );
    };
    window.addEventListener('popstate', handleUrlChange);
    window.addEventListener('hashchange', handleUrlChange);
    return () => {
      window.removeEventListener('popstate', handleUrlChange);
      window.removeEventListener('hashchange', handleUrlChange);
    };
  }, []);

  useEffect(() => {
    const meta = APPS_META[currentApp] || APPS_META.rider;
    const base = import.meta.env.BASE_URL || '/';
    document.title = `${meta.label} — FLEDX`;

    const appleTitle = document.querySelector('meta[name="apple-mobile-web-app-title"]') as HTMLMetaElement | null;
    if (appleTitle && appleTitle.content !== meta.shortName) {
      appleTitle.content = meta.shortName;
    }

    const ensureLink = (rel: string, href: string, type?: string, crossOrigin?: string) => {
      let el = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
      if (!el) {
        el = document.createElement('link');
        el.rel = rel;
        document.head.appendChild(el);
      }
      if (type && el.type !== type) el.type = type;
      if (crossOrigin) {
        if (el.getAttribute('crossorigin') !== crossOrigin) {
          el.setAttribute('crossorigin', crossOrigin);
        }
      } else {
        el.removeAttribute('crossorigin');
      }
      if (el.getAttribute('href') !== href) {
        el.href = href;
      }
    };

    ensureLink('manifest', withBasePath(`/${meta.manifestKey}/manifest.webmanifest`, base), undefined, 'use-credentials');
    ensureLink('apple-touch-icon', withBasePath(`/${meta.manifestKey}/icons/${meta.manifestKey}-180.png`, base));
    ensureLink('icon', withBasePath(`/${meta.manifestKey}/icons/${meta.manifestKey}.svg`, base), 'image/svg+xml');
  }, [currentApp]);

  const activeMeta = APPS_META[currentApp] || APPS_META.rider;

  return (
    <FledxLanguageProvider>
      <div className="relative min-h-screen bg-[#F5F7FA] text-[#102139] overflow-x-clip">
        {/* Strictly Isolated 4-App Container (Rider, Admin, Forms, Unified Mechanic) */}
        <AppErrorBoundary appLabel={activeMeta.label} appIconSrc={activeMeta.logo}>
          <Suspense
            fallback={
              <StartupShell
                appLabel={activeMeta.label}
                appIconSrc={activeMeta.logo}
                statusMessage={`Loading ${activeMeta.label}...`}
                onRetry={() => window.location.reload()}
              />
            }
          >
            {currentApp === 'forms' && <FormsApp />}
            {currentApp === 'admin' && <AdminPanel />}
            {currentApp === 'mechanic' && <MechanicPortal defaultTab={resolved.mechDefaultTab} />}
            {currentApp === 'code' && <DeploymentAndCodeHub />}
            {currentApp === 'rider' && <RiderMobileApp />}
          </Suspense>
        </AppErrorBoundary>
      </div>
    </FledxLanguageProvider>
  );
}
