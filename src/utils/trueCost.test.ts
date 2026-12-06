import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateTrueCost } from './trueCost';

test('includes item cost and round-trip fuel cost', () => {
  const result = calculateTrueCost({
    itemPrice: 3.19,
    quantity: 12,
    roundTripMiles: 8,
    gasPricePerGallon: 2.89,
    vehicleMpg: 28,
  });

  assert.equal(result.itemCost, 38.28);
  assert.equal(result.travelCost, 8 * (2.89 / 28));
  assert.equal(result.totalCost, result.itemCost + result.travelCost);
});

test('supports a gas purchase quantity and rejects invalid MPG', () => {
  const result = calculateTrueCost({
    itemPrice: 2.89,
    quantity: 10,
    roundTripMiles: 4,
    gasPricePerGallon: 2.89,
    vehicleMpg: 28,
  });

  assert.ok(Math.abs(result.itemCost - 28.9) < 1e-10);
  assert.throws(
    () => calculateTrueCost({
      itemPrice: 2.89,
      roundTripMiles: 4,
      gasPricePerGallon: 2.89,
      vehicleMpg: 0,
    }),
    RangeError,
  );
});
