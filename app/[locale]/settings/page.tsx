'use client';
import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { db } from '@/lib/db/schema';
import { toast } from 'sonner';
import { Download, Trash2, Database } from 'lucide-react';

export default function SettingsPage() {
  const [counts, setCounts] = useState({ appointments: 0, customers: 0, tickets: 0, services: 0 });

  async function refresh() {
    const [a, c, t, s] = await Promise.all([
      db.appointments.count(), db.customers.count(), db.queueTickets.count(), db.services.count(),
    ]);
    setCounts({ appointments: a, customers: c, tickets: t, services: s });
  }

  useEffect(() => { refresh(); }, []);

  async function backup() {
    const data = {
      workspace: await db.workspaces.toArray(),
      branches: await db.branches.toArray(),
      services: await db.services.toArray(),
      employees: await db.employees.toArray(),
      customers: await db.customers.toArray(),
      appointments: await db.appointments.toArray(),
      queueTickets: await db.queueTickets.toArray(),
      counters: await db.counters.toArray(),
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `navbat24-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    toast.success('Backup yuklandi');
  }

  async function reset() {
    if (!confirm('Barcha ma\'lumotlar o\'chiriladi. Davom eting?')) return;
    await db.delete();
    await db.open();
    toast.success('Ma\'lumotlar tozalandi');
    setTimeout(() => window.location.reload(), 1000);
  }

  return (
    <AppShell>
      <div className="space-y-6 max-w-3xl">
        <div>
          <h1 className="text-3xl font-bold">Sozlamalar</h1>
          <p className="text-muted-foreground mt-1">Local ma'lumotlar boshqaruvi</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5 text-indigo-500" />
              Local ma'lumotlar
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 rounded-lg bg-secondary/50">
                <div className="text-2xl font-bold">{counts.appointments}</div>
                <div className="text-xs text-muted-foreground">Bronlar</div>
              </div>
              <div className="text-center p-4 rounded-lg bg-secondary/50">
                <div className="text-2xl font-bold">{counts.customers}</div>
                <div className="text-xs text-muted-foreground">Mijozlar</div>
              </div>
              <div className="text-center p-4 rounded-lg bg-secondary/50">
                <div className="text-2xl font-bold">{counts.tickets}</div>
                <div className="text-xs text-muted-foreground">Chiptalar</div>
              </div>
              <div className="text-center p-4 rounded-lg bg-secondary/50">
                <div className="text-2xl font-bold">{counts.services}</div>
                <div className="text-xs text-muted-foreground">Xizmatlar</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Backup</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Barcha ma'lumotlarni JSON formatda yuklab oling. Keyinchalik tiklash uchun saqlang.
            </p>
            <Button onClick={backup} variant="outline">
              <Download className="h-4 w-4" /> Backup yuklab olish
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-red-500">Danger Zone</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-3">
              Barcha local ma'lumotlarni o'chirish. Qaytarib bo'lmaydi.
            </p>
            <Button onClick={reset} variant="destructive">
              <Trash2 className="h-4 w-4" /> Hammasini o'chirish
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
