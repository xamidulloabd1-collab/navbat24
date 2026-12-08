'use client';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { ArrowRight, CheckCircle2, PlayCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export function Hero() {
  const t = useTranslations();

  return (
    <section className="relative overflow-hidden pt-24 pb-32">
      {/* Background gradient */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-500/20 via-background to-background" />
      
      <div className="container text-center max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 rounded-full border bg-card px-4 py-1.5 text-xs font-medium mb-8 shadow-sm"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          <span>Frontend-only · No backend required · 100% Local</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight mb-6 bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent"
        >
          {t('landing.heroTitle')}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10"
        >
          {t('landing.heroSubtitle')}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-wrap gap-4 justify-center"
        >
          <Link href="/uz/dashboard">
            <Button size="lg" className="h-12 px-8 text-base shadow-lg shadow-primary/25">
              {t('landing.ctaStart')}
              <ArrowRight className="h-5 w-5" />
            </Button>
          </Link>
          <Link href="/uz/booking">
            <Button size="lg" variant="outline" className="h-12 px-8 text-base">
              <PlayCircle className="h-5 w-5" />
              {t('landing.ctaDemo')}
            </Button>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
