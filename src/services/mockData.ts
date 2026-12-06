import itemData from '../data/items.json';
import priceReportData from '../data/price-reports.json';
import storeData from '../data/stores.json';
import alertData from '../data/alerts.json';
import settingsData from '../data/user-settings.json';
import type { Alert, Item, PriceReport, Store, UserSettings } from '../types';

const items = itemData as Item[];
const stores = storeData as Store[];
let reports = priceReportData as PriceReport[];
const initialAlerts = alertData as Alert[];
const initialSettings = settingsData as UserSettings;

export function getItems(): Item[] {
  return [...items];
}

export function getStores(): Store[] {
  return [...stores];
}

export function getPriceReports(): PriceReport[] {
  return [...reports];
}

export function addPriceReport(report: PriceReport): void {
  reports = [report, ...reports];
}

export function getInitialAlerts(): Alert[] {
  return [...initialAlerts];
}

export function getInitialSettings(): UserSettings {
  return { ...initialSettings };
}
