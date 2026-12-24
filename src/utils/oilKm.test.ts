import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_OIL_INTERVAL_LIMIT_KM,
  buildRiderLowKmErrorMessage,
  computeNextOilChangeKm,
  resolveDisplayedNextOilKm,
  resolveOilIntervalLimitKm,
  stripOldKmForRiderRules,
} from './oilKm.ts';

test('default oil interval limit is 1500 KM', () => {
  assert.equal(DEFAULT_OIL_INTERVAL_LIMIT_KM, 1500);
  assert.equal(resolveOilIntervalLimitKm(undefined), 1500);
  assert.equal(resolveOilIntervalLimitKm(''), 1500);
  assert.equal(resolveOilIntervalLimitKm(0), 1500);
  assert.equal(resolveOilIntervalLimitKm(-500), 1500);
  assert.equal(resolveOilIntervalLimitKm('1500'), 1500);
  assert.equal(resolveOilIntervalLimitKm(2000), 2000);
});

test('computeNextOilChangeKm adds 1500 KM limit to base KM', () => {
  assert.equal(computeNextOilChangeKm(12000), 13500);
  assert.equal(computeNextOilChangeKm('45250', 1500), 46750);
  assert.equal(computeNextOilChangeKm(0, 1500), 1500);
  assert.equal(computeNextOilChangeKm(-10, 1500), 1500);
});

test('resolveDisplayedNextOilKm prefers explicit value, else Actual KM, else Submitted KM + 1500', () => {
  assert.equal(resolveDisplayedNextOilKm({ Next_Oil_Change_KM: 18500, Submitted_Current_KM: 10000 }), 18500);
  assert.equal(resolveDisplayedNextOilKm({ NextServiceKM: 21500, Submitted_Current_KM: 10000 }), 21500);
  assert.equal(resolveDisplayedNextOilKm({ Actual_Service_KM: 14100, Submitted_Current_KM: 14000 }), 15600);
  assert.equal(resolveDisplayedNextOilKm({ Submitted_Current_KM: 14000 }), 15500);
  assert.equal(resolveDisplayedNextOilKm({ SubmittedKM: 9000, Oil_Interval_Limit_KM: 1500 }), 10500);
});

test('stripOldKmForRiderRules removes all Old KM fields while preserving limit and status flags', () => {
  const fullRules = {
    lastApprovedKm: 12345,
    lastApprovedDate: '2026-11-01',
    baselineSource: 'APPROVED_OIL',
    baselineNotes: 'Verified service OIL-123',
    oilIntervalKm: 1500,
    hasActiveRequest: false,
    allowDuplicateRequests: false,
    currency: 'AED',
  };
  const riderRules = stripOldKmForRiderRules(fullRules);
  assert.equal('lastApprovedKm' in riderRules, false);
  assert.equal('lastApprovedDate' in riderRules, false);
  assert.equal('baselineSource' in riderRules, false);
  assert.equal('baselineNotes' in riderRules, false);
  assert.equal(riderRules.oilIntervalKm, 1500);
  assert.equal(riderRules.hasActiveRequest, false);
  assert.equal(riderRules.currency, 'AED');
  // Original object must remain untouched for Admin/server validation
  assert.equal(fullRules.lastApprovedKm, 12345);
});

test('buildRiderLowKmErrorMessage does not leak any numeric Old KM reading', () => {
  const msg = buildRiderLowKmErrorMessage();
  assert.equal(/\d/.test(msg), false);
  assert.match(msg, /odometer/i);
});
