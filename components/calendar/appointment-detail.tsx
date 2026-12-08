'use client';
import { useState } from 'react';
import { X, Check, Ban, Clock, User, AlertCircle, Download, FileText, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { db } from '@/lib/db/schema';
import { canTransition, getNextStatuses } from '@/lib/appointments/state-machine';
import { exportAppointmentPDF } from '@/lib/export/pdf';
import { downloadICS } from '@/lib/export/ics';
import { toast } from 'sonner';
import type { Appointment, AppointmentStatus } from '@/types';

const STATUS_LABELS: Record<AppointmentStatus, string> = {
  pending: 'Kutilmoqda',
  confirmed: 'Tasdiqlangan',
  checked_in: 'Keldi',
  in_service: 'Xizmatda',
  completed: 'Tugallangan',
  cancelled: 'Bekor qilingan',
  no_show: 'Kelmagan',
};

export function AppointmentDetail({ appointment, onClose, onUpdate }: {
  appointment: Appointment;
  onClose: () => void;
  onUpdate: () => void;
}) {
  const [current] = useState(appointment);
  const [busy, setBusy] = useState(false);

  async function changeStatus(to: AppointmentStatus) {
    if (!canTransition(current.status, to)) {
      toast.error(`O'tish mumkin emas`);
      return;
    }
    setBusy(true);
    try {
      const patch: Partial<Appointment> = { status: to, updatedAt: new Date().toISOString() };
      if (to === 'checked_in') patch.checkInAt = new Date().toISOString();
      if (to === 'in_service') patch.serviceStartAt = new Date().toISOString();
      if (to === 'completed') patch.serviceCompleteAt = new Date().toISOString();
      await db.appointments.update(current.id, patch);
      toast.success(`Holat: ${STATUS_LABELS[to]}`);
      onUpdate();
    } catch (e) {
      toast.error('Xatolik', { description: String(e) });
    } finally {
      setBusy(false);
    }
  }

  async function cancel() {
    const reason = prompt('Bekor qilish sababi:');
    if (reason === null) return;
    setBusy(true);
    try {
      await db.appointments.update(current.id, {
        status: 'cancelled',
        cancellationReason: reason || 'Ko\'rsatilmagan',
        updatedAt: new Date().toISOString(),
      });
      toast.success('Bekor qilindi');
      onUpdate();
    } finally {
      setBusy(false);
    }
  }

  async function downloadPDF() {
    try {
      const [customer, service, employee] = await Promise.all([
        db.customers.get(current.customerId),
        db.services.get(current.serviceId),
        db.employees.get(current.employeeId),
      ]);
      exportAppointmentPDF(current, customer, service?.name, employee?.displayName);
      toast.success('PDF yuklandi');
    } catch (e) {
      toast.error(String(e));
    }
  }

  async function downloadCal() {
    try {
      const [service, employee] = await Promise.all([
        db.services.get(current.serviceId),
        db.employees.get(current.employeeId),
      ]);
      downloadICS(current, service?.name || 'Service', employee?.displayName || 'Employee');
      toast.success('ICS yuklandi');
    } catch (e) {
      toast.error(String(e));
    }
  }

  const nextStatuses = getNextStatuses(current.status);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-end bg-black/50 md:p-6">
      <div className="w-full max-w-md h-full md:h-auto md:max-h-[90vh] bg-card rounded-t-xl md:rounded-xl shadow-xl overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b">
          <div>
            <div className="text-xs text-muted-foreground">Bron</div>
            <div className="font-semibold">{current.appointmentNumber}</div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-secondary rounded-lg">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <span className={`text-xs px-2 py-1 rounded-full ${
            current.status === 'completed' ? 'bg-emerald-500/15 text-emerald-600' :
            current.status === 'cancelled' ? 'bg-red-500/15 text-red-600' :
            current.status === 'confirmed' ? 'bg-blue-500/15 text-blue-600' :
            'bg-amber-500/15 text-amber-600'
          }`}>{STATUS_LABELS[current.status]}</span>

          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span>{new Date(current.startAt).toLocaleString('uz', { dateStyle: 'medium', timeStyle: 'short' })}</span>
            </div>
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-muted-foreground" />
              <span>{current.customerId}</span>
            </div>
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
              <span>{current.quotedPriceSnapshot.toLocaleString()} UZS</span>
            </div>
          </div>

          <div className="border-t pt-4">
            <h3 className="font-semibold text-sm mb-2">Eksport</h3>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" size="sm" onClick={downloadPDF}>
                <FileText className="h-3 w-3" /> PDF
              </Button>
              <Button variant="outline" size="sm" onClick={downloadCal}>
                <Calendar className="h-3 w-3" /> ICS
              </Button>
            </div>
          </div>

          <div className="border-t pt-4">
            <h3 className="font-semibold text-sm mb-2">Amallar</h3>
            <div className="space-y-2">
              {nextStatuses.map((s) => (
                <Button
                  key={s}
                  variant={s === 'cancelled' || s === 'no_show' ? 'outline' : 'default'}
                  className="w-full justify-start"
                  disabled={busy}
                  onClick={() => s === 'cancelled' ? cancel() : changeStatus(s)}
                >
                  {s === 'confirmed' && <Check className="h-4 w-4" />}
                  {s === 'checked_in' && <Check className="h-4 w-4" />}
                  {s === 'in_service' && <Clock className="h-4 w-4" />}
                  {s === 'completed' && <Check className="h-4 w-4" />}
                  {(s === 'cancelled' || s === 'no_show') && <Ban className="h-4 w-4" />}
                  {STATUS_LABELS[s]}
                </Button>
              ))}
              {nextStatuses.length === 0 && (
                <p className="text-xs text-muted-foreground">Yakuniy holat</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
