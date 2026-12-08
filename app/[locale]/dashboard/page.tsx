'use client';
import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, Users, ListOrdered, TrendingUp, Clock, CheckCircle2 } from 'lucide-react';
import { db } from '@/lib/db/schema';
import { DemoSeed } from '@/components/dashboard/demo-seed';
import { useWorkspaceStore } from '@/stores/workspace-store';
import type { Appointment, QueueTicket } from '@/types';

export default function DashboardPage() {
  const t = useTranslations('nav');
  const { workspace } = useWorkspaceStore();
  const [stats, setStats] = useState({
    todayAppointments: 0,
    completed: 0,
    waiting: 0,
    scheduledValue: 0,
    employees: 0,
    customers: 0,
  });
  const [todayAppointments, setTodayAppointments] = useState<Appointment[]>([]);
  const [recentCustomers, setRecentCustomers] = useState<{ name: string; id: string }[]>([]);

  useEffect(() => {
    async function load() {
      const today = new Date().toISOString().slice(0, 10);
      const startIso = `${today}T00:00:00Z`;
      const endIso = `${today}T23:59:59Z`;

      const [appts, tickets, employees, customers] = await Promise.all([
        db.appointments.where('startAt').between(startIso, endIso, true, true).toArray(),
        db.queueTickets.toArray(),
        db.employees.filter(e => e.active).count(),
        db.customers.filter(c => c.active).count(),
      ]);

      const completed = appts.filter(a => a.status === 'completed').length;
      const waiting = tickets.filter((t: QueueTicket) => t.status === 'waiting').length;
      const scheduledValue = appts
        .filter(a => a.status !== 'cancelled' && a.status !== 'no_show')
        .reduce((sum, a) => sum + a.quotedPriceSnapshot, 0);

      setStats({
        todayAppointments: appts.length,
        completed,
        waiting,
        scheduledValue,
        employees,
        customers,
      });

      setTodayAppointments(appts.sort((a, b) => a.startAt.localeCompare(b.startAt)).slice(0, 5));

      const cust = await db.customers.limit(5).toArray();
      setRecentCustomers(cust.map(c => ({ name: c.displayName, id: c.id })));
    }
    load();
  }, [workspace]);

  const metrics = [
    { label: "Today&apos;s Appointments", value: stats.todayAppointments.toString(), icon: Calendar, color: 'text-indigo-500' },
    { label: 'Waiting Customers', value: stats.waiting.toString(), icon: ListOrdered, color: 'text-amber-500' },
    { label: 'Active Employees', value: stats.employees.toString(), icon: Users, color: 'text-emerald-500' },
    { label: 'Scheduled Value', value: `${stats.scheduledValue.toLocaleString()} UZS`, icon: TrendingUp, color: 'text-violet-500' },
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">{t('home')}</h1>
          <p className="text-muted-foreground mt-1">
            {workspace ? `${workspace.name} · ${workspace.currency}` : 'Welcome to Navbat24'}
          </p>
        </div>

        {!workspace && <DemoSeed />}

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {metrics.map((m) => (
            <Card key={m.label}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{m.label}</CardTitle>
                <m.icon className={`h-4 w-4 ${m.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{m.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Today&apos;s Schedule</CardTitle>
            </CardHeader>
            <CardContent>
              {todayAppointments.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No appointments today</p>
              ) : (
                <div className="space-y-3">
                  {todayAppointments.map((a) => (
                    <div key={a.id} className="flex items-center gap-3 rounded-lg border p-3">
                      <Clock className="h-4 w-4 text-muted-foreground shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{a.appointmentNumber}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(a.startAt).toLocaleTimeString('uz', { hour: '2-digit', minute: '2-digit' })} – {new Date(a.endAt).toLocaleTimeString('uz', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${a.status === 'completed' ? 'bg-emerald-500/15 text-emerald-600' : a.status === 'confirmed' ? 'bg-blue-500/15 text-blue-600' : 'bg-amber-500/15 text-amber-600'}`}>
                        {a.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Recent Customers</CardTitle>
            </CardHeader>
            <CardContent>
              {recentCustomers.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No customers yet</p>
              ) : (
                <div className="space-y-2">
                  {recentCustomers.map((c) => (
                    <div key={c.id} className="flex items-center gap-3 rounded-lg p-2 hover:bg-secondary transition-colors">
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary">
                        {c.name.charAt(0)}
                      </div>
                      <span className="text-sm font-medium">{c.name}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
