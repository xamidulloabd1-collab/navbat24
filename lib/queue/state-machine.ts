import type { QueueTicketStatus } from '@/types';

const TRANSITIONS: Record<QueueTicketStatus, QueueTicketStatus[]> = {
  waiting: ['called', 'cancelled'],
  called: ['in_service', 'skipped', 'cancelled'],
  in_service: ['completed', 'cancelled'],
  skipped: ['waiting', 'cancelled'],
  completed: [],
  cancelled: [],
};

export function canTransition(from: QueueTicketStatus, to: QueueTicketStatus): boolean {
  return TRANSITIONS[from].includes(to);
}

export function assertTransition(from: QueueTicketStatus, to: QueueTicketStatus): void {
  if (!canTransition(from, to)) {
    throw new Error(`Invalid queue transition: ${from} → ${to}`);
  }
}
