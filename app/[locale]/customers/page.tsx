'use client';
import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Trash2, Search, Phone, Mail } from 'lucide-react';
import { db } from '@/lib/db/schema';
import { generateId } from '@/lib/utils';
import { toast } from 'sonner';
import type { Customer } from '@/types';

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [query, setQuery] = useState('');
  const [form, setForm] = useState({ displayName: '', phone: '', email: '' });

  async function load() {
    setCustomers(await db.customers.toArray());
  }

  useEffect(() => { load(); }, []);

  async function save() {
    if (!form.displayName.trim()) { toast.error('Ism kerak'); return; }
    const c: Customer = {
      id: generateId('cust'),
      workspaceId: 'ws_demo_nova',
      displayName: form.displayName,
      phone: form.phone || undefined,
      email: form.email || undefined,
      preferredLanguage: 'uz',
      tags: [],
      active: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await db.customers.add(c);
    toast.success('Mijoz yaratildi');
    setShowForm(false);
    setForm({ displayName: '', phone: '', email: '' });
    load();
  }

  async function remove(id: string) {
    if (!confirm('O\'chirishni tasdiqlaysizmi?')) return;
    await db.customers.delete(id);
    toast.success('O\'chirildi');
    load();
  }

  const filtered = customers.filter((c) =>
    c.displayName.toLowerCase().includes(query.toLowerCase()) ||
    (c.phone && c.phone.includes(query)) ||
    (c.email && c.email.toLowerCase().includes(query.toLowerCase()))
  );

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Mijozlar</h1>
            <p className="text-muted-foreground mt-1">{customers.length} ta</p>
          </div>
          <Button onClick={() => setShowForm(!showForm)}>
            <Plus className="h-4 w-4" /> Yangi mijoz
          </Button>
        </div>

        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Qidirish..." value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9" />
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
                  <Label>Telefon</Label>
                  <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+998..." />
                </div>
              </div>
              <div>
                <Label>Email</Label>
                <Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} type="email" />
              </div>
              <div className="flex gap-2">
                <Button onClick={save}>Saqlash</Button>
                <Button variant="outline" onClick={() => setShowForm(false)}>Bekor</Button>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardContent className="p-0">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-secondary/50">
                  <th className="text-left p-4 text-sm">Ism</th>
                  <th className="text-left p-4 text-sm">Telefon</th>
                  <th className="text-left p-4 text-sm">Email</th>
                  <th className="text-right p-4 text-sm">Amal</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={4} className="p-12 text-center text-muted-foreground">Mijozlar yo'q</td></tr>
                ) : filtered.map((c) => (
                  <tr key={c.id} className="border-b last:border-0 hover:bg-secondary/30">
                    <td className="p-4 text-sm font-medium">{c.displayName}</td>
                    <td className="p-4 text-sm">
                      {c.phone ? <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{c.phone}</span> : '—'}
                    </td>
                    <td className="p-4 text-sm">
                      {c.email ? <span className="flex items-center gap-1"><Mail className="h-3 w-3" />{c.email}</span> : '—'}
                    </td>
                    <td className="p-4 text-right">
                      <Button variant="ghost" size="icon" onClick={() => remove(c.id)}>
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
