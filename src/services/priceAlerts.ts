import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Alert as PriceAlert, UserSettings } from '../types';
import { getItems } from './mockData';
import { getOffersForItem } from './offers';
import { loadAlerts, loadSettings } from './storage';
import { getRemainingDailyAlertSlots, isWithinQuietHours } from '../utils/alertRules';
import { requestLocalNotificationPermission, sendLocalNotification } from './notificationPlatform';

const NOTIFICATION_HISTORY_KEY = 'savesmart.notificationHistory.v1';

interface NotificationHistory {
  day: string;
  alertIds: string[];
}

function localDayKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function findMatchingAlerts(alerts: PriceAlert[], settings: UserSettings): Array<{ alert: PriceAlert; itemName: string }> {
  const items = getItems();
  return alerts.flatMap((alert) => {
    if (!alert.enabled) return [];
    const item = items.find((candidate) => candidate.id === alert.itemId);
    if (!item) return [];
    const matchingOffer = getOffersForItem(item.id, settings).find((offer) =>
      offer.status === 'confirmed' &&
      offer.price <= alert.targetPrice &&
      offer.distanceMiles <= Math.min(alert.radiusMiles, settings.radiusMiles),
    );
    return matchingOffer ? [{ alert, itemName: item.name }] : [];
  });
}

export async function requestPriceAlertPermission(): Promise<boolean> {
  return requestLocalNotificationPermission();
}

export async function checkPriceAlerts(now = new Date()): Promise<{ sent: number }> {
  const [alerts, settings, storedHistory] = await Promise.all([
    loadAlerts(),
    loadSettings(),
    AsyncStorage.getItem(NOTIFICATION_HISTORY_KEY),
  ]);
  if (isWithinQuietHours(now, settings.quietHoursStart, settings.quietHoursEnd)) return { sent: 0 };

  const parsedHistory = storedHistory ? JSON.parse(storedHistory) as NotificationHistory : null;
  const history: NotificationHistory = parsedHistory?.day === localDayKey(now)
    ? parsedHistory
    : { day: localDayKey(now), alertIds: [] };
  const remainingSlots = getRemainingDailyAlertSlots(settings.maxAlertsPerDay, history.alertIds.length);
  if (remainingSlots === 0) return { sent: 0 };

  const candidates = findMatchingAlerts(alerts, settings)
    .filter(({ alert }) => !history.alertIds.includes(alert.id))
    .slice(0, remainingSlots);
  let sent = 0;
  for (const { alert, itemName } of candidates) {
    const delivered = await sendLocalNotification('SaveSmart price alert', `${itemName} is at or below your target price nearby.`);
    if (delivered) {
      history.alertIds.push(alert.id);
      sent += 1;
    }
  }
  if (sent > 0) await AsyncStorage.setItem(NOTIFICATION_HISTORY_KEY, JSON.stringify(history));
  return { sent };
}
