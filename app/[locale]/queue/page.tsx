'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { QrCode, Monitor, Users, Play, Check, SkipForward, ArrowRight, Volume2 } from 'lucide-react';
import { db } from '@/lib/db/schema';
import { callNextTicket, updateTicketStatus, estimateWaitingTime } from '@/lib/queue/engine';
import { toast } from 'sonner';
import type { QueueTicket, ServiceCounter } from '@/types';

export default function QueuePage() {
  const t = useTranslations('nav');
  const [counters, setCounters] = useState<ServiceCounter[]>([]);
  const [tickets, setTickets] = useState<QueueTicket[]>([]);
  const [waitTime, setWaitTime] = useState<number | null>(null);

  async function load() {
    const [c, tk] = await Promise.all([
      db.counters.toArray(),
      db.queueTickets.toArray(),
    ]);
    setCounters(c);
    setTickets(tk);
    setWaitTime(await estimateWaitingTime('br_nova_1'));
  }

  useEffect(() => {
    load();
    // Polling (BroadcastChannel bo'lmasa ham yangilanish)
    const interval = setInterval(load, 3000);
    return () => clearInterval(interval);
  }, []);

  const waiting = tickets.filter((t) => t.status === 'waiting');
  const called = tickets.filter((t) => t.status === 'called');
  const inService = tickets.filter((t) => t.status === 'in_service');
  const completed = tickets.filter((t) => t.status === 'completed');

  async function handleCallNext(counterId: string) {
    const result = await callNextTicket('br_nova_1', counterId);
    if (result.error) {
      toast.error(result.error);
    } else if (result.ticket) {
      toast.success(`Chaqirildi: ${result.ticket.ticketNumber}`);
      load();
    }
  }

  async function handleAction(ticketId: string, to: 'in_service' | 'completed' | 'skipped') {
    try {
      await updateTicketStatus(ticketId, to);
      toast.success('Holat yangilandi');
      load();
    } catch (e) {
      toast.error(String(e));
    }
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-3xl font-bold">{t('queue')}</h1>
            <p className="text-muted-foreground mt-1">
              {waiting.length} kutmoqda · {inService.length} xizmatda · Taxminiy kutish: {waitTime !== null ? `~${waitTime} daq` : 'N/A'}
            </p>
          </div>
          <div className="flex gap-2">
            <Link href="/uz/queue/kiosk">
              <Button variant="outline"><QrCode className="h-4 w-4" /> Kiosk</Button>
            </Link>
            <Link href="/uz/queue/monitor" target="_blank">
              <Button><Monitor className="h-4 w-4" /> Monitor</Button>
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-4">
          {[
            { label: 'Kutmoqda', count: waiting.length, color: 'text-amber-500' },
            { label: 'Chaqirilgan', count: called.length, color: 'text-blue-500' },
            { label: 'Xizmatda', count: inService.length, color: 'text-violet-500' },
            { label: 'Tugallangan', count: completed.length, color: 'text-emerald-500' },
          ].map((s) => (
            <Card key={s.label}>
              <CardContent className="pt-6">
                <div className={`text-3xl font-bold ${s.color}`}>{s.count}</div>
                <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Counters */}
        <div>
          <h2 className="text-xl font-semibold mb-3">Xizmat oynalari</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {counters.map((c) => {
              const currentTicket = tickets.find((t) => t.counterId === c.id && (t.status === 'called' || t.status === 'in_service'));
              return (
                <Card key={c.id}>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-lg">{c.name}</CardTitle>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      c.status === 'available' ? 'bg-emerald-500/15 text-emerald-600' :
                      c.status === 'busy' ? 'bg-violet-500/15 text-violet-600' :
                      c.status === 'calling' ? 'bg-blue-500/15 text-blue-600' :
                      'bg-gray-500/15 text-gray-600'
                    }`}>{c.status}</span>
                  </CardHeader>
                  <CardContent>
                    {currentTicket ? (
                      <div className="space-y-3">
                        <div className="text-4xl font-black text-center py-3 bg-secondary rounded-lg">
                          {currentTicket.ticketNumber}
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          {currentTicket.status === 'called' && (
                            <Button size="sm" onClick={() => handleAction(currentTicket.id, 'in_service')}>
                              <Play className="h-3 w-3" /> Boshlash
                            </Button>
                          )}
                          {currentTicket.status === 'in_service' && (
                            <Button size="sm" onClick={() => handleAction(currentTicket.id, 'completed')} className="col-span-2 bg-emerald-600 hover:bg-emerald-700">
                              <Check className="h-3 w-3" /> Tugallash
                            </Button>
                          )}
                          <Button size="sm" variant="outline" onClick={() => handleAction(currentTicket.id, 'skipped')}>
                            <SkipForward className="h-3 w-3" /> Skip
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="text-sm text-muted-foreground text-center py-6">Bo'sh</div>
                        <Button className="w-full" onClick={() => handleCallNext(c.id)} disabled={waiting.length === 0}>
                          <Volume2 className="h-4 w-4" /> Keyingisini chaqirish
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Waiting list */}
        <Card>
          <CardHeader>
            <CardTitle>Kutayotgan chiptalar</CardTitle>
          </CardHeader>
          <CardContent>
            {waiting.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">Navbat bo'sh</p>
            ) : (
              <div className="space-y-2">
                {waiting.slice(0, 10).map((t) => (
                  <div key={t.id} className="flex items-center justify-between p-3 rounded-lg border">
                    <div className="flex items-center gap-3">
                      <div className="text-xl font-bold w-16">{t.ticketNumber}</div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(t.createdAt).toLocaleTimeString('uz', { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                    <span className="text-xs text-amber-600">Kutmoqda</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
