import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clearMemoryTokensForTest,
  readScopedToken,
  writeScopedToken,
  type SimpleStorageLike,
} from './sessionTokenStore.ts';

function createBrokenStorage(): SimpleStorageLike {
  return {
    getItem() {
      throw new Error('SecurityError: storage blocked');
    },
    setItem() {
      throw new Error('SecurityError: storage blocked');
    },
    removeItem() {
      throw new Error('SecurityError: storage blocked');
    },
  };
}

function createMemoryBackedStorage(): SimpleStorageLike {
  const map = new Map<string, string>();
  return {
    getItem(k) {
      return map.get(k) ?? null;
    },
    setItem(k, v) {
      map.set(k, v);
    },
    removeItem(k) {
      map.delete(k);
    },
  };
}

test('writeScopedToken and readScopedToken survive blocked localStorage via memory fallback', () => {
  clearMemoryTokensForTest();
  const broken = createBrokenStorage();
  writeScopedToken('admin', 'adm-tok-123', [broken, broken]);
  assert.equal(readScopedToken('admin', [broken, broken]), 'adm-tok-123');
  writeScopedToken('admin', '', [broken, broken]);
  assert.equal(readScopedToken('admin', [broken, broken]), '');
});

test('readScopedToken falls back from localStorage to sessionStorage when memory is empty', () => {
  clearMemoryTokensForTest();
  const brokenLocal = createBrokenStorage();
  const session = createMemoryBackedStorage();
  session.setItem('fledx_admin_session_token', 'adm-sess-456');
  assert.equal(readScopedToken('admin', [brokenLocal, session]), 'adm-sess-456');
});

test('writeScopedToken clears token across all storages on logout', () => {
  clearMemoryTokensForTest();
  const local = createMemoryBackedStorage();
  const session = createMemoryBackedStorage();
  writeScopedToken('admin', 'tok-abc', [local, session]);
  assert.equal(local.getItem('fledx_admin_session_token'), 'tok-abc');
  assert.equal(session.getItem('fledx_admin_session_token'), 'tok-abc');
  writeScopedToken('admin', '', [local, session]);
  assert.equal(readScopedToken('admin', [local, session]), '');
  assert.equal(local.getItem('fledx_admin_session_token'), null);
  assert.equal(session.getItem('fledx_admin_session_token'), null);
});

test('clearing admin token does not clear rider, mechanic, or forms tokens', () => {
  clearMemoryTokensForTest();
  const local = createMemoryBackedStorage();
  const session = createMemoryBackedStorage();
  writeScopedToken('admin', 'adm-1', [local, session]);
  writeScopedToken('forms', 'frm-1', [local, session]);
  writeScopedToken('rider', 'rdr-1', [local, session]);
  writeScopedToken('mechanic', 'mch-1', [local, session]);

  writeScopedToken('admin', '', [local, session]);

  assert.equal(readScopedToken('admin', [local, session]), '');
  assert.equal(readScopedToken('forms', [local, session]), 'frm-1');
  assert.equal(readScopedToken('rider', [local, session]), 'rdr-1');
  assert.equal(readScopedToken('mechanic', [local, session]), 'mch-1');
});
