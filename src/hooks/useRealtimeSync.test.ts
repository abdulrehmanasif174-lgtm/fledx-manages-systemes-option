import test from 'node:test';
import assert from 'node:assert/strict';
import { shouldApplyRealtimeServerEvent } from './useRealtimeSync.ts';

test('local client BroadcastChannel mutation always triggers refresh without poisoning server version cursor', () => {
  const result = shouldApplyRealtimeServerEvent(
    { source: 'local-client', version: Date.now() },
    { bootId: 'boot_a', version: 5 }
  );
  assert.equal(result.apply, true);
  assert.equal(result.nextBootId, 'boot_a');
  assert.equal(result.nextVersion, 5);
});

test('server events advance monotonic version and ignore duplicate or older versions', () => {
  const fresh = shouldApplyRealtimeServerEvent(
    { source: 'server', bootId: 'boot_a', version: 6 },
    { bootId: 'boot_a', version: 5 }
  );
  assert.deepEqual(fresh, { apply: true, nextBootId: 'boot_a', nextVersion: 6 });

  const duplicate = shouldApplyRealtimeServerEvent(
    { source: 'server', bootId: 'boot_a', version: 6 },
    { bootId: 'boot_a', version: 6 }
  );
  assert.deepEqual(duplicate, { apply: false, nextBootId: 'boot_a', nextVersion: 6 });

  const stale = shouldApplyRealtimeServerEvent(
    { source: 'server', bootId: 'boot_a', version: 4 },
    { bootId: 'boot_a', version: 6 }
  );
  assert.deepEqual(stale, { apply: false, nextBootId: 'boot_a', nextVersion: 6 });
});

test('server restart (new bootId) resets cursor and triggers refresh even if version restarts at 1', () => {
  const restarted = shouldApplyRealtimeServerEvent(
    { source: 'server', bootId: 'boot_b', version: 1 },
    { bootId: 'boot_a', version: 42 }
  );
  assert.deepEqual(restarted, { apply: true, nextBootId: 'boot_b', nextVersion: 1 });
});
