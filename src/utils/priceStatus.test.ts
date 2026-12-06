import assert from 'node:assert/strict';
import test from 'node:test';
import type { PriceReport } from '../types';
import { getPriceStatus } from './priceStatus';

const now = new Date('2026-11-29T21:00:00.000Z');
const recentReports: PriceReport[] = [
  { id: 'one', itemId: 'item', storeId: 'store', price: 2, userId: 'user-a', timestamp: '2026-11-29T20:00:00.000Z' },
  { id: 'two', itemId: 'item', storeId: 'store', price: 2, userId: 'user-b', timestamp: '2026-11-29T20:30:00.000Z' },
];

test('confirms a price from two distinct users within the freshness window', () => {
  assert.equal(getPriceStatus('gas', recentReports, now), 'confirmed');
  assert.equal(getPriceStatus('groceries', recentReports.slice(0, 1), now), 'unconfirmed');
});

test('expires gas after 24 hours but keeps grocery prices fresh for seven days', () => {
  const olderReports = recentReports.map((report) => ({
    ...report,
    timestamp: '2026-11-28T18:00:00.000Z',
  }));
  assert.equal(getPriceStatus('gas', olderReports, now), 'outdated');
  assert.equal(getPriceStatus('groceries', olderReports, now), 'confirmed');
});
