'use client';
import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, Legend, CartesianGrid } from 'recharts';
import { db } from '@/lib/db/schema';
import { TrendingUp, DollarSign, Calendar, Users } from 'lucide-react';
import type { Appointment } from '@/types';

export default function AnalyticsPage() {
  const [appts, setAppts] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const all = await db.appointments.toArray();
      setAppts(all);
      setLoading(false);
    }
    load();
  }, []);

  // Metrics
  const total = appts.length;
  const completed = appts.filter((a) => a.status === 'completed').length;
  const cancelled = appts.filter((a) => a.status === 'cancelled').length;
  const scheduledValue = appts
    .filter((a) => a.status !== 'cancelled')
    .reduce((sum, a) => sum + a.quotedPriceSnapshot, 0);

  // Status distribution
  const statusData = [
    { name: 'Completed', value: completed, color: '#10B981' },
    { name: 'Confirmed', value: appts.filter((a) => a.status === 'confirmed').length, color: '#4F46E5' },
    { name: 'Pending', value: appts.filter((a) => a.status === 'pending').length, color: '#F59E0B' },
    { name: 'Cancelled', value: cancelled, color: '#EF4444' },
  ].filter((d) => d.value > 0);

  // Daily revenue (last 7 days)
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toISOString().slice(0, 10);
    const dayAppts = appts.filter((a) => a.startAt.startsWith(dateStr) && a.status === 'completed');
    return {
      date: d.toLocaleDateString('uz', { weekday: 'short', day: 'numeric' }),
      revenue: dayAppts.reduce((sum, a) => sum + a.quotedPriceSnapshot, 0),
      count: dayAppts.length,
    };
  });

  // Bookings by day (all)
  const weekData = last7.map((d) => ({ day: d.date, bookings: d.count }));

  if (loading) return <AppShell><div>Yuklanmoqda...</div></AppShell>;

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Analytics</h1>
          <p className="text-muted-foreground mt-1">Haqiqiy ma'lumotlardan hisoblangan</p>
        </div>

        {/* KPI Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="pb-2 flex-row items-center justify-between">
              <CardTitle className="text-sm">Jami bronlar</CardTitle>
              <Calendar className="h-4 w-4 text-indigo-500" />
            </CardHeader>
            <CardContent><div className="text-2xl font-bold">{total}</div></CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2 flex-row items-center justify-between">
              <CardTitle className="text-sm">Tugallangan</CardTitle>
              <TrendingUp className="h-4 w-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{completed}</div>
              <div className="text-xs text-muted-foreground">{total > 0 ? Math.round((completed / total) * 100) : 0}%</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2 flex-row items-center justify-between">
              <CardTitle className="text-sm">Rejalashtirilgan</CardTitle>
              <DollarSign className="h-4 w-4 text-violet-500" />
            </CardHeader>
            <CardContent><div className="text-2xl font-bold">{(scheduledValue / 1000).toFixed(0)}k UZS</div></CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2 flex-row items-center justify-between">
              <CardTitle className="text-sm">Bekor qilingan</CardTitle>
              <Users className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{cancelled}</div>
              <div className="text-xs text-muted-foreground">{total > 0 ? Math.round((cancelled / total) * 100) : 0}%</div>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader><CardTitle>Daromad (7 kun)</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={last7}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8 }} />
                  <Line type="monotone" dataKey="revenue" stroke="#4F46E5" strokeWidth={2.5} dot={{ fill: '#4F46E5' }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Bron holati</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                    {statusData.map((d, i) => <Cell key={i} fill={d.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8 }} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader><CardTitle>Kunlik bronlar soni</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={weekData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8 }} />
                  <Bar dataKey="bookings" fill="#8B5CF6" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
