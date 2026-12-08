// ============ ENUMS ============
export type AppointmentStatus =
  | 'pending'
  | 'confirmed'
  | 'checked_in'
  | 'in_service'
  | 'completed'
  | 'cancelled'
  | 'no_show';

export type QueueTicketStatus =
  | 'waiting'
  | 'called'
  | 'in_service'
  | 'completed'
  | 'skipped'
  | 'cancelled';

export type BookingSource = 'staff' | 'booking_page' | 'walk_in' | 'qr_demo' | 'import';
export type CounterStatus = 'available' | 'calling' | 'busy' | 'paused' | 'closed';
export type PaymentMethod = 'cash' | 'card' | 'bank_transfer' | 'other';
export type PaymentStatus = 'unpaid' | 'partial' | 'paid' | 'refunded';

// ============ CORE MODELS ============
export interface Workspace {
  id: string;
  name: string;
  currency: string;
  timezone: string;
  locale: string;
  active: boolean;
  createdAt: string;
}

export interface WorkingInterval {
  start: string; // "09:00"
  end: string;   // "18:00"
  branchId?: string;
}

export interface WeeklyHours {
  [day: string]: WorkingInterval[]; // monday..sunday
}

export interface Branch {
  id: string;
  workspaceId: string;
  name: string;
  code: string;
  address?: string;
  phone?: string;
  timezone: string;
  workingHours: WeeklyHours;
  active: boolean;
  createdAt: string;
}

export interface ServiceCategory {
  id: string;
  workspaceId: string;
  name: string;
  description?: string;
  color: string;
  active: boolean;
  displayOrder: number;
}

export interface Service {
  id: string;
  workspaceId: string;
  name: string;
  categoryId?: string;
  description?: string;
  durationMinutes: number;
  prepBuffer: number;
  cleanupBuffer: number;
  basePrice: number;
  currency: string;
  assignedEmployeeIds: string[];
  availableBranchIds: string[];
  bookingEnabled: boolean;
  walkInEnabled: boolean;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Employee {
  id: string;
  workspaceId: string;
  displayName: string;
  position?: string;
  branchIds: string[];
  serviceIds: string[];
  schedule: WeeklyHours;
  color: string;
  bookingEnabled: boolean;
  active: boolean;
  createdAt: string;
}

export interface Break {
  id: string;
  employeeId: string;
  dayOfWeek?: number; // 0=Sun..6=Sat
  startTime: string;  // "13:00"
  endTime: string;    // "14:00"
  reason: string;
  recurring: boolean;
  date?: string;      // for one-time
  active: boolean;
}

export interface TimeOff {
  id: string;
  employeeId: string;
  startAt: string; // ISO
  endAt: string;
  type: string;
  status: 'approved' | 'pending';
  note?: string;
}

export interface Customer {
  id: string;
  workspaceId: string;
  displayName: string;
  phone?: string;
  email?: string;
  preferredLanguage: string;
  tags: string[];
  notes?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Appointment {
  id: string;
  workspaceId: string;
  appointmentNumber: string;
  branchId: string;
  customerId: string;
  employeeId: string;
  serviceId: string;
  startAt: string; // ISO UTC
  endAt: string;
  durationSnapshot: number;
  prepBufferSnapshot: number;
  cleanupBufferSnapshot: number;
  quotedPriceSnapshot: number;
  currency: string;
  bookingSource: BookingSource;
  status: AppointmentStatus;
  customerNote?: string;
  internalNote?: string;
  cancellationReason?: string;
  checkInAt?: string;
  serviceStartAt?: string;
  serviceCompleteAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface QueueTicket {
  id: string;
  workspaceId: string;
  branchId: string;
  ticketNumber: string;
  customerId?: string;
  serviceId?: string;
  counterId?: string;
  employeeId?: string;
  appointmentId?: string;
  status: QueueTicketStatus;
  priority: number;
  createdAt: string;
  calledAt?: string;
  serviceStartAt?: string;
  serviceCompleteAt?: string;
  notes?: string;
}

export interface ServiceCounter {
  id: string;
  workspaceId: string;
  branchId: string;
  name: string;
  number: number;
  supportedServiceIds: string[];
  employeeId?: string;
  status: CounterStatus;
}

export interface PaymentRecord {
  id: string;
  workspaceId: string;
  appointmentId?: string;
  queueTicketId?: string;
  amount: number;
  currency: string;
  method: PaymentMethod;
  status: PaymentStatus;
  paidAt: string;
  reference?: string;
  notes?: string;
}

export interface ReminderTemplate {
  id: string;
  workspaceId: string;
  name: string;
  channel: 'sms' | 'telegram' | 'email';
  type: string;
  body: string;
  active: boolean;
}

export interface ReminderSimulation {
  id: string;
  workspaceId: string;
  appointmentId: string;
  channel: 'sms' | 'telegram' | 'email';
  templateId: string;
  scheduledAt: string;
  simulatedAt?: string;
  status: 'scheduled' | 'due' | 'simulated' | 'cancelled' | 'missed';
  renderedMessage: string;
}

export interface ActivityRecord {
  id: string;
  workspaceId: string;
  entityType: string;
  entityId: string;
  action: string;
  timestamp: string;
  actor: string;
  summary: string;
}

export interface SequenceCounter {
  id: string;     // e.g. "appointment:workspaceId" or "queue:B:2026-12-08"
  value: number;
  scope: string;
}

// ============ SCHEDULING TYPES ============
export interface Interval {
  startMs: number;
  endMs: number;
}

export interface AvailableSlot {
  startAt: string;
  endAt: string;
  employeeId: string;
  branchId: string;
  serviceId: string;
}

export type ConflictType =
  | 'overlap'
  | 'break'
  | 'time_off'
  | 'closure'
  | 'outside_hours'
  | 'notice'
  | 'horizon'
  | 'resource'
  | 'invalid_input';

export interface Conflict {
  type: ConflictType;
  message: string;
  conflictingId?: string;
}

export interface AvailabilityInput {
  workspaceId: string;
  branchId: string;
  serviceId: string;
  employeeId?: string;
  date: string; // YYYY-MM-DD in business TZ
  bookingIntervalMinutes?: number;
  minNoticeMinutes?: number;
  maxAdvanceDays?: number;
}
