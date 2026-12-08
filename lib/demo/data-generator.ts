import { db } from '@/lib/db/schema';
import { generateId } from '@/lib/utils';
import { addDays } from '@/lib/scheduling/timezone';
import type {
  Workspace, Branch, ServiceCategory, Service, Employee,
  Customer, Appointment, SequenceCounter, QueueTicket, ServiceCounter
} from '@/types';

const today = new Date().toISOString().slice(0, 10);
const now = Date.now();

// Deterministic pseudo-random based on seed
function seedRandom(seed: number) {
  let x = Math.sin(seed++) * 10000;
  return x - Math.floor(x);
}

export async function generateDemoData() {
  const wsId = 'ws_demo_nova';
  const branchId1 = 'br_nova_1';
  const branchId2 = 'br_nova_2';

  // 1. Workspace
  const ws: Workspace = {
    id: wsId,
    name: 'Nova Service Center',
    currency: 'UZS',
    timezone: 'Asia/Tashkent',
    locale: 'uz',
    active: true,
    createdAt: new Date().toISOString(),
  };

  // 2. Branches
  const defaultHours = {
    monday: [{ start: '09:00', end: '18:00' }],
    tuesday: [{ start: '09:00', end: '18:00' }],
    wednesday: [{ start: '09:00', end: '18:00' }],
    thursday: [{ start: '09:00', end: '18:00' }],
    friday: [{ start: '09:00', end: '18:00' }],
    saturday: [{ start: '10:00', end: '16:00' }],
    sunday: [],
  };

  const branches: Branch[] = [
    { id: branchId1, workspaceId: wsId, name: 'Markaziy filial', code: 'BR01', timezone: 'Asia/Tashkent', workingHours: defaultHours, active: true, createdAt: new Date().toISOString() },
    { id: branchId2, workspaceId: wsId, name: 'Chilonzor filiali', code: 'BR02', timezone: 'Asia/Tashkent', workingHours: defaultHours, active: true, createdAt: new Date().toISOString() },
  ];

  // 3. Service Categories
  const categories: ServiceCategory[] = [
    { id: 'cat_1', workspaceId: wsId, name: 'Soch turmaklash', color: '#8B5CF6', active: true, displayOrder: 1 },
    { id: 'cat_2', workspaceId: wsId, name: 'Tish davolash', color: '#06B6D4', active: true, displayOrder: 2 },
    { id: 'cat_3', workspaceId: wsId, name: 'Massaj', color: '#10B981', active: true, displayOrder: 3 },
  ];

  // 4. Services
  const services: Service[] = [
    { id: 'srv_1', workspaceId: wsId, name: 'Erkaklar soch olish', categoryId: 'cat_1', durationMinutes: 30, prepBuffer: 0, cleanupBuffer: 5, basePrice: 50000, currency: 'UZS', assignedEmployeeIds: ['emp_1', 'emp_2'], availableBranchIds: [branchId1], bookingEnabled: true, walkInEnabled: true, active: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 'srv_2', workspaceId: wsId, name: 'Ayollar soch turmagi', categoryId: 'cat_1', durationMinutes: 60, prepBuffer: 5, cleanupBuffer: 10, basePrice: 150000, currency: 'UZS', assignedEmployeeIds: ['emp_1'], availableBranchIds: [branchId1], bookingEnabled: true, walkInEnabled: true, active: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 'srv_3', workspaceId: wsId, name: 'Tish tozalash', categoryId: 'cat_2', durationMinutes: 45, prepBuffer: 5, cleanupBuffer: 10, basePrice: 200000, currency: 'UZS', assignedEmployeeIds: ['emp_3'], availableBranchIds: [branchId1, branchId2], bookingEnabled: true, walkInEnabled: true, active: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 'srv_4', workspaceId: wsId, name: 'Umumiy massaj', categoryId: 'cat_3', durationMinutes: 60, prepBuffer: 10, cleanupBuffer: 10, basePrice: 250000, currency: 'UZS', assignedEmployeeIds: ['emp_4'], availableBranchIds: [branchId1], bookingEnabled: true, walkInEnabled: true, active: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  ];

  // 5. Employees
  const empSchedule = {
    monday: [{ start: '09:00', end: '18:00' }],
    tuesday: [{ start: '09:00', end: '18:00' }],
    wednesday: [{ start: '09:00', end: '18:00' }],
    thursday: [{ start: '09:00', end: '18:00' }],
    friday: [{ start: '09:00', end: '18:00' }],
    saturday: [{ start: '10:00', end: '16:00' }],
    sunday: [],
  };

  const employees: Employee[] = [
    { id: 'emp_1', workspaceId: wsId, displayName: 'Aziz Rahimov', position: 'Sartarosh', branchIds: [branchId1], serviceIds: ['srv_1', 'srv_2'], schedule: empSchedule, color: '#4F46E5', bookingEnabled: true, active: true, createdAt: new Date().toISOString() },
    { id: 'emp_2', workspaceId: wsId, displayName: 'Sardor Aliyev', position: 'Sartarosh', branchIds: [branchId1], serviceIds: ['srv_1'], schedule: empSchedule, color: '#2563EB', bookingEnabled: true, active: true, createdAt: new Date().toISOString() },
    { id: 'emp_3', workspaceId: wsId, displayName: 'Dr. Malika Karimova', position: 'Stomatolog', branchIds: [branchId1, branchId2], serviceIds: ['srv_3'], schedule: empSchedule, color: '#06B6D4', bookingEnabled: true, active: true, createdAt: new Date().toISOString() },
    { id: 'emp_4', workspaceId: wsId, displayName: 'Jasur Toshmatov', position: 'Massajchi', branchIds: [branchId1], serviceIds: ['srv_4'], schedule: empSchedule, color: '#10B981', bookingEnabled: true, active: true, createdAt: new Date().toISOString() },
  ];

  // 6. Counters (Kiosk uchun)
  const counters: ServiceCounter[] = [
    { id: 'cnt_1', workspaceId: wsId, branchId: branchId1, name: 'Kabinet 1', number: 1, supportedServiceIds: ['srv_1', 'srv_2'], employeeId: 'emp_1', status: 'available' },
    { id: 'cnt_2', workspaceId: wsId, branchId: branchId1, name: 'Kabinet 2', number: 2, supportedServiceIds: ['srv_3'], employeeId: 'emp_3', status: 'available' },
  ];

  // 7. Customers (50 ta)
  const customers: Customer[] = [];
  const firstNames = ['Ali', 'Vali', 'Hasan', 'Husan', 'Olim', 'Dilshod', 'Farhod', 'Jasur', 'Kamola', 'Nilufar', 'Zilola', 'Malika'];
  const lastNames = ['Karimov', 'Toshmatov', 'Rahimov', 'Aliyev', 'Saidov', 'Ibrohimov', 'Yusupov'];

  for (let i = 0; i < 50; i++) {
    customers.push({
      id: `cust_${i + 1}`,
      workspaceId: wsId,
      displayName: `${firstNames[Math.floor(seedRandom(i) * firstNames.length)]} ${lastNames[Math.floor(seedRandom(i + 100) * lastNames.length)]}`,
      phone: `+9989${Math.floor(seedRandom(i + 200) * 90000000) + 10000000}`,
      active: true,
      tags: [],
      preferredLanguage: 'uz',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }

  // 8. Appointments (50 ta)
  const appointments: Appointment[] = [];
  const statuses: Appointment['status'][] = ['completed', 'confirmed', 'pending', 'cancelled'];

  for (let i = 0; i < 50; i++) {
    const srv = services[Math.floor(seedRandom(i + 300) * services.length)];
    const emp = employees.find(e => e.serviceIds.includes(srv.id))!;
    const cust = customers[Math.floor(seedRandom(i + 400) * customers.length)];
    
    // Random time between 09:00 and 17:00
    const hour = 9 + Math.floor(seedRandom(i + 500) * 8);
    const startAt = new Date(`${today}T${String(hour).padStart(2, '0')}:00:00Z`).toISOString();
    const endAt = new Date(new Date(startAt).getTime() + srv.durationMinutes * 60000).toISOString();
    const status = statuses[Math.floor(seedRandom(i + 600) * statuses.length)];

    appointments.push({
      id: `apt_${i + 1}`,
      workspaceId: wsId,
      appointmentNumber: `N24-${String(i + 1).padStart(4, '0')}`,
      branchId: branchId1,
      customerId: cust.id,
      employeeId: emp.id,
      serviceId: srv.id,
      startAt,
      endAt,
      durationSnapshot: srv.durationMinutes,
      prepBufferSnapshot: srv.prepBuffer,
      cleanupBufferSnapshot: srv.cleanupBuffer,
      quotedPriceSnapshot: srv.basePrice,
      currency: 'UZS',
      bookingSource: 'staff',
      status,
      createdAt: new Date(now - i * 3600000).toISOString(),
      updatedAt: new Date(now - i * 3600000).toISOString(),
    });
  }

  // 9. Queue Tickets (20 ta)
  const queueTickets: QueueTicket[] = [];
  for (let i = 0; i < 20; i++) {
    queueTickets.push({
      id: `ticket_${i + 1}`,
      workspaceId: wsId,
      branchId: branchId1,
      ticketNumber: `A${String(i + 1).padStart(3, '0')}`,
      customerId: customers[i].id,
      serviceId: 'srv_1',
      status: i < 5 ? 'completed' : i < 10 ? 'waiting' : 'called',
      priority: 0,
      createdAt: new Date(now - (20 - i) * 600000).toISOString(),
    });
  }

  // 10. Sequence Counter
  const seq: SequenceCounter = { id: `seq_${wsId}_apt`, scope: wsId, value: 50 };

  // Save to IndexedDB
  await db.transaction('rw', [db.workspaces, db.branches, db.serviceCategories, db.services, db.employees, db.customers, db.appointments, db.queueTickets, db.counters, db.sequences], async () => {
    await db.workspaces.put(ws);
    await db.branches.bulkPut(branches);
    await db.serviceCategories.bulkPut(categories);
    await db.services.bulkPut(services);
    await db.employees.bulkPut(employees);
    await db.customers.bulkPut(customers);
    await db.appointments.bulkPut(appointments);
    await db.queueTickets.bulkPut(queueTickets);
    await db.counters.bulkPut(counters);
    await db.sequences.put(seq);
  });

  return ws;
}
