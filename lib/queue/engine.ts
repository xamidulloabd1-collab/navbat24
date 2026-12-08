import { db } from '@/lib/db/schema';
import { generateId } from '@/lib/utils';
import type { QueueTicket, ServiceCounter, SequenceCounter, QueueTicketStatus } from '@/types';
import { assertTransition } from './state-machine';

// ============ TICKET GENERATOR ============
export async function generateTicketNumber(
  workspaceId: string,
  branchId: string,
  serviceId: string
): Promise<string> {
  // Prefix service bo'yicha (A, B, C...)
  const service = await db.services.get(serviceId);
  const prefix = service ? service.name.charAt(0).toUpperCase() : 'A';
  const today = new Date().toISOString().slice(0, 10);
  const scope = `queue:${workspaceId}:${branchId}:${prefix}:${today}`;

  // Atomic increment
  const seq = await db.transaction('rw', db.sequences, async () => {
    const existing = await db.sequences.get(scope);
    const next = existing ? existing.value + 1 : 1;
    await db.sequences.put({ id: scope, scope, value: next });
    return next;
  });

  return `${prefix}${String(seq).padStart(3, '0')}`;
}

// ============ CREATE TICKET ============
export async function createTicket(input: {
  workspaceId: string;
  branchId: string;
  serviceId?: string;
  customerId?: string;
  priority?: number;
}): Promise<QueueTicket> {
  const ticketNumber = await generateTicketNumber(
    input.workspaceId,
    input.branchId,
    input.serviceId || ''
  );

  const ticket: QueueTicket = {
    id: generateId('ticket'),
    workspaceId: input.workspaceId,
    branchId: input.branchId,
    ticketNumber,
    customerId: input.customerId,
    serviceId: input.serviceId,
    status: 'waiting',
    priority: input.priority || 0,
    createdAt: new Date().toISOString(),
  };

  await db.queueTickets.add(ticket);
  return ticket;
}

// ============ DISPATCH ENGINE ============
export async function callNextTicket(
  branchId: string,
  counterId: string
): Promise<{ ticket: QueueTicket | null; error?: string }> {
  return await db.transaction('rw', [db.queueTickets, db.counters], async () => {
    const counter = await db.counters.get(counterId);
    if (!counter) return { ticket: null, error: 'Counter not found' };
    if (counter.status !== 'available') return { ticket: null, error: 'Counter is not available' };

    // Waiting ticketlar (FIFO: priority desc, createdAt asc)
    const waiting = await db.queueTickets
      .where('branchId').equals(branchId)
      .filter((t) => t.status === 'waiting')
      .toArray();

    // Filter by counter eligibility
    const eligible = waiting.filter((t) =>
      counter.supportedServiceIds.length === 0 ||
      !t.serviceId ||
      counter.supportedServiceIds.includes(t.serviceId)
    );

    if (eligible.length === 0) return { ticket: null, error: 'No waiting tickets' };

    // Sort: priority desc, then createdAt asc
    eligible.sort((a, b) => {
      if (a.priority !== b.priority) return b.priority - a.priority;
      return a.createdAt.localeCompare(b.createdAt);
    });

    const next = eligible[0];
    const updated: QueueTicket = {
      ...next,
      status: 'called',
      counterId,
      calledAt: new Date().toISOString(),
    };

    await db.queueTickets.put(updated);
    await db.counters.update(counterId, { status: 'calling' });

    return { ticket: updated };
  });
}

// ============ STATUS TRANSITIONS ============
export async function updateTicketStatus(
  ticketId: string,
  to: QueueTicketStatus
): Promise<QueueTicket> {
  return await db.transaction('rw', [db.queueTickets, db.counters], async () => {
    const ticket = await db.queueTickets.get(ticketId);
    if (!ticket) throw new Error('Ticket not found');

    assertTransition(ticket.status, to);

    const patch: Partial<QueueTicket> = { status: to };
    if (to === 'called') patch.calledAt = new Date().toISOString();
    if (to === 'in_service') patch.serviceStartAt = new Date().toISOString();
    if (to === 'completed') patch.serviceCompleteAt = new Date().toISOString();

    const updated = { ...ticket, ...patch };
    await db.queueTickets.put(updated);

    // Counter status update
    if (ticket.counterId) {
      if (to === 'in_service') {
        await db.counters.update(ticket.counterId, { status: 'busy' });
      } else if (to === 'completed' || to === 'cancelled' || to === 'skipped') {
        await db.counters.update(ticket.counterId, { status: 'available' });
      }
    }

    broadcastQueueUpdate();
    return updated;
  });
}

// ============ WAITING TIME ESTIMATION ============
export async function estimateWaitingTime(branchId: string): Promise<number | null> {
  const [tickets, counters] = await Promise.all([
    db.queueTickets.where('branchId').equals(branchId).toArray(),
    db.counters.where('branchId').equals(branchId).toArray(),
  ]);

  const waiting = tickets.filter((t) => t.status === 'waiting').length;
  const activeCounters = counters.filter((c) => c.status === 'available' || c.status === 'busy').length;

  if (activeCounters === 0) return null; // Hech qanday xizmat oynasi yo'q

  // O'rtacha 10 daqiqa xizmat vaqti
  const avgServiceMinutes = 10;
  const minutes = Math.ceil((waiting * avgServiceMinutes) / activeCounters);
  return minutes;
}

// ============ BROADCAST SYNC ============
export function broadcastQueueUpdate() {
  if (typeof window === 'undefined') return;
  const channel = new BroadcastChannel('navbat24-queue');
  channel.postMessage({ type: 'queue-updated', at: Date.now() });
  channel.close();
}
