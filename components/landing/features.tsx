'use client';
import { Calendar, ListOrdered, Users, BarChart3, QrCode, Bell } from 'lucide-react';

const features = [
  { icon: Calendar, title: 'Smart Booking Engine', desc: 'Real-time availability generation with conflict prevention, buffers, and timezone support.' },
  { icon: ListOrdered, title: 'Electronic Queue', desc: 'Smart dispatch with live monitor, kiosk mode, and audio announcements.' },
  { icon: Users, title: 'Employee Scheduling', desc: 'Flexible shifts, breaks, time-off, and multi-branch assignments.' },
  { icon: BarChart3, title: 'Advanced Analytics', desc: 'Revenue, utilization, wait times, and queue performance — from real local data.' },
  { icon: QrCode, title: 'QR Studio', desc: 'Generate branded QR posters for booking, queue, and branch info.' },
  { icon: Bell, title: 'Reminder Simulations', desc: 'SMS & Telegram previews with template variables. No fake API calls.' },
];

export function Features() {
  return (
    <section id="features" className="py-24 bg-secondary/20">
      <div className="container">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything you need to run your business</h2>
          <p className="text-muted-foreground text-lg">One platform. No backend required.</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="group rounded-xl border bg-card p-6 transition-all hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5">
              <div className="inline-flex rounded-lg bg-primary/10 p-3 mb-4 group-hover:bg-primary/20 transition-colors">
                <f.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
