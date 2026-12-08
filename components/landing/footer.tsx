import Link from 'next/link';
import { Logo } from '@/components/layout/logo';

export function Footer() {
  return (
    <footer className="border-t py-12">
      <div className="container">
        <div className="grid gap-8 md:grid-cols-4 mb-8">
          <div className="col-span-2 md:col-span-1">
            <Logo size="sm" />
            <p className="text-sm text-muted-foreground mt-3">
              Less waiting. More control over your time.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-3">Product</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="#features" className="hover:text-foreground">Features</Link></li>
              <li><Link href="#pricing" className="hover:text-foreground">Pricing</Link></li>
              <li><Link href="#faq" className="hover:text-foreground">FAQ</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-3">App</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/uz/dashboard" className="hover:text-foreground">Dashboard</Link></li>
              <li><Link href="/uz/calendar" className="hover:text-foreground">Calendar</Link></li>
              <li><Link href="/uz/queue" className="hover:text-foreground">Queue</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-3">Legal</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><span>Local data only</span></li>
              <li><span>Frontend-only demo</span></li>
            </ul>
          </div>
        </div>
        <div className="border-t pt-6 flex flex-col md:flex-row items-center justify-between gap-2 text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} Navbat24. Original SaaS demo.</p>
          <p>Made with ❤️ for service businesses</p>
        </div>
      </div>
    </footer>
  );
}
