'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import {
  LayoutDashboard, Calendar, ClipboardList, Users, UserCog,
  Scissors, Building2, QrCode, Bell, BarChart3, FileText,
  Settings, ChevronLeft, ChevronRight, ListOrdered,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Logo } from './logo';

const NAV = [
  { href: '/dashboard', key: 'home', icon: LayoutDashboard },
  { href: '/calendar', key: 'calendar', icon: Calendar },
  { href: '/appointments', key: 'appointments', icon: ClipboardList },
  { href: '/queue', key: 'queue', icon: ListOrdered },
  { href: '/services', key: 'services', icon: Scissors },
  { href: '/employees', key: 'employees', icon: UserCog },
  { href: '/customers', key: 'customers', icon: Users },
  { href: '/branches', key: 'branches', icon: Building2 },
  { href: '/booking', key: 'appointments', icon: Calendar }, 
  { href: '/qr-studio', key: 'qrStudio', icon: QrCode },
  { href: '/reminders', key: 'reminders', icon: Bell },
  { href: '/analytics', key: 'analytics', icon: BarChart3 },
  { href: '/reports', key: 'reports', icon: FileText },
  { href: '/settings', key: 'settings', icon: Settings },
];

export function Sidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const pathname = usePathname();
  const t = useTranslations('nav');

  return (
    <aside
      className={cn(
        'flex h-screen flex-col border-r bg-card transition-all duration-300',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      <div className="flex h-16 items-center justify-between px-4 border-b">
        {!collapsed && <Logo size="sm" />}
        <button
          onClick={onToggle}
          className="rounded-md p-1.5 hover:bg-secondary"
          aria-label="Toggle sidebar"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto scrollbar-thin p-2 space-y-1">
        {NAV.map((item) => {
          const active = pathname.includes(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? t(item.key) : undefined}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                active
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {!collapsed && <span className="truncate">{t(item.key)}</span>}
            </Link>
          );
        })}
      </nav>

      {!collapsed && (
        <div className="p-3 border-t">
          <div className="rounded-lg bg-gradient-to-br from-indigo-500/10 to-violet-500/10 p-3">
            <p className="text-xs font-semibold mb-1">Demo Workspace</p>
            <p className="text-[11px] text-muted-foreground">Local demonstration data</p>
          </div>
        </div>
      )}
    </aside>
  );
}
