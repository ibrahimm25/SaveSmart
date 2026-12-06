export function isValidClockTime(value: string): boolean {
  return /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export function isWithinQuietHours(now: Date, quietHoursStart: string, quietHoursEnd: string): boolean {
  if (!isValidClockTime(quietHoursStart) || !isValidClockTime(quietHoursEnd)) {
    throw new RangeError('Quiet hours must use 24-hour HH:MM time.');
  }
  const [startHour, startMinute] = quietHoursStart.split(':').map(Number);
  const [endHour, endMinute] = quietHoursEnd.split(':').map(Number);
  const start = startHour * 60 + startMinute;
  const end = endHour * 60 + endMinute;
  const current = now.getHours() * 60 + now.getMinutes();

  if (start === end) return true;
  // A quiet-hours range that crosses midnight spans the end and start of the day.
  return start < end ? current >= start && current < end : current >= start || current < end;
}

export function getRemainingDailyAlertSlots(maxAlertsPerDay: number, alreadySent: number): number {
  return Math.max(0, Math.min(3, Math.floor(maxAlertsPerDay)) - alreadySent);
}
