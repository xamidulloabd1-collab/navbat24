'use client';
import { useState } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, FileText, FileSpreadsheet, File } from 'lucide-react';
import { db } from '@/lib/db/schema';
import { exportCSV } from '@/lib/export/csv';
import { exportAppointmentsListPDF, exportDailySchedulePDF } from '@/lib/export/pdf';
import { exportXLSX } from '@/lib/export/xlsx';
import { toast } from 'sonner';

export default function ReportsPage() {
  const [busy, setBusy] = useState(false);
  const [stats, setStats] = useState({ appts: 0, cust: 0, tickets: 0 });

  useState(() => {
    Promise.all([db.appointments.count(), db.customers.count(), db.queueTickets.count()]).then(([a, c, t]) => {
      setStats({ appts: a, cust: c, tickets: t });
    });
  });

  async function exportAppointmentsCSV() {
    setBusy(true);
    try {
      const appts = await db.appointments.toArray();
      exportCSV(appts.map((a) => ({
        '№': a.appointmentNumber,
        'Sana': new Date(a.startAt).toLocaleString('uz'),
        'Holat': a.status,
        'Narx': a.quotedPriceSnapshot,
        'Valyuta': a.currency,
      })), `appointments-${new Date().toISOString().slice(0, 10)}.csv`);
      toast.success('CSV yuklandi');
    } finally { setBusy(false); }
  }

  async function exportAppointmentsPDF() {
    setBusy(true);
    try {
      const appts = await db.appointments.toArray();
      exportAppointmentsListPDF(appts, 'Appointments Report');
      toast.success('PDF yuklandi');
    } finally { setBusy(false); }
  }

  async function exportDailyPDF() {
    setBusy(true);
    try {
      const today = new Date().toISOString().slice(0, 10);
      const appts = await db.appointments.where('startAt').startsWith(today).toArray();
      exportDailySchedulePDF(appts, today);
      toast.success('Kunlik PDF yuklandi');
    } finally { setBusy(false); }
  }

  async function exportFullXLSX() {
    setBusy(true);
    try {
      const [appointments, customers, services, employees, queueTickets] = await Promise.all([
        db.appointments.toArray(),
        db.customers.toArray(),
        db.services.toArray(),
        db.employees.toArray(),
        db.queueTickets.toArray(),
      ]);
      await exportXLSX(
        { filename: `navbat24-full-${new Date().toISOString().slice(0, 10)}.xlsx`, businessName: 'Nova Service Center' },
        { appointments, customers, services, employees, queueTickets }
      );
      toast.success('XLSX yuklandi');
    } finally { setBusy(false); }
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Hisobotlar</h1>
          <p className="text-muted-foreground mt-1">PDF, XLSX, CSV eksport — barchasi real</p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardContent className="pt-6 text-center">
              <div className="text-3xl font-bold text-indigo-500">{stats.appts}</div>
              <div className="text-xs text-muted-foreground mt-1">Bronlar</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 text-center">
              <div className="text-3xl font-bold text-emerald-500">{stats.cust}</div>
              <div className="text-xs text-muted-foreground mt-1">Mijozlar</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 text-center">
              <div className="text-3xl font-bold text-amber-500">{stats.tickets}</div>
              <div className="text-xs text-muted-foreground mt-1">Chiptalar</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-indigo-500" />
                PDF Hisobotlar
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button className="w-full justify-start" onClick={exportAppointmentsPDF} disabled={busy} variant="outline">
                <Download className="h-4 w-4" /> Barcha bronlar (A4 landscape)
              </Button>
              <Button className="w-full justify-start" onClick={exportDailyPDF} disabled={busy} variant="outline">
                <Download className="h-4 w-4" /> Bugungi jadval
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileSpreadsheet className="h-5 w-5 text-emerald-500" />
                Excel (XLSX)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button className="w-full justify-start" onClick={exportFullXLSX} disabled={busy}>
                <Download className="h-4 w-4" /> To'liq XLSX (6 sheets)
              </Button>
              <p className="text-xs text-muted-foreground">
                Summary, Appointments, Customers, Services, Employees, Queue
              </p>
            </CardContent>
          </Card>

          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <File className="h-5 w-5 text-amber-500" />
                CSV (Excel, Google Sheets)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Button className="w-full justify-start" onClick={exportAppointmentsCSV} disabled={busy} variant="outline">
                <Download className="h-4 w-4" /> Bronlar CSV (UTF-8 BOM)
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">
              <strong>Eslatma:</strong> Barcha fayllar <strong>real</strong> formatda yuklanadi (PDF, XLSX, CSV) — o'lchamlari va mazmuni to'g'ri. Unicode (uz/ru) qo'llab-quvvatlanadi.
            </p>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
