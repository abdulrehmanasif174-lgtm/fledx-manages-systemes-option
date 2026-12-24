import React, { useState } from 'react';
import { Bell, BellOff, BellRing } from 'lucide-react';
import { enableFledxPushAlerts, getSavedPushToken, type PushEnableState } from '../utils/pushNotifications.ts';
import { useFledxLanguage } from '../hooks/useFledxLanguage.tsx';

interface PushAlertButtonProps {
  appScope: '/rider/' | '/admin/' | '/mechanic/' | '/forms/';
  authRole: 'rider' | 'admin' | 'mechanic';
  compact?: boolean;
}

export const PushAlertButton: React.FC<PushAlertButtonProps> = ({
  appScope,
  authRole,
  compact = false,
}) => {
  const { t } = useFledxLanguage();
  const [state, setState] = useState<PushEnableState>(() =>
    getSavedPushToken(appScope) ? 'enabled' : 'idle'
  );
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');

  const handleEnable = async () => {
    setBusy(true);
    setFeedback('');
    const result = await enableFledxPushAlerts(appScope, authRole);
    setState(result.state);
    setFeedback(result.message);
    setBusy(false);
  };

  const label =
    state === 'enabled'
      ? t('common.pushEnabled')
      : state === 'denied'
      ? t('common.pushBlocked')
      : state === 'unsupported'
      ? t('common.pushUnsupported')
      : state === 'setup_pending'
      ? t('common.pushUnavailable')
      : t('common.enablePush');

  const Icon = state === 'enabled' ? BellRing : state === 'denied' ? BellOff : Bell;

  return (
    <div className="inline-flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleEnable}
        disabled={busy}
        title={feedback || label}
        className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 font-semibold transition cursor-pointer disabled:opacity-60 ${
          compact ? 'text-[11px]' : 'text-xs'
        } ${
          state === 'enabled'
            ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
            : state === 'denied'
            ? 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
        }`}
      >
        <Icon className="w-3.5 h-3.5 shrink-0" />
        {!compact && <span>{busy ? t('common.loading') : label}</span>}
      </button>
      {feedback && !compact && (
        <span className="max-w-xs text-[10px] text-slate-500 text-right">{feedback}</span>
      )}
    </div>
  );
};
