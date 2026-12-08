import type { Appointment } from '@/types';

function toICSDate(iso: string): string {
  return new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

function escapeICS(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

export function generateICS(appointment: Appointment, serviceName: string, employeeName: string): string {
  const uid = `${appointment.id}@navbat24.local`;
  const now = toICSDate(new Date().toISOString());
  
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Navbat24//Appointment//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${now}`,
    `DTSTART:${toICSDate(appointment.startAt)}`,
    `DTEND:${toICSDate(appointment.endAt)}`,
    `SUMMARY:${escapeICS(serviceName)} - Navbat24`,
    `DESCRIPTION:${escapeICS(`Appointment ${appointment.appointmentNumber}\nEmployee: ${employeeName}`)}`,
    `STATUS:${appointment.status === 'cancelled' ? 'CANCELLED' : 'CONFIRMED'}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT2H',
    'ACTION:DISPLAY',
    'DESCRIPTION:Appointment in 2 hours',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  
  return lines.join('\r\n');
}

export function downloadICS(appointment: Appointment, serviceName: string, employeeName: string) {
  const ics = generateICS(appointment, serviceName, employeeName);
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `appointment-${appointment.appointmentNumber}.ics`;
  link.click();
  URL.revokeObjectURL(link.href);
}
