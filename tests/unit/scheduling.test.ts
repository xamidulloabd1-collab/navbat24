import { describe, it, expect } from 'vitest';
import { overlaps, intersect, subtract, merge, fitsInside } from '@/lib/scheduling/intervals';
import { generateSlots } from '@/lib/scheduling/slot-generator';
import { canTransition } from '@/lib/appointments/state-machine';
import type {
  Appointment,
  Employee,
  Service,
  Break,
  TimeOff,
  WeeklyHours,
} from '@/types';

// ============ HELPERS ============
const utc = (iso: string) => new Date(iso).getTime();

const monWeekly = (start: string, end: string): WeeklyHours => ({
  monday: [{ start, end }],
  tuesday: [],
  wednesday: [],
  thursday: [],
  friday: [],
  saturday: [],
  sunday: [],
});

function makeEmployee(id: string, schedule: WeeklyHours): Employee {
  return {
    id,
    workspaceId: 'ws1',
    displayName: id,
    branchIds: ['b1'],
    serviceIds: ['s1'],
    schedule,
    color: '#000',
    bookingEnabled: true,
    active: true,
    createdAt: new Date().toISOString(),
  };
}

function makeService(overrides: Partial<Service> = {}): Service {
  return {
    id: 's1',
    workspaceId: 'ws1',
    name: 'Service 1',
    durationMinutes: 60,
    prepBuffer: 0,
    cleanupBuffer: 0,
    basePrice: 100,
    currency: 'UZS',
    assignedEmployeeIds: ['e1'],
    availableBranchIds: ['b1'],
    bookingEnabled: true,
    walkInEnabled: true,
    active: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  };
}

