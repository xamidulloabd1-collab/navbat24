'use client';
import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { CalendarView } from '@/components/calendar/calendar-view';
import { db } from '@/lib/db/schema';
import type { Appointment } from '@/types';
import { AppointmentDetail } from '@/components/calendar/appointment-detail';
import { QuickBookingDialog } from '@/components/calendar/quick-booking';

export default function CalendarPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedApt, setSelectedApt] = useState<Appointment | null>(null);
  const [quickSlot, setQuickSlot] = useState<{ date: string; time: string } | null>(null);

  async function load() {
    const all = await db.appointments.toArray();
    setAppointments(all);
  }

  useEffect(() => { load(); }, []);

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Kalendar</h1>
          <p className="text-muted-foreground mt-1">{appointments.length} ta bron yuklandi</p>
        </div>

        <CalendarView
          appointments={appointments}
          onAppointmentClick={setSelectedApt}
          onEmptySlotClick={(date, time) => setQuickSlot({ date, time })}
        />
      </div>

      {selectedApt && (
        <AppointmentDetail
          appointment={selectedApt}
          onClose={() => setSelectedApt(null)}
          onUpdate={() => { load(); setSelectedApt(null); }}
        />
      )}

      {quickSlot && (
        <QuickBookingDialog
          defaultDate={quickSlot.date}
          defaultTime={quickSlot.time}
          onClose={() => setQuickSlot(null)}
          onCreated={load}
        />
      )}
    </AppShell>
  );
}
