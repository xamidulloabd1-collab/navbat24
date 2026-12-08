import Dexie, { type Table } from 'dexie';
import type {
  Workspace,
  Branch,
  ServiceCategory,
  Service,
  Employee,
  Break,
  TimeOff,
  Customer,
  Appointment,
  QueueTicket,
  ServiceCounter,
  PaymentRecord,
  ReminderTemplate,
  ReminderSimulation,
  ActivityRecord,
  SequenceCounter,
} from '@/types';

export class NavbatDatabase extends Dexie {
  workspaces!: Table<Workspace, string>;
  branches!: Table<Branch, string>;
  serviceCategories!: Table<ServiceCategory, string>;
  services!: Table<Service, string>;
  employees!: Table<Employee, string>;
  breaks!: Table<Break, string>;
  timeOffs!: Table<TimeOff, string>;
  customers!: Table<Customer, string>;
  appointments!: Table<Appointment, string>;
  queueTickets!: Table<QueueTicket, string>;
  counters!: Table<ServiceCounter, string>;
  payments!: Table<PaymentRecord, string>;
  reminderTemplates!: Table<ReminderTemplate, string>;
  reminderSimulations!: Table<ReminderSimulation, string>;
  activities!: Table<ActivityRecord, string>;
  sequences!: Table<SequenceCounter, string>;

  constructor() {
    super('navbat24');
    this.version(1).stores({
      workspaces: 'id, name',
      branches: 'id, workspaceId, code, active',
      serviceCategories: 'id, workspaceId, active, displayOrder',
      services: 'id, workspaceId, categoryId, active',
      employees: 'id, workspaceId, active',
      breaks: 'id, employeeId, active',
      timeOffs: 'id, employeeId, status',
      customers: 'id, workspaceId, displayName, phone, active',
      appointments: 'id, workspaceId, appointmentNumber, branchId, customerId, employeeId, serviceId, startAt, status, [employeeId+startAt]',
      queueTickets: 'id, workspaceId, branchId, ticketNumber, status, counterId, createdAt',
      counters: 'id, workspaceId, branchId, status',
      payments: 'id, workspaceId, appointmentId, queueTicketId, status',
      reminderTemplates: 'id, workspaceId, channel, active',
      reminderSimulations: 'id, workspaceId, appointmentId, status',
      activities: 'id, workspaceId, entityType, entityId, timestamp',
      sequences: 'id, scope',
    });
  }
}

export const db = new NavbatDatabase();
