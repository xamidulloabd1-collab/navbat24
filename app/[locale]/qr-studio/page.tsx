'use client';
import { useState, useRef } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { QRCodeCanvas } from 'qrcode.react';
import { Download, Copy, Link as LinkIcon } from 'lucide-react';
import { toast } from 'sonner';

const QR_TYPES = [
  { id: 'booking', label: 'Booking Page', url: (base: string) => `${base}/uz/booking` },
  { id: 'kiosk', label: 'Queue Kiosk', url: (base: string) => `${base}/uz/queue/kiosk` },
  { id: 'monitor', label: 'Queue Monitor', url: (base: string) => `${base}/uz/queue/monitor` },
  { id: 'custom', label: 'Custom URL', url: (base: string) => base },
];

export default function QRStudioPage() {
  const [type, setType] = useState('booking');
  const [customUrl, setCustomUrl] = useState('');
  const [size, setSize] = useState(300);
  const [fgColor, setFgColor] = useState('#000000');
  const [bgColor, setBgColor] = useState('#ffffff');
  const qrRef = useRef<HTMLDivElement>(null);

  const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
  const currentType = QR_TYPES.find((t) => t.id === type)!;
  const qrUrl = currentType.url(type === 'custom' ? customUrl : baseUrl);

  function downloadPNG() {
    const canvas = qrRef.current?.querySelector('canvas');
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `navbat24-qr-${type}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    toast.success('PNG yuklab olindi');
  }

  function copyUrl() {
    navigator.clipboard.writeText(qrUrl);
    toast.success('URL nusxalandi');
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">QR Studio</h1>
          <p className="text-muted-foreground mt-1">Booking va navbat uchun QR kodlar</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Sozlamalar</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>QR turi</Label>
                <Select value={type} onChange={(e) => setType(e.target.value)}>
                  {QR_TYPES.map((t) => (
                    <option key={t.id} value={t.id}>{t.label}</option>
                  ))}
                </Select>
              </div>

              {type === 'custom' && (
                <div>
                  <Label>URL manzil</Label>
                  <Input
                    value={customUrl}
                    onChange={(e) => setCustomUrl(e.target.value)}
                    placeholder="https://example.com"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>O'lcham (px)</Label>
                  <Input type="number" value={size} onChange={(e) => setSize(Number(e.target.value))} min={100} max={1000} />
                </div>
                <div>
                  <Label>Old fon</Label>
                  <Input type="color" value={fgColor} onChange={(e) => setFgColor(e.target.value)} />
                </div>
              </div>

              <div>
                <Label>Fon rangi</Label>
                <Input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} />
              </div>

              <div className="border-t pt-4">
                <Label className="text-xs text-muted-foreground">Encoded URL</Label>
                <div className="flex gap-2 mt-2">
                  <Input value={qrUrl} readOnly className="text-xs" />
                  <Button variant="outline" size="icon" onClick={copyUrl}>
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Ko'rinish</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center py-8 space-y-4">
              <div ref={qrRef} className="bg-white p-6 rounded-xl shadow-lg">
                <QRCodeCanvas
                  value={qrUrl || ' '}
                  size={size}
                  fgColor={fgColor}
                  bgColor={bgColor}
                  level="H"
                  includeMargin
                />
              </div>

              <div className="flex gap-2">
                <Button onClick={downloadPNG}>
                  <Download className="h-4 w-4" /> PNG yuklab olish
                </Button>
              </div>

              <p className="text-xs text-muted-foreground text-center max-w-xs">
                QR kod real URL'ga ishora qiladi. Skanerlanganda shu sahifa ochiladi.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
