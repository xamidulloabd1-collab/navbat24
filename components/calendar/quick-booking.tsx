'use client';
import { useState, useEffect, useMemo } from 'react';
import { X, Calendar, Clock, User, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { db } from '@/lib/db/schema';
import { generateId } from '@/lib/utils';
import { toast } from 'sonner';
import { generateSlots } from '@/lib/scheduling/slot-generator';
import { findEmployeeConflicts } from '@/lib/scheduling/conflicts';
import type { Appointment, Customer, Employee, Service } from '@/types';

export function QuickBookingDialog({ defaultDate, defaultTime, onClose, onCreated }: {
  defaultDate: string;
  defaultTime: string;
  onClose: () => void;
  onCreated: () => void;
}) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  
  const [customerId, setCustomerId] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [startTime, setStartTime] = useState(defaultTime);
  const [busy, setBusy] = useState(false);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);

  useEffect(() => {
    async function load() {
      const [c, e, s] = await Promise.all([
        db.customers.limit(100).toArray(),
        db.employees.filter(x => x.active).toArray(),
        db.services.filter(x => x.active).toArray(),
      ]);
      setCustomers(c);
      setEmployees(e);
      setServices(s);
      if (c.length > 0) setCustomerId(c[0].id);
      if (s.length > 0) setServiceId(s[0].id);
    }
    load();
  }, []);

  // Service tanlanganda mos xodimlarni filtrlash
  const eligibleEmployees = useMemo(() => {
    if (!serviceId) return employees;
    return employees.filter(e => e.serviceIds.includes(serviceId));
  }, [employees, serviceId]);

  // Real availability hisoblash
  useEffect(() => {
    if (!serviceId || !employeeId) return;
    
    async function calc() {
      const service = services.find(s => s.id === serviceId);
      const employee = employees.find(e => e.id === employeeId);
      if (!service || !employee) return;

      // Barcha bronlar (bu xodim uchun)
      const allApts = await db.appointments
        .where('startAt').startsWith(defaultDate)
        .toArray();

      const slots = generateSlots({
        date: defaultDate,
        tz: 'Asia/Tashkent',
        branchWorkingHours: { monday: [{ start: '09:00', end: '18:00' }], tuesday: [{ start: '09:00', end: '18:00' }], wednesday: [{ start: '09:00', end: '18:00' }], thursday: [{ start: '09:00', end: '18:00' }], friday: [{ start: '09:00', end: '18:00' }], saturday: [{ start: '10:00', end: '16:00' }], sunday: [] },
        employees: [employee],
        service,
        existingAppointments: allApts,
        breaks: [],
        timeOffs: [],
        bookingIntervalMinutes: 15,
        nowMs: Date.now(),
        minNoticeMinutes: 0,
        maxAdvanceDays: 365,
      });

      setAvailableSlots(slots.map(s => new Date(s.startAt).toLocaleTimeString('uz', { hour: '2-digit', minute: '2-digit' })));
    }
    calc();
  }, [defaultDate, serviceId, employeeId, services, employees]);

  async function save() {
    if (!customerId || !employeeId || !serviceId) {
      toast.error('Barcha maydonlarni to\'ldiring');
      return;
    }
    setBusy(true);
    try {
      const service = services.find(s => s.id === serviceId);
      const employee = employees.find(e => e.id === employeeId);
      if (!service || !employee) throw new Error('Service yoki employee topilmadi');

      const startAt = new Date(`${defaultDate}T${startTime}:00`).toISOString();
      const endAt = new Date(new Date(startAt).getTime() + service.durationMinutes * 60000).toISOString();

      // Conflict check
      const allApts = await db.appointments.where('startAt').startsWith(defaultDate).toArray();
      const conflicts = findEmployeeConflicts(
        { startMs: new Date(startAt).getTime(), endMs: new Date(endAt).getTime() },
        allApts, employeeId
      );
      if (conflicts.length > 0) {
        toast.error('Bu vaqt band', { description: conflicts[0].message });
        setBusy(false);
        return;
      }

      const apt: Appointment = {
        id: generateId('apt'),
        workspaceId: 'ws_demo_nova',
        appointmentNumber: `N24-${Date.now().toString().slice(-6)}`,
        branchId: 'br_nova_1',
        customerId, employeeId, serviceId,
        startAt, endAt,
        durationSnapshot: service.durationMinutes,
        prepBufferSnapshot: service.prepBuffer,
        cleanupBufferSnapshot: service.cleanupBuffer,
        quotedPriceSnapshot: service.basePrice,
        currency: 'UZS',
        bookingSource: 'staff',
        status: 'confirmed',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await db.appointments.add(apt);
      toast.success('Bron yaratildi');
      onCreated();
      onClose();
    } catch (e) {
      toast.error('Xatolik', { description: String(e) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="w-full max-w-lg bg-card rounded-xl shadow-xl">
        <div className="flex items-center justify-between p-4 border-b">
          <div>
            <div className="text-xs text-muted-foreground">{defaultDate}</div>
            <div className="font-semibold">Yangi bron</div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-secondary rounded-lg">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <div>
            <Label>Mijoz</Label>
            <Select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>{c.displayName}</option>
              ))}
            </Select>
          </div>

          <div>
            <Label>Xizmat</Label>
            <Select value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
              {services.map((s) => (
                <option key={s.id} value={s.id}>{s.name} ({s.durationMinutes} min)</option>
              ))}
            </Select>
          </div>

          <div>
            <Label>Xodim</Label>
            <Select value={employeeId} onChange={(e) => setEmployeeId(e.target.value)}>
              <option value="">Tanlang</option>
              {eligibleEmployees.map((emp) => (
                <option key={emp.id} value={emp.id}>{emp.displayName}</option>
              ))}
            </Select>
          </div>

          {availableSlots.length > 0 && (
            <div>
              <Label>Bo'sh vaqtlar ({defaultDate})</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {availableSlots.map((t) => (
                  <button
                    key={t}
                    onClick={() => setStartTime(t)}
                    className={`px-3 py-1 rounded-md border text-sm ${
                      startTime === t ? 'bg-primary text-primary-foreground' : 'hover:bg-secondary'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          )}

          {availableSlots.length === 0 && employeeId && (
            <div className="rounded-lg bg-amber-500/10 p-3 text-sm text-amber-600 flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              Bu kunda bo'sh vaqt yo'q
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 p-4 border-t">
          <Button variant="outline" onClick={onClose}>Bekor</Button>
          <Button onClick={save} disabled={busy}>Yaratish</Button>
        </div>
      </div>
    </div>
  );
}
