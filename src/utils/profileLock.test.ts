import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getProfileLockBlockMessage,
  isRiderProfileLocked,
  normalizeProfileLockFlag,
} from './profileLock.ts';

test('normalizeProfileLockFlag normalizes booleans and strings safely', () => {
  assert.equal(normalizeProfileLockFlag('TRUE'), 'TRUE');
  assert.equal(normalizeProfileLockFlag(' true '), 'TRUE');
  assert.equal(normalizeProfileLockFlag(true), 'TRUE');
  assert.equal(normalizeProfileLockFlag('FALSE'), 'FALSE');
  assert.equal(normalizeProfileLockFlag(''), 'FALSE');
  assert.equal(normalizeProfileLockFlag(undefined), 'FALSE');
  assert.equal(normalizeProfileLockFlag(null), 'FALSE');
  assert.equal(normalizeProfileLockFlag(false), 'FALSE');
});

test('isRiderProfileLocked treats missing or FALSE as unlocked and TRUE as locked', () => {
  assert.equal(isRiderProfileLocked(null), false);
  assert.equal(isRiderProfileLocked(undefined), false);
  assert.equal(isRiderProfileLocked({ RiderID: 'R001' }), false);
  assert.equal(isRiderProfileLocked({ RiderID: 'R001', ProfileLocked: 'FALSE' }), false);
  assert.equal(isRiderProfileLocked({ RiderID: 'R001', ProfileLocked: '' }), false);
  assert.equal(isRiderProfileLocked({ RiderID: 'R001', ProfileLocked: 'TRUE' }), true);
  assert.equal(isRiderProfileLocked({ RiderID: 'R001', ProfileLocked: 'true' }), true);
});

test('getProfileLockBlockMessage returns clear non-empty Admin contact instructions', () => {
  const profileMsg = getProfileLockBlockMessage('profile');
  const photoMsg = getProfileLockBlockMessage('photo');
  assert.ok(profileMsg.toLowerCase().includes('locked'));
  assert.ok(profileMsg.toLowerCase().includes('admin'));
  assert.ok(photoMsg.toLowerCase().includes('locked'));
  assert.ok(photoMsg.toLowerCase().includes('admin'));
});
