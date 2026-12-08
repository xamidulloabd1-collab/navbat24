import { db } from './schema';
import type {
  Appointment,
  Customer,
  Employee,
  Service,
  Workspace,
} from '@/types';

export const workspaceRepo = {
  async create(w: Workspace) {
    await db.workspaces.add(w);
    return w;
  },
  async getById(id: string) {
    return db.workspaces.get(id);
  },
  async list() {
    return db.workspaces.toArray();
  },
};

export const employeeRepo = {
  async listActive(workspaceId: string) {
    return db.employees
      .where('workspaceId').equals(workspaceId)
      .filter((e) => e.active)
      .toArray();
  },
  async getById(id: string) {
    return db.employees.get(id);
  },
};

export const serviceRepo = {
  async listActive(workspaceId: string) {
    return db.services
      .where('workspaceId').equals(workspaceId)
      .filter((s) => s.active)
      .toArray();
  },
  async getById(id: string) {
    return db.services.get(id);
  },
};

export const customerRepo = {
  async getById(id: string) {
    return db.customers.get(id);
  },
};

export const appointmentRepo = {
  async listByDateRange(workspaceId: string, startMs: number, endMs: number) {
    // Include buffer window: prepend 2 hours before start, 2 hours after end
    const bufferedStart = new Date(startMs - 2 * 3600_000).toISOString();
    const bufferedEnd = new Date(endMs + 2 * 3600_000).toISOString();
    return db.appointments
      .where('workspaceId').equals(workspaceId)
      .filter((a) => a.startAt >= bufferedStart && a.startAt < bufferedEnd)
      .toArray();
  },
  async listForEmployeeInRange(workspaceId: string, employeeId: string, startIso: string, endIso: string) {
    return db.appointments
      .where('workspaceId').equals(workspaceId)
      .filter((a) => a.employeeId === employeeId && a.startAt >= startIso && a.startAt < endIso)
      .toArray();
  },
};
