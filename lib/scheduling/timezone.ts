import { formatInTimeZone, toZonedTime, fromZonedTime } from 'date-fns-tz';

export const DEFAULT_TZ = 'Asia/Tashkent';

export function localToUtc(dateStr: string, timeStr: string, tz: string = DEFAULT_TZ): string {
  const localIso = `${dateStr}T${timeStr}:00`;
  const utcDate = fromZonedTime(localIso, tz);
  return utcDate.toISOString();
}

export function utcToLocalDate(utcIso: string, tz: string = DEFAULT_TZ): string {
  return formatInTimeZone(new Date(utcIso), tz, 'yyyy-MM-dd');
}

export function utcToLocalTime(utcIso: string, tz: string = DEFAULT_TZ): string {
  return formatInTimeZone(new Date(utcIso), tz, 'HH:mm');
}

export function localDayOfWeek(dateStr: string, tz: string = DEFAULT_TZ): string {
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const d = fromZonedTime(`${dateStr}T12:00:00`, tz);
  const zoned = toZonedTime(d, tz);
  return days[zoned.getDay()];
}

export function localDayOfWeekNumber(dateStr: string, tz: string = DEFAULT_TZ): number {
  const d = fromZonedTime(`${dateStr}T12:00:00`, tz);
  return toZonedTime(d, tz).getDay();
}

export function addDays(dateStr: string, n: number): string {
  const d = new Date(`${dateStr}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
