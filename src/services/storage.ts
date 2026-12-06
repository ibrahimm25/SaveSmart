import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Alert, Budget, UserSettings } from '../types';
import { getInitialAlerts, getInitialSettings } from './mockData';
import initialBudget from '../data/budget.json';

const ALERTS_KEY = 'savesmart.alerts.v1';
const SETTINGS_KEY = 'savesmart.settings.v1';
const BUDGET_KEY = 'savesmart.budget.v1';

export async function loadAlerts(): Promise<Alert[]> {
  const stored = await AsyncStorage.getItem(ALERTS_KEY);
  return stored ? (JSON.parse(stored) as Alert[]) : getInitialAlerts();
}

export async function saveAlerts(alerts: Alert[]): Promise<void> {
  await AsyncStorage.setItem(ALERTS_KEY, JSON.stringify(alerts));
}

export async function loadSettings(): Promise<UserSettings> {
  const stored = await AsyncStorage.getItem(SETTINGS_KEY);
  return stored ? { ...getInitialSettings(), ...JSON.parse(stored) } : getInitialSettings();
}

export async function saveSettings(settings: UserSettings): Promise<void> {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export async function loadBudget(): Promise<Budget> {
  const stored = await AsyncStorage.getItem(BUDGET_KEY);
  return stored ? { ...initialBudget, ...JSON.parse(stored) } : { ...initialBudget };
}

export async function saveBudget(budget: Budget): Promise<void> {
  await AsyncStorage.setItem(BUDGET_KEY, JSON.stringify(budget));
}
