'use client';
import { useState } from 'react';
import { generateDemoData } from '@/lib/demo/data-generator';
import { Button } from '@/components/ui/button';
import { Sparkles, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useWorkspaceStore } from '@/stores/workspace-store';

export function DemoSeed() {
  const [loading, setLoading] = useState(false);
  const { setWorkspace } = useWorkspaceStore();

  async function handleSeed() {
    setLoading(true);
    try {
      const ws = await generateDemoData();
      setWorkspace(ws);
      toast.success('Demo ma\'lumotlar yuklandi', {
        description: 'Nova Service Center tayyor. Dashboard yangilanmoqda...',
      });
      setTimeout(() => window.location.reload(), 1000);
    } catch (e) {
      console.error(e);
      toast.error('Xatolik yuz berdi', { description: String(e) });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-xl border-2 border-dashed border-primary/30 bg-primary/5 p-6 text-center">
      <div className="inline-flex rounded-full bg-primary/10 p-3 mb-3">
        <Sparkles className="h-6 w-6 text-primary" />
      </div>
      <h3 className="font-semibold mb-1">Demo ma&apos;lumotlarni yuklash</h3>
      <p className="text-sm text-muted-foreground mb-4 max-w-md mx-auto">
        Nova Service Center — 2 filial, 4 xodim, 50 mijoz, 50 bron, 20 navbat chiptalari
      </p>
      <Button onClick={handleSeed} disabled={loading}>
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
        {loading ? 'Yuklanmoqda...' : 'Demo yuklash'}
      </Button>
    </div>
  );
}
