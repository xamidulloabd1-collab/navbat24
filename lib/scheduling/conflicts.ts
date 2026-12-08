import type { Appointment, Break, TimeOff, Interval, Conflict } from '@/types';
import { overlaps, fitsInside } from './intervals';
import { localToUtc, localDayOfWeekNumber } from './timezone';

export function occupiedInterval(apt: Pick<Appointment,
  'startAt' | 'endAt' | 'prepBufferSnapshot' | 'cleanupBufferSnapshot'
>): Interval {
  const startMs = new Date(apt.startAt).getTime() - apt.prepBufferSnapshot * 60000;
  const endMs = new Date(apt.endAt).getTime() + apt.cleanupBufferSnapshot * 60000;
  return { startMs, endMs };
}

export function isBlocking(status: Appointment['status']): boolean {
  return status === 'pending' || status === 'confirmed' || status === 'checked_in' || status === 'in_service';
}

export function findEmployeeConflicts(
  candidate: Interval, existing: Appointment[], employeeId: string, excludeId?: string
): Conflict[] {
  const conflicts: Conflict[] = [];
  for (const apt of existing) {
    if (apt.employeeId !== employeeId) continue;
    if (apt.id === excludeId) continue;
    if (!isBlocking(apt.status)) continue;
    if (overlaps(candidate, occupiedInterval(apt))) {
      conflicts.push({ type: 'overlap', message: `Conflict with ${apt.appointmentNumber}`, conflictingId: apt.id });
    }
  }
  return conflicts;
}

export function findBreakConflicts(
  candidate: Interval, breaks: Break[], employeeId: string, dateStr: string, tz: string
): Conflict[] {
  const conflicts: Conflict[] = [];
  const dow = localDayOfWeekNumber(dateStr, tz);
  for (const b of breaks) {
    if (b.employeeId !== employeeId || !b.active) continue;
    const matches = b.recurring ? b.dayOfWeek === dow : b.date === dateStr;
    if (!matches) continue;
    const breakInterval: Interval = {
      startMs: new Date(localToUtc(dateStr, b.startTime, tz)).getTime(),
      endMs: new Date(localToUtc(dateStr, b.endTime, tz)).getTime(),
    };
    if (overlaps(candidate, breakInterval)) {
      conflicts.push({ type: 'break', message: `On break: ${b.reason}`, conflictingId: b.id });
    }
  }
  return conflicts;
}

export function findTimeOffConflicts(
  candidate: Interval, timeOffs: TimeOff[], employeeId: string
): Conflict[] {
  const conflicts: Conflict[] = [];
  for (const t of timeOffs) {
    if (t.employeeId !== employeeId || t.status !== 'approved') continue;
    const toInterval: Interval = {
      startMs: new Date(t.startAt).getTime(),
      endMs: new Date(t.endAt).getTime(),
    };
    if (overlaps(candidate, toInterval)) {
      conflicts.push({ type: 'time_off', message: `On ${t.type}`, conflictingId: t.id });
    }
  }
  return conflicts;
}

export function findWorkingHoursConflict(
  candidate: Interval, workingIntervals: Interval[]
): Conflict | null {
  if (workingIntervals.length === 0) {
    return { type: 'outside_hours', message: 'No working hours for this day' };
  }
  if (!fitsInside(candidate, workingIntervals)) {
    return { type: 'outside_hours', message: 'Outside working hours' };
  }
  return null;
}

export function findPolicyConflicts(
  candidateStartMs: number, nowMs: number, minNoticeMinutes: number, maxAdvanceDays: number
): Conflict[] {
  const conflicts: Conflict[] = [];
  if (candidateStartMs < nowMs + minNoticeMinutes * 60000) {
    conflicts.push({ type: 'notice', message: `Requires ${minNoticeMinutes} min notice` });
  }
  if (candidateStartMs > nowMs + maxAdvanceDays * 86400_000) {
    conflicts.push({ type: 'horizon', message: `Max ${maxAdvanceDays} days ahead` });
  }
  return conflicts;
}
