'use client';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/layout/logo';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { LocaleSwitcher } from '@/components/layout/locale-switcher';
import { ArrowRight, Calendar, ListOrdered, BarChart3, CheckCircle2 } from 'lucide-react';

export default function LandingPage() {
  const t = useTranslations();

  const features = [
    { icon: Calendar, title: 'Online Booking', desc: 'Customers book 24/7 with real availability.' },
    { icon: ListOrdered, title: 'Electronic Queue', desc: 'Smart queue dispatch with live monitor.' },
    { icon: BarChart3, title: 'Analytics', desc: 'Track revenue, wait times, and utilization.' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/30">
      <nav className="container flex items-center justify-between py-5">
        <Logo size="md" />
        <div className="flex items-center gap-3">
          <LocaleSwitcher />
          <ThemeToggle />
          <Link href="/dashboard">
            <Button size="sm">
              {t('landing.ctaStart')}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </nav>

      <section className="container py-20 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border bg-card px-4 py-1.5 text-xs font-medium mb-6">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
          <span>Frontend-only · No backend required</span>
        </div>
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight max-w-4xl mx-auto mb-6">
          {t('landing.heroTitle')}
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
          {t('landing.heroSubtitle')}
        </p>
        <div className="flex flex-wrap gap-3 justify-center">
          <Link href="/dashboard">
            <Button size="lg">
              {t('landing.ctaStart')}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/booking">
            <Button size="lg" variant="outline">
              {t('landing.ctaDemo')}
            </Button>
          </Link>
        </div>
      </section>

      <section className="container py-16">
        <div className="grid gap-6 md:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="rounded-xl border bg-card p-6">
              <div className="inline-flex rounded-lg bg-primary/10 p-2.5 mb-4">
                <f.icon className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t mt-20">
        <div className="container py-8 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Logo size="sm" />
          </div>
          <p>© {new Date().getFullYear()} Navbat24. Local demonstration.</p>
        </div>
      </footer>
    </div>
  );
}
