import type {
  Appointment, AvailableSlot, Break, Employee, Service, TimeOff, Interval, WeeklyHours,
} from '@/types';
import { subtractAll, merge } from './intervals';
import { intervalsForDay } from './working-hours';
import { localDayOfWeek, localToUtc } from './timezone';

export interface GenerateSlotsInput {
  date: string;
  tz: string;
  branchWorkingHours: WeeklyHours;
  employees: Employee[];
  service: Service;
  existingAppointments: Appointment[];
  breaks: Break[];
  timeOffs: TimeOff[];
  bookingIntervalMinutes: number;
  nowMs: number;
  minNoticeMinutes: number;
  maxAdvanceDays: number;
  employeeIdFilter?: string;
}

export function generateSlots(input: GenerateSlotsInput): AvailableSlot[] {
  const {
    date, tz, branchWorkingHours, employees, service, existingAppointments,
    breaks, timeOffs, bookingIntervalMinutes, nowMs, minNoticeMinutes,
    maxAdvanceDays, employeeIdFilter,
  } = input;

  const dow = localDayOfWeek(date, tz);
  const branchIntervals = intervalsForDay(date, dow, branchWorkingHours, tz);
  if (branchIntervals.length === 0) return [];

  const eligibleEmployees = employees.filter((e) => {
    if (!e.active || !e.bookingEnabled) return false;
    if (!e.serviceIds.includes(service.id)) return false;
    if (employeeIdFilter && e.id !== employeeIdFilter) return false;
    return true;
  });
  if (eligibleEmployees.length === 0) return [];

  const totalMs = (service.prepBuffer + service.durationMinutes + service.cleanupBuffer) * 60000;
  const minStartMs = nowMs + minNoticeMinutes * 60000;
  const maxStartMs = nowMs + maxAdvanceDays * 86400_000;

  const slots: AvailableSlot[] = [];
  const dowNum = new Date(`${date}T12:00:00Z`).getUTCDay();

  for (const employee of eligibleEmployees) {
    const empIntervals = intervalsForDay(date, dow, employee.schedule, tz);
    if (empIntervals.length === 0) continue;

    let working: Interval[] = [];
    for (const ei of empIntervals) {
      for (const bi of branchIntervals) {
        const s = Math.max(ei.startMs, bi.startMs);
        const e = Math.min(ei.endMs, bi.endMs);
        if (s < e) working.push({ startMs: s, endMs: e });
      }
    }
    working = merge(working);
    if (working.length === 0) continue;

    // Breaks
    const dayBreaks: Interval[] = [];
    for (const b of breaks) {
      if (b.employeeId !== employee.id || !b.active) continue;
      const matches = b.recurring ? b.dayOfWeek === dowNum : b.date === date;
      if (!matches) continue;
      dayBreaks.push({
        startMs: new Date(localToUtc(date, b.startTime, tz)).getTime(),
        endMs: new Date(localToUtc(date, b.endTime, tz)).getTime(),
      });
    }
    working = subtractAll(working, dayBreaks);

    // Time off
    const dayTimeOffs: Interval[] = [];
    for (const t of timeOffs) {
      if (t.employeeId !== employee.id || t.status !== 'approved') continue;
      dayTimeOffs.push({
        startMs: new Date(t.startAt).getTime(),
        endMs: new Date(t.endAt).getTime(),
      });
    }
    working = subtractAll(working, dayTimeOffs);

    // Existing appointments
    const empAppts = existingAppointments.filter(
      (a) => a.employeeId === employee.id &&
        (a.status === 'pending' || a.status === 'confirmed' || a.status === 'checked_in' || a.status === 'in_service')
    );
    const occupied = empAppts.map((a) => ({
      startMs: new Date(a.startAt).getTime() - a.prepBufferSnapshot * 60000,
      endMs: new Date(a.endAt).getTime() + a.cleanupBufferSnapshot * 60000,
    }));
    working = subtractAll(working, occupied);

    // Generate candidates
    const step = bookingIntervalMinutes * 60000;
    for (const block of working) {
      const blockStart = Math.ceil(block.startMs / step) * step;
      for (let start = blockStart; start + totalMs <= block.endMs; start += step) {
        if (start < minStartMs) continue;
        if (start > maxStartMs) continue;
        slots.push({
          startAt: new Date(start).toISOString(),
          endAt: new Date(start + totalMs).toISOString(),
          employeeId: employee.id,
          branchId: '',
          serviceId: service.id,
        });
      }
    }
  }

  const seen = new Set<string>();
  const unique: AvailableSlot[] = [];
  for (const s of slots) {
    const key = `${s.employeeId}|${s.startAt}`;
    if (!seen.has(key)) { seen.add(key); unique.push(s); }
  }
  unique.sort((a, b) => a.startAt.localeCompare(b.startAt));
  return unique;
}
