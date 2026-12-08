'use client';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

const faqs = [
  { q: 'Do I need a backend?', a: 'No. Navbat24 is a 100% frontend application. All data is stored locally in IndexedDB. No server, no database, no API keys.' },
  { q: 'How does booking conflict prevention work?', a: 'Our scheduling engine uses half-open time intervals and validates every booking against employee schedules, breaks, time-off, and existing appointments — atomically inside IndexedDB transactions.' },
  { q: 'Can customers book from their phones?', a: 'The booking interface works in the same browser. For real cross-device booking, a future backend integration is required. We label this clearly in the UI.' },
  { q: 'Is my data safe?', a: 'Your data stays in your browser. Clearing browser data will remove records — always use the backup feature. This is a local demonstration, not a production database.' },
  { q: 'Does it work in Russian and English?', a: 'Yes. Full interface support for Uzbek, Russian, and English — with instant language switching, localized dates, currencies, and calendar labels.' },
];

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="py-24 bg-secondary/20">
      <div className="container max-w-3xl">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Frequently asked questions</h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <div key={i} className="rounded-xl border bg-card overflow-hidden">
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="flex w-full items-center justify-between p-5 text-left font-medium hover:bg-secondary/50 transition-colors"
              >
                {faq.q}
                <ChevronDown className={cn('h-5 w-5 transition-transform', open === i && 'rotate-180')} />
              </button>
              {open === i && (
                <div className="px-5 pb-5 text-sm text-muted-foreground leading-relaxed">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
