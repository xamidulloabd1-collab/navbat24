'use client';
import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Search } from 'lucide-react';
import { db } from '@/lib/db/schema';
import { Input } from '@/components/ui/input';
import type { Appointment } from '@/types';

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [query, setQuery] = useState('');

  useEffect(() => {
    db.appointments.orderBy('startAt').reverse().limit(100).toArray().then(setAppointments);
  }, []);

  const filtered = appointments.filter(a =>
    a.appointmentNumber.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Bronlar</h1>
            <p className="text-muted-foreground mt-1">{appointments.length} ta jami</p>
          </div>
          <Button><Plus className="h-4 w-4" /> Yangi bron</Button>
        </div>

        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Bron raqami bo'yicha qidirish..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-secondary/50">
                    <th className="text-left p-4 text-sm font-medium">№</th>
                    <th className="text-left p-4 text-sm font-medium">Vaqt</th>
                    <th className="text-left p-4 text-sm font-medium">Holat</th>
                    <th className="text-left p-4 text-sm font-medium">Narx</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr><td colSpan={4} className="p-12 text-center text-muted-foreground text-sm">Ma&apos;lumot yo&apos;q. Demo yuklang.</td></tr>
                  ) : filtered.map((a) => (
                    <tr key={a.id} className="border-b last:border-0 hover:bg-secondary/30">
                      <td className="p-4 text-sm font-medium">{a.appointmentNumber}</td>
                      <td className="p-4 text-sm">
                        {new Date(a.startAt).toLocaleString('uz', { dateStyle: 'short', timeStyle: 'short' })}
                      </td>
                      <td className="p-4">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${a.status === 'completed' ? 'bg-emerald-500/15 text-emerald-600' : a.status === 'confirmed' ? 'bg-blue-500/15 text-blue-600' : a.status === 'cancelled' ? 'bg-red-500/15 text-red-600' : 'bg-amber-500/15 text-amber-600'}`}>
                          {a.status}
                        </span>
                      </td>
                      <td className="p-4 text-sm font-medium">{a.quotedPriceSnapshot.toLocaleString()} UZS</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
