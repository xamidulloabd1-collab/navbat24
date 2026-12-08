'use client';
import * as React from 'react';
import { Moon, Sun, Monitor } from 'lucide-react';
import { useTheme } from 'next-themes';
import { cn } from '@/lib/utils';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => setMounted(true), []);

  if (!mounted) return <div className="h-9 w-[100px] rounded-lg bg-secondary" />;

  const themes = [
    { value: 'light', icon: Sun, label: 'Light' },
    { value: 'dark', icon: Moon, label: 'Dark' },
    { value: 'system', icon: Monitor, label: 'System' },
  ];

  return (
    <div className="inline-flex items-center gap-1 rounded-lg border bg-card p-1">
      {themes.map((t) => (
        <button
          key={t.value}
          onClick={() => setTheme(t.value)}
          className={cn(
            'rounded-md p-1.5 transition-colors',
            theme === t.value ? 'bg-primary text-primary-foreground' : 'hover:bg-secondary'
          )}
          aria-label={t.label}
          title={t.label}
        >
          <t.icon className="h-4 w-4" />
        </button>
      ))}
    </div>
  );
}
