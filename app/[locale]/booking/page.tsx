'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Logo } from '@/components/layout/logo';
import { BookingWizard } from '@/components/booking/booking-wizard';
import { db } from '@/lib/db/schema';
import type { Service, Employee } from '@/types';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function BookingPage() {
  const router = useRouter();
  const [services, setServices] = useState<Service[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    async function load() {
      const [s, e] = await Promise.all([
        db.services.filter(x => x.active && x.bookingEnabled).toArray(),
        db.employees.filter(x => x.active).toArray(),
      ]);
      setServices(s);
      setEmployees(e);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Yuklanmoqda...</div>;
  }

  if (confirmed) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-emerald-50 to-background">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="inline-flex rounded-full bg-emerald-500/10 p-6">
            <CheckCircle2 className="h-16 w-16 text-emerald-500" />
          </div>
          <h1 className="text-3xl font-bold">Bron qabul qilindi!</h1>
          <p className="text-muted-foreground">Sizning broningiz muvaffaqiyatli yaratildi. Xizmat vaqtida kelishingizni so'raymiz.</p>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => { setConfirmed(false); }}>
              Yana bron qilish
            </Button>
            <Button onClick={() => router.push('/uz/dashboard')}>
              Dashboard <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary/20">
      <div className="border-b bg-card">
        <div className="container flex items-center justify-between h-16">
          <Logo size="md" />
          <span className="text-xs text-muted-foreground">Local Booking Demo</span>
        </div>
      </div>
      <div className="container py-12">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">Bron qilish</h1>
            <p className="text-muted-foreground">Nova Service Center · 5 qadamda</p>
          </div>
          <BookingWizard services={services} employees={employees} onComplete={() => setConfirmed(true)} />
        </div>
      </div>
    </div>
  );
}
