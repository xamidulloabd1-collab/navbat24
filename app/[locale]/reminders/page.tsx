'use client';
import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MessageSquare, Send, Copy } from 'lucide-react';
import { db } from '@/lib/db/schema';
import { toast } from 'sonner';
import type { Appointment } from '@/types';

const SMS_TEMPLATE = `Assalomu alaykum, {name}. Sizning {service} xizmatiga broningiz {date} kuni soat {time} ga belgilangan. Nova Service Center.`;

export default function RemindersPage() {
  const [appts, setAppts] = useState<Appointment[]>([]);
  const [selected, setSelected] = useState<Appointment | null>(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    db.appointments.orderBy('startAt').limit(20).toArray().then((a) => {
      setAppts(a);
      if (a.length > 0) selectAppointment(a[0]);
    });
  }, []);

  async function selectAppointment(apt: Appointment) {
    setSelected(apt);
    const cust = await db.customers.get(apt.customerId);
    const svc = await db.services.get(apt.serviceId);
    const rendered = SMS_TEMPLATE
      .replace('{name}', cust?.displayName || 'Mijoz')
      .replace('{service}', svc?.name || 'Xizmat')
      .replace('{date}', new Date(apt.startAt).toLocaleDateString('uz'))
      .replace('{time}', new Date(apt.startAt).toLocaleTimeString('uz', { hour: '2-digit', minute: '2-digit' }));
    setMessage(rendered);
  }

  function copy() {
    navigator.clipboard.writeText(message);
    toast.success('Xabar nusxalandi');
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Eslatmalar</h1>
          <p className="text-muted-foreground mt-1">SMS va Telegram simulatsiyasi (yuborilmaydi)</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader><CardTitle>Bronni tanlang</CardTitle></CardHeader>
            <CardContent className="space-y-2 max-h-96 overflow-y-auto">
              {appts.map((a) => (
                <button
                  key={a.id}
                  onClick={() => selectAppointment(a)}
                  className={`w-full text-left p-3 rounded-lg border transition ${
                    selected?.id === a.id ? 'border-primary bg-primary/5' : 'hover:bg-secondary'
                  }`}
                >
                  <div className="flex justify-between">
                    <span className="font-medium text-sm">{a.appointmentNumber}</span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(a.startAt).toLocaleDateString('uz')}
                    </span>
                  </div>
                </button>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>SMS Preview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-2xl bg-secondary/50 p-4">
                <div className="flex items-center gap-2 mb-2 text-xs text-muted-foreground">
                  <MessageSquare className="h-3 w-3" />
                  SMS · Simulated (yuborilmaydi)
                </div>
                <p className="text-sm">{message || 'Bron tanlang...'}</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={copy}><Copy className="h-4 w-4" /> Nusxalash</Button>
                <Button onClick={() => toast.info('Simulated', { description: 'Haqiqiy SMS yuborilmadi.' })}>
                  <Send className="h-4 w-4" /> Yuborish (sim)
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
