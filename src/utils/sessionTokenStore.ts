export type FledxAuthScope = 'rider' | 'admin' | 'forms' | 'mechanic' | 'oil-mechanic';

const STORAGE_KEYS: Record<FledxAuthScope, string> = {
  rider: 'fledx_rider_session_token',
  admin: 'fledx_admin_session_token',
  forms: 'fledx_forms_session_token',
  mechanic: 'fledx_mech_token',
  'oil-mechanic': 'fledx_oil_mech_token',
};

const memoryTokens: Record<FledxAuthScope, string> = {
  rider: '',
  admin: '',
  forms: '',
  mechanic: '',
  'oil-mechanic': '',
};

export interface SimpleStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function getSafeStorage(kind: 'localStorage' | 'sessionStorage'): SimpleStorageLike | null {
  try {
    if (typeof window === 'undefined') return null;
    const s = window[kind];
    return s && typeof s.getItem === 'function' ? s : null;
  } catch {
    return null;
  }
}

export function readScopedToken(
  scope: FledxAuthScope,
  storages?: Array<SimpleStorageLike | null | undefined>
): string {
  if (memoryTokens[scope]) return memoryTokens[scope];
  if (scope === 'oil-mechanic') return '';
  const key = STORAGE_KEYS[scope];
  const targets = storages ?? [getSafeStorage('localStorage'), getSafeStorage('sessionStorage')];
  for (const store of targets) {
    if (!store) continue;
    try {
      const val = String(store.getItem(key) || '').trim();
      if (val) {
        memoryTokens[scope] = val;
        return val;
      }
    } catch {
      // Ignore blocked storage access
    }
  }
  return '';
}

export function writeScopedToken(
  scope: FledxAuthScope,
  token: string,
  storages?: Array<SimpleStorageLike | null | undefined>
): void {
  const clean = String(token || '').trim();
  memoryTokens[scope] = clean;
  if (scope === 'oil-mechanic') return;
  const key = STORAGE_KEYS[scope];
  const targets = storages ?? [getSafeStorage('localStorage'), getSafeStorage('sessionStorage')];
  for (const store of targets) {
    if (!store) continue;
    try {
      if (clean) store.setItem(key, clean);
      else store.removeItem(key);
    } catch {
      // Ignore blocked storage access; in-memory token remains active
    }
  }
}

export function clearMemoryTokensForTest(): void {
  memoryTokens.rider = '';
  memoryTokens.admin = '';
  memoryTokens.forms = '';
  memoryTokens.mechanic = '';
  memoryTokens['oil-mechanic'] = '';
}
