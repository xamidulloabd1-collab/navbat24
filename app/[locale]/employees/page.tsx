'use client';
import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Plus, Trash2, UserCog } from 'lucide-react';
import { db } from '@/lib/db/schema';
import { generateId } from '@/lib/utils';
import { toast } from 'sonner';
import type { Employee, Service, Branch } from '@/types';

const DEFAULT_SCHEDULE = {
  monday: [{ start: '09:00', end: '18:00' }],
  tuesday: [{ start: '09:00', end: '18:00' }],
  wednesday: [{ start: '09:00', end: '18:00' }],
  thursday: [{ start: '09:00', end: '18:00' }],
  friday: [{ start: '09:00', end: '18:00' }],
  saturday: [{ start: '10:00', end: '16:00' }],
  sunday: [],
};

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    displayName: '', position: '', color: '#4F46E5', branchId: '', serviceIds: [] as string[],
  });

  async function load() {
    const [e, s, b] = await Promise.all([
      db.employees.toArray(),
      db.services.toArray(),
      db.branches.toArray(),
    ]);
    setEmployees(e);
    setServices(s);
    setBranches(b);
  }

  useEffect(() => { load(); }, []);

  async function save() {
    if (!form.displayName.trim()) { toast.error('Ism kerak'); return; }
    const emp: Employee = {
      id: generateId('emp'),
      workspaceId: 'ws_demo_nova',
      displayName: form.displayName,
      position: form.position,
      branchIds: form.branchId ? [form.branchId] : [],
      serviceIds: form.serviceIds,
      schedule: DEFAULT_SCHEDULE,
      color: form.color,
      bookingEnabled: true,
      active: true,
      createdAt: new Date().toISOString(),
    };
    await db.employees.add(emp);
    toast.success('Xodim yaratildi');
    setShowForm(false);
    setForm({ displayName: '', position: '', color: '#4F46E5', branchId: '', serviceIds: [] });
    load();
  }

  async function remove(id: string) {
    if (!confirm('O\'chirishni tasdiqlaysizmi?')) return;
    await db.employees.delete(id);
    toast.success('O\'chirildi');
    load();
  }

  function toggleService(id: string) {
    setForm((f) => ({
      ...f,
      serviceIds: f.serviceIds.includes(id) ? f.serviceIds.filter((x) => x !== id) : [...f.serviceIds, id],
    }));
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Xodimlar</h1>
            <p className="text-muted-foreground mt-1">{employees.length} ta</p>
          </div>
          <Button onClick={() => setShowForm(!showForm)}>
            <Plus className="h-4 w-4" /> Yangi xodim
          </Button>
        </div>

        {showForm && (
          <Card>
            <CardContent className="pt-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Ism *</Label>
                  <Input value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} />
                </div>
                <div>
                  <Label>Lavozim</Label>
                  <Input value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Filial</Label>
                  <Select value={form.branchId} onChange={(e) => setForm({ ...form, branchId: e.target.value })}>
                    <option value="">Tanlang</option>
                    {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </Select>
                </div>
                <div>
                  <Label>Rang</Label>
                  <Input type="color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} />
                </div>
              </div>
              <div>
                <Label>Xizmatlar</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {services.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => toggleService(s.id)}
                      className={`px-3 py-1 rounded-full text-xs border ${
                        form.serviceIds.includes(s.id) ? 'bg-primary text-primary-foreground border-primary' : 'hover:bg-secondary'
                      }`}
                    >
                      {s.name}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <Button onClick={save}>Saqlash</Button>
                <Button variant="outline" onClick={() => setShowForm(false)}>Bekor</Button>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {employees.map((e) => (
            <Card key={e.id}>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold" style={{ background: e.color }}>
                      {e.displayName.charAt(0)}
                    </div>
                    <div>
                      <div className="font-semibold">{e.displayName}</div>
                      <div className="text-xs text-muted-foreground">{e.position || 'Xodim'}</div>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => remove(e.id)}>
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
                <div className="mt-3 text-xs text-muted-foreground">
                  {e.serviceIds.length} xizmat · {e.branchIds.length} filial
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