function makeAppointment(
  id: string,
  employeeId: string,
  startIso: string,
  endIso: string,
  status: Appointment['status'] = 'confirmed',
  prepBuffer = 0,
  cleanupBuffer = 0
): Appointment {
  return {
    id,
    workspaceId: 'ws1',
    appointmentNumber: `N24-${id}`,
    branchId: 'b1',
    customerId: 'c1',
    employeeId,
    serviceId: 's1',
    startAt: startIso,
    endAt: endIso,
    durationSnapshot: (utc(endIso) - utc(startIso)) / 60000,
    prepBufferSnapshot: prepBuffer,
    cleanupBufferSnapshot: cleanupBuffer,
    quotedPriceSnapshot: 100,
    currency: 'UZS',
    bookingSource: 'staff',
    status,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

// ============ INTERVAL TESTS ============
describe('Interval arithmetic', () => {
  it('should NOT overlap adjacent intervals [09:00,10:00) and [10:00,11:00)', () => {
    const a = { startMs: utc('2026-03-02T09:00:00Z'), endMs: utc('2026-03-02T10:00:00Z') };
    const b = { startMs: utc('2026-03-02T10:00:00Z'), endMs: utc('2026-03-02T11:00:00Z') };
    expect(overlaps(a, b)).toBe(false);
  });

  it('should detect overlap for [09:00,10:00) and [09:30,10:30)', () => {
    const a = { startMs: utc('2026-03-02T09:00:00Z'), endMs: utc('2026-03-02T10:00:00Z') };
    const b = { startMs: utc('2026-03-02T09:30:00Z'), endMs: utc('2026-03-02T10:30:00Z') };
    expect(overlaps(a, b)).toBe(true);
  });

  it('subtract should split correctly', () => {
    const a = { startMs: 0, endMs: 100 };
    const b = { startMs: 30, endMs: 60 };
    const result = subtract(a, b);
    expect(result).toHaveLength(2);
    expect(result[0]).toEqual({ startMs: 0, endMs: 30 });
    expect(result[1]).toEqual({ startMs: 60, endMs: 100 });
  });

  it('merge should combine adjacent intervals', () => {
    const list = [
      { startMs: 0, endMs: 10 },
      { startMs: 10, endMs: 20 },
      { startMs: 30, endMs: 40 },
    ];
    const merged = merge(list);
    expect(merged).toEqual([
      { startMs: 0, endMs: 20 },
      { startMs: 30, endMs: 40 },
    ]);
  });

  it('fitsInside should return false when partially outside', () => {
    const container = { startMs: 0, endMs: 100 };
    expect(fitsInside({ startMs: 10, endMs: 90 }, [container])).toBe(true);
    expect(fitsInside({ startMs: -10, endMs: 50 }, [container])).toBe(false);
    expect(fitsInside({ startMs: 50, endMs: 110 }, [container])).toBe(false);
  });
});

// ============ SLOT GENERATOR TESTS ============
describe('Slot generator — acceptance tests from spec', () => {
  const tz = 'UTC'; // use UTC in tests for determinism
  const date = '2026-03-02'; // a Monday
  const branchWeekly = monWeekly('00:00', '23:59');

  it('TEST CASE 1: adjacent appointments are accepted', () => {
    const employee = makeEmployee('e1', monWeekly('09:00', '18:00'));
    const service = makeService({ durationMinutes: 60 });
    const existing = [
      makeAppointment('a1', 'e1', '2026-03-02T09:00:00Z', '2026-03-02T10:00:00Z'),
    ];
    const slots = generateSlots({
      date,
      tz,
      branchWorkingHours: branchWeekly,
      employees: [employee],
      service,
      existingAppointments: existing,
      breaks: [],
      timeOffs: [],
      bookingIntervalMinutes: 30,
      nowMs: utc('2026-03-01T00:00:00Z'),
      minNoticeMinutes: 0,
      maxAdvanceDays: 365,
    });
    const startTimes = slots.map((s) => s.startAt);
    expect(startTimes).toContain('2026-03-02T10:00:00.000Z'); // adjacent accepted
    expect(startTimes).not.toContain('2026-03-02T09:30:00.000Z'); // overlap rejected
  });

  it('TEST CASE 2: overlapping appointment is rejected', () => {
    const employee = makeEmployee('e1', monWeekly('09:00', '18:00'));
    const service = makeService({ durationMinutes: 60 });
    const existing = [
      makeAppointment('a1', 'e1', '2026-03-02T09:00:00Z', '2026-03-02T10:00:00Z'),
    ];
    const slots = generateSlots({
      date, tz,
      branchWorkingHours: branchWeekly,
      employees: [employee],
      service,
      existingAppointments: existing,
      breaks: [], timeOffs: [],
      bookingIntervalMinutes: 30,
      nowMs: utc('2026-03-01T00:00:00Z'),
      minNoticeMinutes: 0,
      maxAdvanceDays: 365,
    });
    const starts = slots.map((s) => s.startAt);
    // 09:30-10:30 would overlap with 09:00-10:00
    expect(starts).not.toContain('2026-03-02T09:30:00.000Z');
  });

  it('TEST CASE 3: different employees are independent', () => {
    const e1 = makeEmployee('e1', monWeekly('09:00', '18:00'));
    const e2 = makeEmployee('e2', monWeekly('09:00', '18:00'));
    const service = makeService({ durationMinutes: 60 });
    const existing = [
      makeAppointment('a1', 'e1', '2026-03-02T09:00:00Z', '2026-03-02T10:00:00Z'),
    ];
    const slots = generateSlots({
      date, tz,
      branchWorkingHours: branchWeekly,
      employees: [e1, e2],
      service,
      existingAppointments: existing,
      breaks: [], timeOffs: [],
      bookingIntervalMinutes: 30,
      nowMs: utc('2026-03-01T00:00:00Z'),
      minNoticeMinutes: 0,
      maxAdvanceDays: 365,
    });
    // e2 should have 09:00 available
    expect(slots.some((s) => s.employeeId === 'e2' && s.startAt === '2026-03-02T09:00:00.000Z')).toBe(true);
    // e1 should NOT
    expect(slots.some((s) => s.employeeId === 'e1' && s.startAt === '2026-03-02T09:00:00.000Z')).toBe(false);
  });

  it('TEST CASE 5: break blocks availability', () => {
    const employee = makeEmployee('e1', monWeekly('09:00', '18:00'));
    const service = makeService({ durationMinutes: 60 });
    const breakRec: Break = {
      id: 'br1',
      employeeId: 'e1',
      dayOfWeek: 1, // Monday
      startTime: '13:00',
      endTime: '14:00',
      reason: 'Lunch',
      recurring: true,
      active: true,
    };
    const slots = generateSlots({
      date, tz,
      branchWorkingHours: branchWeekly,
      employees: [employee],
      service,
      existingAppointments: [],
      breaks: [breakRec],
      timeOffs: [],
      bookingIntervalMinutes: 30,
      nowMs: utc('2026-03-01T00:00:00Z'),
      minNoticeMinutes: 0,
      maxAdvanceDays: 365,
    });
    // 12:45-13:45 overlaps break → 12:45 not in 30-min intervals anyway
    // 13:00-14:00 should be blocked
    expect(slots.map((s) => s.startAt)).not.toContain('2026-03-02T13:00:00.000Z');
    expect(slots.map((s) => s.startAt)).not.toContain('2026-03-02T12:30:00.000Z'); // 12:30-13:30 overlaps break
  });

  it('TEST CASE 6: closing time is enforced', () => {
    const employee = makeEmployee('e1', monWeekly('09:00', '18:00'));
    const service = makeService({ durationMinutes: 60 });
    const slots = generateSlots({
      date, tz,
      branchWorkingHours: branchWeekly,
      employees: [employee],
      service,
      existingAppointments: [],
      breaks: [], timeOffs: [],
      bookingIntervalMinutes: 30,
      nowMs: utc('2026-03-01T00:00:00Z'),
      minNoticeMinutes: 0,
      maxAdvanceDays: 365,
    });
    const starts = slots.map((s) => s.startAt);
    expect(starts).not.toContain('2026-03-02T17:30:00.000Z'); // 17:30-18:30 exceeds closing
    expect(starts).toContain('2026-03-02T17:00:00.000Z'); // 17:00-18:00 OK
  });

  it('TEST CASE 7: cleanup buffer blocks adjacent slot', () => {
    const employee = makeEmployee('e1', monWeekly('09:00', '18:00'));
    const service = makeService({ durationMinutes: 60, cleanupBuffer: 15 });
    const existing = [
      makeAppointment('a1', 'e1', '2026-03-02T09:00:00Z', '2026-03-02T10:00:00Z', 'confirmed', 0, 15),
    ];
    const slots = generateSlots({
      date, tz,
      branchWorkingHours: branchWeekly,
      employees: [employee],
      service,
      existingAppointments: existing,
      breaks: [], timeOffs: [],
      bookingIntervalMinutes: 15,
      nowMs: utc('2026-03-01T00:00:00Z'),
      minNoticeMinutes: 0,
      maxAdvanceDays: 365,
    });
    const starts = slots.map((s) => s.startAt);
    // 10:00 start would put prep at 10:00 — but existing occupies until 10:15 (cleanup 15)
    expect(starts).not.toContain('2026-03-02T10:00:00.000Z');
    // 10:15 start should work (10:15 >= 10:15)
    expect(starts).toContain('2026-03-02T10:15:00.000Z');
  });

  it('TEST CASE 8: cancelled appointment does not block', () => {
    const employee = makeEmployee('e1', monWeekly('09:00', '18:00'));
    const service = makeService({ durationMinutes: 60 });
    const existing = [
      makeAppointment('a1', 'e1', '2026-03-02T09:00:00Z', '2026-03-02T10:00:00Z', 'cancelled'),
    ];
    const slots = generateSlots({
      date, tz,
      branchWorkingHours: branchWeekly,
      employees: [employee],
      service,
      existingAppointments: existing,
      breaks: [], timeOffs: [],
      bookingIntervalMinutes: 30,
      nowMs: utc('2026-03-01T00:00:00Z'),
      minNoticeMinutes: 0,
      maxAdvanceDays: 365,
    });
    expect(slots.map((s) => s.startAt)).toContain('2026-03-02T09:00:00.000Z');
  });

  it('TEST 96: full availability example', () => {
    const employee = makeEmployee('e1', monWeekly('09:00', '18:00'));
    const service = makeService({ durationMinutes: 60 });
    const lunch: Break = {
      id: 'br1', employeeId: 'e1', dayOfWeek: 1,
      startTime: '13:00', endTime: '14:00',
      reason: 'Lunch', recurring: true, active: true,
    };
    const existing = [
      makeAppointment('a1', 'e1', '2026-03-02T10:00:00Z', '2026-03-02T11:00:00Z'),
      makeAppointment('a2', 'e1', '2026-03-02T15:00:00Z', '2026-03-02T16:00:00Z'),
    ];
    const slots = generateSlots({
      date, tz,
      branchWorkingHours: branchWeekly,
      employees: [employee],
      service,
      existingAppointments: existing,
      breaks: [lunch],
      timeOffs: [],
      bookingIntervalMinutes: 30,
      nowMs: utc('2026-03-01T00:00:00Z'),
      minNoticeMinutes: 0,
      maxAdvanceDays: 365,
    });
    const starts = slots.map((s) => s.startAt);

    // Expected available (from spec):
    const expectedAvailable = [
      '2026-03-02T09:00:00.000Z',
      '2026-03-02T11:00:00.000Z',
      '2026-03-02T11:30:00.000Z',
      '2026-03-02T12:00:00.000Z',
      '2026-03-02T14:00:00.000Z',
      '2026-03-02T16:00:00.000Z',
      '2026-03-02T16:30:00.000Z',
      '2026-03-02T17:00:00.000Z',
    ];

    for (const exp of expectedAvailable) {
      expect(starts, `expected ${exp} to be available`).toContain(exp);
    }

    const expectedUnavailable = [
      '2026-03-02T09:30:00.000Z',
      '2026-03-02T10:00:00.000Z',
      '2026-03-02T12:30:00.000Z',
      '2026-03-02T13:00:00.000Z',
      '2026-03-02T14:30:00.000Z',
      '2026-03-02T15:00:00.000Z',
      '2026-03-02T17:30:00.000Z',
    ];
    for (const exp of expectedUnavailable) {
      expect(starts, `expected ${exp} to be unavailable`).not.toContain(exp);
    }
  });
});

// ============ STATE MACHINE TESTS ============
describe('Appointment state machine', () => {
  it('allows pending → confirmed', () => {
    expect(canTransition('pending', 'confirmed')).toBe(true);
  });
  it('allows confirmed → checked_in', () => {
    expect(canTransition('confirmed', 'checked_in')).toBe(true);
  });
  it('rejects completed → confirmed', () => {
    expect(canTransition('completed', 'confirmed')).toBe(false);
  });
  it('rejects cancelled → confirmed', () => {
    expect(canTransition('cancelled', 'confirmed')).toBe(false);
  });
  it('allows confirmed → no_show', () => {
    expect(canTransition('confirmed', 'no_show')).toBe(true);
  });
});
