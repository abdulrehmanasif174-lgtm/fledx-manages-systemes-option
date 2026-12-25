import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, RefreshCw, RotateCcw, WifiOff } from 'lucide-react';
import { getHealthCheckUrl } from '../services/fledxClient.ts';
import { withBasePath } from '../utils/appRouting.ts';
import {
  classifyStartupFailure,
  probeBackendHealth,
  type HealthProbeResult,
  type StartupFailureInfo,
} from '../utils/startupResilience.ts';

export interface StartupShellProps {
  appLabel: string;
  appIconSrc?: string;
  statusMessage?: string;
  failure?: StartupFailureInfo | null;
  error?: unknown;
  onRetry?: () => void;
  showReload?: boolean;
  dark?: boolean;
}

export const StartupShell: React.FC<StartupShellProps> = ({
  appLabel,
  appIconSrc = '/rider/icons/rider-192.png',
  statusMessage = 'Preparing workspace and verifying session...',
  failure,
  error,
  onRetry,
  showReload = true,
  dark = true,
}) => {
  const [elapsedSec, setElapsedSec] = useState(0);
  const [probing, setProbing] = useState(false);
  const [healthResult, setHealthResult] = useState<HealthProbeResult | null>(null);

  const computedFailure: StartupFailureInfo | null =
    failure || (error ? classifyStartupFailure(error) : null);

  useEffect(() => {
    if (computedFailure) return;
    const started = Date.now();
    const timer = setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - started) / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, [computedFailure]);

  const runHealthProbe = async () => {
    setProbing(true);
    const res = await probeBackendHealth(getHealthCheckUrl(), 12000);
    setHealthResult(res);
    setProbing(false);
    if (res.ok && onRetry) {
      onRetry();
    }
  };

  // After 5s on a loading screen, run one non-blocking health probe to surface real backend readiness
  useEffect(() => {
    if (computedFailure || elapsedSec !== 5 || healthResult || probing) return;
    let cancelled = false;
    (async () => {
      setProbing(true);
      const res = await probeBackendHealth(getHealthCheckUrl(), 12000);
      if (!cancelled) {
        setHealthResult(res);
        setProbing(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [computedFailure, elapsedSec, healthResult, probing]);

  const isDelayed = !computedFailure && elapsedSec >= 5;
  const surfaceClass = dark
    ? 'bg-[#102139] text-white'
    : 'bg-[#F5F7FA] text-[#102139]';
  const cardClass = dark
    ? 'bg-[#142B3C] border border-white/12 text-white'
    : 'bg-white border border-slate-200 text-[#102139] shadow-sm';
  const mutedClass = dark ? 'text-slate-300' : 'text-slate-600';

  return (
    <div
      className={`min-h-screen w-full flex flex-col items-center justify-center p-6 ${surfaceClass}`}
      role="status"
      aria-live="polite"
    >
      <div className={`w-full max-w-md rounded-2xl p-6 sm:p-8 space-y-5 ${cardClass}`}>
        <div className="flex items-center gap-3.5">
          <img
            src={appIconSrc.startsWith('/') ? withBasePath(appIconSrc, import.meta.env.BASE_URL) : appIconSrc}
            alt={appLabel}
            className="w-12 h-12 rounded-xl border border-white/15 bg-white object-cover shrink-0"
          />
          <div className="min-w-0">
            <p className={`text-xs font-medium ${mutedClass}`}>FLEDX Fleet Platform</p>
            <h1 className="font-display text-lg font-bold tracking-tight truncate">{appLabel}</h1>
          </div>
        </div>

        {computedFailure ? (
          <div className="space-y-4 pt-1 border-t border-white/10">
            <div className="flex items-start gap-3">
              {computedFailure.kind === 'offline' ? (
                <WifiOff className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1 min-w-0">
                <h2 className="font-display text-base font-bold">{computedFailure.title}</h2>
                <p className={`text-xs leading-relaxed ${mutedClass}`}>{computedFailure.guidance}</p>
              </div>
            </div>

            {healthResult && (
              <div
                className={`rounded-xl px-3.5 py-2.5 text-xs border flex items-center justify-between gap-2 ${
                  healthResult.ok
                    ? dark
                      ? 'bg-emerald-950/50 border-emerald-500/30 text-emerald-200'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : dark
                    ? 'bg-red-950/40 border-red-400/30 text-red-200'
                    : 'bg-red-50 border-red-200 text-red-700'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  {healthResult.ok ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                  )}
                  <span className="truncate">{healthResult.message}</span>
                </span>
                <span className="font-mono tabular-nums text-[11px] shrink-0">
                  {healthResult.latencyMs}ms
                </span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {onRetry && computedFailure.retryable && (
                <button
                  type="button"
                  onClick={runHealthProbe}
                  disabled={probing}
                  className="flex-1 min-w-[140px] h-11 px-4 rounded-xl bg-[#16C5AC] hover:bg-[#13b39c] text-[#102139] text-xs font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-60 whitespace-nowrap"
                >
                  <RefreshCw className={`w-4 h-4 ${probing ? 'animate-spin' : ''}`} />
                  <span>{probing ? 'Checking Server...' : 'Retry Connection'}</span>
                </button>
              )}
              {showReload && (
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className={`h-11 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
                    dark
                      ? 'bg-white/10 hover:bg-white/15 text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-[#102139]'
                  }`}
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reload App</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4 pt-1">
            <div className="flex items-center gap-3">
              <div
                className="w-5 h-5 border-2 border-[#16C5AC] border-t-transparent rounded-full animate-spin shrink-0"
                aria-hidden="true"
              />
              <span className={`text-sm font-medium ${mutedClass}`}>{statusMessage}</span>
            </div>

            {isDelayed && (
              <div
                className={`rounded-xl p-3.5 text-xs space-y-2.5 border ${
                  dark ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold">
                    {healthResult?.ok
                      ? 'Backend ready — finishing data sync'
                      : 'Connecting to cloud service...'}
                  </span>
                  <span className="font-mono tabular-nums opacity-75">{elapsedSec}s</span>
                </div>
                <p className={`leading-relaxed ${mutedClass}`}>
                  {healthResult && !healthResult.ok
                    ? healthResult.message
                    : 'If the server just resumed after inactivity, startup finishes in a few seconds.'}
                </p>
                <div className="flex flex-wrap gap-2 pt-0.5">
                  {onRetry && (
                    <button
                      type="button"
                      onClick={runHealthProbe}
                      disabled={probing}
                      className="h-10 px-3.5 rounded-lg bg-[#16C5AC] text-[#102139] font-bold text-xs flex items-center gap-1.5 whitespace-nowrap disabled:opacity-60"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${probing ? 'animate-spin' : ''}`} />
                      <span>{probing ? 'Checking...' : 'Retry Now'}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className={`h-10 px-3.5 rounded-lg font-semibold text-xs flex items-center gap-1.5 whitespace-nowrap ${
                      dark ? 'bg-white/10 text-white hover:bg-white/15' : 'bg-slate-200 text-[#102139]'
                    }`}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reload</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
