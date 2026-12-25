import React from 'react';
import { Cloud, CloudOff, RefreshCw, ShieldAlert } from 'lucide-react';
import { useFirestoreConnection } from '../hooks/useFirestoreSync.ts';
import { isStaticOrExternalGasBackend } from '../utils/appRouting.ts';

interface FirestoreStatusPillProps {
  compact?: boolean;
  className?: string;
  firestoreOnly?: boolean;
}

export const FirestoreStatusPill: React.FC<FirestoreStatusPillProps> = ({
  compact = false,
  className = '',
  firestoreOnly = false,
}) => {
  const fs = useFirestoreConnection();
  const isGasDirect =
    !firestoreOnly &&
    typeof window !== 'undefined' &&
    isStaticOrExternalGasBackend(window.location.hostname);

  const isLive = (fs.state === 'LIVE' && fs.serverConfirmed) || isGasDirect;
  const isOffline = !isGasDirect && fs.state === 'OFFLINE_CACHE';
  const isAuthReq = !isGasDirect && fs.state === 'AUTH_REQUIRED';
  const isError = !isGasDirect && fs.state === 'ERROR';

  const label = isGasDirect && !(fs.state === 'LIVE' && fs.serverConfirmed)
    ? compact
      ? 'Sheets Live'
      : 'Google Sheet 24/7 Live'
    : isLive
      ? fs.hasPendingWrites
        ? 'Cloud Syncing'
        : compact
          ? 'Cloud Live'
          : 'Firestore Live'
      : isOffline
        ? compact
          ? 'Offline Cache'
          : 'Offline (Cached — Not Confirmed)'
        : isAuthReq
          ? compact
            ? 'Sign in for Cloud'
            : 'Cloud Sign-In Needed'
          : isError
            ? 'Cloud Error'
            : 'Connecting...';

  const toneClass = isLive
    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
    : isOffline
      ? 'bg-amber-50 border-amber-300 text-amber-900'
      : isError
        ? 'bg-rose-50 border-rose-200 text-rose-800'
        : 'bg-slate-50 border-slate-200 text-slate-600';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 h-7 rounded-lg border text-[11px] font-semibold whitespace-nowrap ${toneClass} ${className}`}
      title={
        fs.errorMessage ||
        (fs.lastServerSyncAt
          ? `Confirmed with Firestore at ${fs.lastServerSyncAt} (${fs.persistenceMode})`
          : `Persistence: ${fs.persistenceMode}`)
      }
    >
      {isOffline ? (
        <CloudOff className="w-3.5 h-3.5 shrink-0" />
      ) : isError ? (
        <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
      ) : (
        <Cloud className="w-3.5 h-3.5 shrink-0" />
      )}
      <span>{label}</span>
      {(isOffline || isError) && (
        <button
          type="button"
          onClick={() => void fs.reconnect()}
          className="ml-0.5 hover:opacity-75"
          aria-label="Reconnect to Firestore"
        >
          <RefreshCw className="w-3 h-3" />
        </button>
      )}
    </span>
  );
};
