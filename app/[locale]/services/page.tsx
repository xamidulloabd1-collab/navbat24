'use client';
import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Trash2, Edit } from 'lucide-react';
import { db } from '@/lib/db/schema';
import { generateId } from '@/lib/utils';
import { toast } from 'sonner';
import type { Service } from '@/types';

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', durationMinutes: 30, basePrice: 50000 });

  async function load() {
    setServices(await db.services.toArray());
  }

  useEffect(() => { load(); }, []);

  async function save() {
    if (!form.name) { toast.error('Nom kerak'); return; }
    const svc: Service = {
      id: generateId('srv'),
      workspaceId: 'ws_demo_nova',
      name: form.name,
      durationMinutes: form.durationMinutes,
      prepBuffer: 0,
      cleanupBuffer: 5,
      basePrice: form.basePrice,
      currency: 'UZS',
      assignedEmployeeIds: [],
      availableBranchIds: ['br_nova_1'],
      bookingEnabled: true,
      walkInEnabled: true,
      active: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await db.services.add(svc);
    toast.success('Xizmat yaratildi');
    setShowForm(false);
    setForm({ name: '', durationMinutes: 30, basePrice: 50000 });
    load();
  }

  async function remove(id: string) {
    if (!confirm('O\'chirishni tasdiqlaysizmi?')) return;
    await db.services.delete(id);
    toast.success('O\'chirildi');
    load();
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Xizmatlar</h1>
            <p className="text-muted-foreground mt-1">{services.length} ta</p>
          </div>
          <Button onClick={() => setShowForm(!showForm)}>
            <Plus className="h-4 w-4" /> Yangi xizmat
          </Button>
        </div>

        {showForm && (
          <Card>
            <CardContent className="pt-6 space-y-4">
              <div>
                <Label>Nomi</Label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Davomiyligi (min)</Label>
                  <Input type="number" value={form.durationMinutes} onChange={(e) => setForm({ ...form, durationMinutes: Number(e.target.value) })} />
                </div>
                <div>
                  <Label>Narx (UZS)</Label>
                  <Input type="number" value={form.basePrice} onChange={(e) => setForm({ ...form, basePrice: Number(e.target.value) })} />
                </div>
              </div>
              <div className="flex gap-2">
                <Button onClick={save}>Saqlash</Button>
                <Button variant="outline" onClick={() => setShowForm(false)}>Bekor</Button>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <Card key={s.id}>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="font-semibold">{s.name}</div>
                    <div className="text-xs text-muted-foreground">{s.durationMinutes} daqiqa</div>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => remove(s.id)}>
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
                <div className="text-lg font-bold text-primary">{s.basePrice.toLocaleString()} UZS</div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
