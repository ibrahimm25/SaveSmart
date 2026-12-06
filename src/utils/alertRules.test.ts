import assert from 'node:assert/strict';
import test from 'node:test';
import { getRemainingDailyAlertSlots, isWithinQuietHours } from './alertRules';

test('handles quiet hours that cross midnight', () => {
  assert.equal(isWithinQuietHours(new Date(2026, 0, 1, 23, 0), '22:00', '07:00'), true);
  assert.equal(isWithinQuietHours(new Date(2026, 0, 1, 6, 59), '22:00', '07:00'), true);
  assert.equal(isWithinQuietHours(new Date(2026, 0, 1, 12, 0), '22:00', '07:00'), false);
});

test('caps daily alerts at three even if the setting is higher', () => {
  assert.equal(getRemainingDailyAlertSlots(9, 1), 2);
  assert.equal(getRemainingDailyAlertSlots(2, 1), 1);
  assert.equal(getRemainingDailyAlertSlots(2, 2), 0);
});
