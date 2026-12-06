import assert from 'node:assert/strict';
import test from 'node:test';
import { getAutocompleteGroups, getItems, getOffersForItem, searchItems } from './catalog';

test('autocomplete groups matching essentials across grocery, gas, haircuts, and food', () => {
  const grouped = getAutocompleteGroups('egg');
  assert.equal(grouped[0]?.label, 'Groceries');
  assert.equal(grouped[0]?.items[0]?.name, 'Eggs');
  assert.equal(getAutocompleteGroups('regular')[0]?.label, 'Gas');
  assert.equal(getAutocompleteGroups('men haircut')[0]?.label, 'Haircuts');
  assert.equal(getAutocompleteGroups('taco')[0]?.label, 'Restaurants / Food');
});

test('Austin mock catalog includes at least 15 salon and 15 prepared-food prices', () => {
  const items = getItems();
  const salonPriceCount = items
    .filter((item) => item.category === 'haircuts')
    .reduce((count, item) => count + getOffersForItem(item.id).length, 0);
  const foodPriceCount = items
    .filter((item) => item.category === 'food')
    .reduce((count, item) => count + getOffersForItem(item.id).length, 0);

  assert.ok(salonPriceCount >= 15, `Expected at least 15 salon prices, got ${salonPriceCount}`);
  assert.ok(foodPriceCount >= 15, `Expected at least 15 prepared-food prices, got ${foodPriceCount}`);
});

test('search aliases find matching catalog items', () => {
  assert.equal(searchItems('diesel')[0]?.id, 'gas-diesel');
  assert.equal(searchItems('kids haircut')[0]?.id, 'hair-kids');
});
