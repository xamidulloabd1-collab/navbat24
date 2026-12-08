'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, CheckCircle2, Printer, X } from 'lucide-react';
import { db } from '@/lib/db/schema';
import { createTicket, estimateWaitingTime } from '@/lib/queue/engine';
import type { Service } from '@/types';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

export default function QueueKioskPage() {
  const router = useRouter();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [ticket, setTicket] = useState<{ number: string; wait: number | null } | null>(null);
  const [issuing, setIssuing] = useState(false);

  useEffect(() => {
    db.services.filter((s) => s.active && s.walkInEnabled).toArray().then((s) => {
      setServices(s);
      setLoading(false);
    });
  }, []);

  // Auto-reset after 30s on ticket screen
  useEffect(() => {
    if (!ticket) return;
    const t = setTimeout(() => setTicket(null), 30000);
    return () => clearTimeout(t);
  }, [ticket]);

  async function issueTicket() {
    if (!selectedService) return;
    setIssuing(true);
    try {
      const t = await createTicket({
        workspaceId: 'ws_demo_nova',
        branchId: 'br_nova_1',
        serviceId: selectedService.id,
      });
      const wait = await estimateWaitingTime('br_nova_1');
      setTicket({ number: t.ticketNumber, wait });
      toast.success('Chipta yaratildi');
    } catch (e) {
      toast.error('Xatolik', { description: String(e) });
    } finally {
      setIssuing(false);
    }
  }

  if (loading) return <div className="h-screen flex items-center justify-center text-2xl">Yuklanmoqda...</div>;

  // Ticket screen
  if (ticket) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-600 to-violet-600 flex flex-col items-center justify-center p-8 text-white">
        <div className="text-center space-y-6">
          <CheckCircle2 className="h-24 w-24 mx-auto opacity-90" />
          <h1 className="text-3xl font-semibold">Chiptangiz tayyor!</h1>
          <div className="text-8xl font-black tracking-tight bg-white text-indigo-600 rounded-3xl px-12 py-6 shadow-2xl">
            {ticket.number}
          </div>
          {ticket.wait !== null && (
            <p className="text-xl opacity-90">Taxminiy kutish: ~{ticket.wait} daqiqa</p>
          )}
          <p className="text-sm opacity-75">Iltimos, ekranni kuzatib boring</p>
          <div className="flex gap-3 pt-4">
            <Button variant="secondary" onClick={() => window.print()}>
              <Printer className="h-5 w-5" /> Chop etish
            </Button>
            <Button variant="secondary" onClick={() => setTicket(null)}>
              <X className="h-5 w-5" /> Yopish
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Service selection
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-black mb-3">Navbat olish</h1>
          <p className="text-lg text-muted-foreground">Xizmatni tanlang va chipta oling</p>
        </div>

        <div className="grid md:grid-cols-2 gap-4 mb-8">
          {services.map((s) => (
            <button
              key={s.id}
              onClick={() => setSelectedService(s)}
              className={`p-8 rounded-2xl border-4 transition-all text-left ${
                selectedService?.id === s.id
                  ? 'border-primary bg-primary/5 scale-105'
                  : 'border-transparent bg-card hover:border-primary/30'
              }`}
            >
              <div className="text-2xl font-bold mb-2">{s.name}</div>
              <div className="text-sm text-muted-foreground">
                {s.durationMinutes} daqiqa · {s.basePrice.toLocaleString()} UZS
              </div>
            </button>
          ))}
        </div>

        <Button
          size="lg"
          className="w-full h-20 text-2xl"
          disabled={!selectedService || issuing}
          onClick={issueTicket}
        >
          {issuing ? 'Yaratilmoqda...' : 'Chipta olish'}
        </Button>

        <div className="mt-6 text-center">
          <Button variant="ghost" onClick={() => router.push('/uz/queue')}>
            <ArrowLeft className="h-4 w-4" /> Orqaga
          </Button>
        </div>
      </div>
    </div>
  );
}
