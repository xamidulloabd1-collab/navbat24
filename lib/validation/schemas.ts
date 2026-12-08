import { z } from 'zod';

export const serviceSchema = z.object({
  name: z.string().min(1, 'Name is required').max(200),
  durationMinutes: z.number().int().min(5).max(480),
  prepBuffer: z.number().int().min(0).max(120),
  cleanupBuffer: z.number().int().min(0).max(120),
  basePrice: z.number().min(0),
  currency: z.string().length(3),
  bookingEnabled: z.boolean(),
  walkInEnabled: z.boolean(),
});

export const employeeSchema = z.object({
  displayName: z.string().min(1).max(100),
  position: z.string().max(100).optional(),
  branchIds: z.array(z.string()).min(1),
  serviceIds: z.array(z.string()),
  bookingEnabled: z.boolean(),
});

export const customerSchema = z.object({
  displayName: z.string().min(1).max(100),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
});

export const appointmentSchema = z.object({
  branchId: z.string().min(1),
  customerId: z.string().min(1),
  employeeId: z.string().min(1),
  serviceId: z.string().min(1),
  startAt: z.string().datetime(),
  endAt: z.string().datetime(),
});
