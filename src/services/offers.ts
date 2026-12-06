import type { Category, Item, PriceReport, Store, UserSettings } from '../types';
import { getItems, getPriceReports, getStores } from './mockData';
import { getPriceStatus, type PriceStatus } from '../utils/priceStatus';
import { calculateTrueCost } from '../utils/trueCost';

export interface StoreOffer {
  item: Item;
  store: Store;
  price: number;
  status: PriceStatus;
  confirmationCount: number;
  lastReportedAt: string;
  distanceMiles: number;
  trueCost: number;
}

const CITY_CENTER = { lat: 30.2672, lng: -97.7431 };

function milesBetween(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const radians = (degrees: number) => degrees * (Math.PI / 180);
  const latitudeDelta = radians(b.lat - a.lat);
  const longitudeDelta = radians(b.lng - a.lng);
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(radians(a.lat)) * Math.cos(radians(b.lat)) * Math.sin(longitudeDelta / 2) ** 2;
  return 3958.8 * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

export function getOffersForItem(itemId: string, settings: UserSettings): StoreOffer[] {
  const item = getItems().find((candidate) => candidate.id === itemId);
  if (!item) return [];

  const stores = getStores();
  const allReports = getPriceReports();
  const reports = allReports.filter((report) => report.itemId === itemId);
  const currentGasPrice = allReports
    .filter((report) => report.itemId === 'gas-regular' && Date.now() - Date.parse(report.timestamp) <= 24 * 60 * 60 * 1000)
    .reduce((lowest, report) => Math.min(lowest, report.price), 2.89);
  const offers: StoreOffer[] = [];

  for (const store of stores.filter((candidate) => candidate.category === item.category)) {
    const storeReports = reports.filter((report) => report.storeId === store.id);
    const reportsByPrice = new Map<number, PriceReport[]>();
    for (const report of storeReports) {
      const key = Math.round(report.price * 100) / 100;
      reportsByPrice.set(key, [...(reportsByPrice.get(key) ?? []), report]);
    }

    const newestPriceGroup = [...reportsByPrice.entries()]
      .sort((a, b) => Math.max(...b[1].map((r) => Date.parse(r.timestamp))) - Math.max(...a[1].map((r) => Date.parse(r.timestamp))))[0];
    if (!newestPriceGroup) continue;

    const [price, priceReports] = newestPriceGroup;
    const lastReportedAt = priceReports.reduce(
      (latest, report) => (Date.parse(report.timestamp) > Date.parse(latest) ? report.timestamp : latest),
      priceReports[0].timestamp,
    );
    const distanceMiles = milesBetween(CITY_CENTER, store);
    const cost = calculateTrueCost({
      itemPrice: price,
      quantity: item.category === 'gas' ? 10 : 1,
      roundTripMiles: distanceMiles * 2,
      gasPricePerGallon: item.category === 'gas' ? price : currentGasPrice,
      vehicleMpg: settings.mpg,
    });

    offers.push({
      item,
      store,
      price,
      status: getPriceStatus(item.category, priceReports),
      confirmationCount: new Set(priceReports
        .filter((report) => Date.now() - Date.parse(report.timestamp) <= 48 * 60 * 60 * 1000)
        .map((report) => report.userId)).size,
      lastReportedAt,
      distanceMiles,
      trueCost: cost.totalCost,
    });
  }
  return offers;
}

export function getItemsWithOffers(category?: Category): Item[] {
  const itemIds = new Set(getPriceReports().map((report) => report.itemId));
  return getItems().filter((item) => itemIds.has(item.id) && (!category || item.category === category));
}

export function formatDistance(miles: number): string {
  return `${miles.toFixed(1)} mi`;
}

export function formatPrice(price: number): string {
  return `$${price.toFixed(2)}`;
}

export function formatLastReported(timestamp: string): string {
  const date = new Date(timestamp);
  if (!Number.isFinite(date.getTime())) return 'Time unavailable';
  return `Updated ${date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
}
