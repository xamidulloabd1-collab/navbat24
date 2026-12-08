'use client';
import { useState, useMemo } from 'react';
import { Check, Clock, ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { db } from '@/lib/db/schema';
import { toast } from 'sonner';
import { generateId } from '@/lib/utils';
import type { Service, Employee, Customer, Appointment } from '@/types';

export function BookingWizard({ services, employees, onComplete }: {
  services: Service[];
  employees: Employee[];
  onComplete: () => void;
}) {
  const [step, setStep] = useState(0);
  const [serviceId, setServiceId] = useState<string>('');
  const [employeeId, setEmployeeId] = useState<string>('');
  const [date, setDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState<string>('09:00');
  const [name, setName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [busy, setBusy] = useState(false);

  const selectedService = services.find((s) => s.id === serviceId);

  const eligibleEmployees = useMemo(
    () => employees.filter((e) => serviceId && e.serviceIds.includes(serviceId)),
    [employees, serviceId]
  );

  const steps = ['Xizmat', 'Xodim', 'Vaqt', 'Ma\'lumot', 'Tasdiq'];
  const canNext = () => {
    if (step === 0) return !!serviceId;
    if (step === 1) return !!employeeId;
    if (step === 2) return !!date && !!time;
    if (step === 3) return !!name;
    return true;
  };

  async function confirm() {
    setBusy(true);
    try {
      // 1. Customer topish (phone mavjud bo'lsa)
      let customer: Customer | undefined;
      if (phone.trim()) {
        customer = await db.customers.filter((c) => c.phone === phone.trim()).first();
      }

      // 2. Topilmasa — yangi yaratish
      if (!customer) {
        const newC: Customer = {
          id: generateId('cust'),
          workspaceId: 'ws_demo_nova',
          displayName: name,
          phone: phone || undefined,
          preferredLanguage: 'uz',
          tags: [],
          active: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        await db.customers.add(newC);
        customer = newC;
      }

      // 3. Appointment yaratish
      const svc = selectedService!;
      const startAt = new Date(`${date}T${time}:00`).toISOString();
      const endAt = new Date(new Date(startAt).getTime() + svc.durationMinutes * 60000).toISOString();

      const apt: Appointment = {
        id: generateId('apt'),
        workspaceId: 'ws_demo_nova',
        appointmentNumber: `N24-${Date.now().toString().slice(-6)}`,
        branchId: 'br_nova_1',
        customerId: customer.id,
        employeeId,
        serviceId,
        startAt,
        endAt,
        durationSnapshot: svc.durationMinutes,
        prepBufferSnapshot: svc.prepBuffer,
        cleanupBufferSnapshot: svc.cleanupBuffer,
        quotedPriceSnapshot: svc.basePrice,
        currency: 'UZS',
        bookingSource: 'booking_page',
        status: 'confirmed',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await db.appointments.add(apt);
      toast.success('Bron muvaffaqiyatli yaratildi!');
      onComplete();
    } catch (e) {
      toast.error('Xatolik', { description: String(e) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto bg-card rounded-xl border p-6">
      {/* Progress */}
      <div className="flex items-center justify-between mb-8">
        {steps.map((s, i) => (
          <div key={s} className="flex items-center flex-1">
            <div className={`flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold ${
              i < step ? 'bg-emerald-500 text-white' : i === step ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'
            }`}>
              {i < step ? <Check className="h-4 w-4" /> : i + 1}
            </div>
            <span className="ml-2 text-xs hidden md:block">{s}</span>
            {i < steps.length - 1 && <div className={`flex-1 h-0.5 mx-2 ${i < step ? 'bg-emerald-500' : 'bg-border'}`} />}
          </div>
        ))}
      </div>

      {/* Step Content */}
      <div className="min-h-[300px]">
        {step === 0 && (
          <div className="space-y-2">
            <h3 className="font-semibold mb-4">Xizmatni tanlang</h3>
            {services.map((s) => (
              <button
                key={s.id}
                onClick={() => { setServiceId(s.id); setEmployeeId(''); }}
                className={`w-full text-left p-4 rounded-lg border transition ${
                  serviceId === s.id ? 'border-primary bg-primary/5' : 'hover:bg-secondary'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium">{s.name}</span>
                  <span className="text-sm font-semibold">{s.basePrice.toLocaleString()} UZS</span>
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  <Clock className="inline h-3 w-3 mr-1" />{s.durationMinutes} min
                </div>
              </button>
            ))}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-2">
            <h3 className="font-semibold mb-4">Xodimni tanlang</h3>
            {eligibleEmployees.length === 0 ? (
              <p className="text-muted-foreground text-sm">Bu xizmat uchun xodim topilmadi</p>
            ) : eligibleEmployees.map((e) => (
              <button
                key={e.id}
                onClick={() => setEmployeeId(e.id)}
                className={`w-full text-left p-4 rounded-lg border flex items-center gap-3 transition ${
                  employeeId === e.id ? 'border-primary bg-primary/5' : 'hover:bg-secondary'
                }`}
              >
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold" style={{ background: e.color }}>
                  {e.displayName.charAt(0)}
                </div>
                <div>
                  <div className="font-medium">{e.displayName}</div>
                  <div className="text-xs text-muted-foreground">{e.position}</div>
                </div>
              </button>
            ))}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h3 className="font-semibold mb-4">Vaqtni tanlang</h3>
            <div>
              <Label>Sana</Label>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} min={new Date().toISOString().slice(0, 10)} />
            </div>
            <div>
              <Label>Vaqt</Label>
              <div className="grid grid-cols-4 gap-2 mt-2">
                {Array.from({ length: 18 }, (_, i) => {
                  const h = 9 + Math.floor(i / 2);
                  const m = i % 2 === 0 ? '00' : '30';
                  const t = `${String(h).padStart(2, '0')}:${m}`;
                  return (
                    <button
                      key={t}
                      onClick={() => setTime(t)}
                      className={`px-3 py-2 rounded-lg border text-sm ${
                        time === t ? 'bg-primary text-primary-foreground' : 'hover:bg-secondary'
                      }`}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h3 className="font-semibold mb-4">Ma'lumotlaringiz</h3>
            <div>
              <Label>Ismingiz *</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ism familiya" />
            </div>
            <div>
              <Label>Telefon</Label>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+998 90 123 45 67" />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <h3 className="font-semibold mb-4">Tasdiqlash</h3>
            <div className="rounded-lg border p-4 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Xizmat:</span><span className="font-medium">{selectedService?.name}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Xodim:</span><span className="font-medium">{eligibleEmployees.find(e => e.id === employeeId)?.displayName}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Sana:</span><span className="font-medium">{date}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Vaqt:</span><span className="font-medium">{time}</span></div>
              <div className="flex justify-between border-t pt-2 mt-2"><span className="text-muted-foreground">Narx:</span><span className="font-semibold text-primary">{selectedService?.basePrice.toLocaleString()} UZS</span></div>
            </div>
            <div className="rounded-lg bg-amber-500/10 p-3 text-xs text-amber-600">
              <CheckCircle2 className="inline h-3 w-3 mr-1" />
              Bu demo bron — ma'lumotlar local IndexedDB'da saqlanadi.
            </div>
          </div>
        )}
      </div>

      {/* Buttons */}
      <div className="flex justify-between mt-6 pt-4 border-t">
        <Button variant="outline" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}>
          <ArrowLeft className="h-4 w-4" /> Orqaga
        </Button>
        {step < 4 ? (
          <Button onClick={() => setStep(step + 1)} disabled={!canNext()}>
            Keyingi <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button onClick={confirm} disabled={busy}>
            <Check className="h-4 w-4" /> Tasdiqlash
          </Button>
        )}
      </div>
    </div>
  );
}
