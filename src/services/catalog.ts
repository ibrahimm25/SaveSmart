import groceryItems from '../data/items.json';
import priceReports from '../data/price-reports.json';
import servicePriceReports from '../data/service-price-reports.json';
import stores from '../data/stores.json';
import type { Category, Item, PriceReport, Store } from '../types';

const items = groceryItems as Item[];
const allReports = [...priceReports, ...servicePriceReports] as PriceReport[];
const allStores = stores as Store[];

export const categoryLabels: Record<Category, string> = {
  groceries: 'Groceries',
  gas: 'Gas',
  haircuts: 'Haircuts',
  food: 'Restaurants / Food',
};

export function getItems(): Item[] {
  return items;
}

export function getItemById(id: string): Item | undefined {
  return items.find((item) => item.id === id);
}

export function searchItems(query: string): Item[] {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return items.filter((item) => {
    const searchable = `${item.name} ${item.aliases?.join(' ') ?? ''}`.toLowerCase();
    return terms.every((term) => searchable.includes(term));
  });
}

export function getAutocompleteGroups(query: string): Array<{ category: Category; label: string; items: Item[] }> {
  const matches = searchItems(query);
  const order: Category[] = ['groceries', 'gas', 'haircuts', 'food'];
  return order.flatMap((category) => {
    const grouped = matches.filter((item) => item.category === category).slice(0, 5);
    return grouped.length ? [{ category, label: categoryLabels[category], items: grouped }] : [];
  });
}

export interface ItemOffer {
  store: Store;
  report: PriceReport;
}

export function getOffersForItem(itemId: string): ItemOffer[] {
  const byStore = new Map<string, PriceReport>();
  for (const report of allReports.filter((entry) => entry.itemId === itemId)) {
    const current = byStore.get(report.storeId);
    if (!current || Date.parse(report.timestamp) > Date.parse(current.timestamp)) {
      byStore.set(report.storeId, report);
    }
  }
  return [...byStore.values()]
    .map((report) => {
      const store = allStores.find((entry) => entry.id === report.storeId);
      return store ? { store, report } : undefined;
    })
    .filter((offer): offer is ItemOffer => offer !== undefined)
    .sort((a, b) => a.report.price - b.report.price);
}
