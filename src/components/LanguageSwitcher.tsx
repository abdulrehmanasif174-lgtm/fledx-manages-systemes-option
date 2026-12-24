import React from 'react';
import { Globe } from 'lucide-react';
import { FLEDX_LANG_OPTIONS, type FledxLang } from '../utils/fledxI18n.ts';
import { useFledxLanguage } from '../hooks/useFledxLanguage.tsx';

interface LanguageSwitcherProps {
  compact?: boolean;
  className?: string;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  compact = false,
  className = '',
}) => {
  const { lang, setLang, t } = useFledxLanguage();

  return (
    <div
      dir="ltr"
      className={`inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 px-2 py-1 shadow-sm ${className}`}
      role="group"
      aria-label={t('common.language')}
    >
      <Globe className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
      <select
        value={lang}
        onChange={(e) => setLang(e.target.value as FledxLang)}
        aria-label={t('common.language')}
        data-testid="global-language-select"
        className={`bg-transparent font-semibold text-slate-800 dark:text-slate-100 outline-none cursor-pointer ${
          compact ? 'text-[11px]' : 'text-xs'
        }`}
      >
        {FLEDX_LANG_OPTIONS.map((opt) => (
          <option
            key={opt.code}
            value={opt.code}
            className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
          >
            {compact ? opt.shortLabel : `${opt.nativeLabel} (${opt.shortLabel})`}
          </option>
        ))}
      </select>
    </div>
  );
};
