import type { WorkingInterval, WeeklyHours, Interval } from '@/types';
import { localToUtc } from './timezone';

export function toInterval(dateStr: string, wi: WorkingInterval, tz: string): Interval {
  const startMs = new Date(localToUtc(dateStr, wi.start, tz)).getTime();
  let endMs = new Date(localToUtc(dateStr, wi.end, tz)).getTime();
  if (endMs <= startMs) {
    const nextDay = new Date(`${dateStr}T12:00:00Z`);
    nextDay.setUTCDate(nextDay.getUTCDate() + 1);
    const nextDateStr = nextDay.toISOString().slice(0, 10);
    endMs = new Date(localToUtc(nextDateStr, wi.end, tz)).getTime();
  }
  return { startMs, endMs };
}

export function intervalsForDay(
  dateStr: string,
  dayOfWeek: string,
  weekly: WeeklyHours,
  tz: string
): Interval[] {
  const list = weekly[dayOfWeek] || [];
  return list.map((wi) => toInterval(dateStr, wi, tz));
}
