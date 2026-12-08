import Link from 'next/link';
import { cn } from '@/lib/utils';

export function Logo({ className, size = 'md' }: { className?: string; size?: 'sm' | 'md' | 'lg' }) {
  const sizes = {
    sm: { box: 'h-7 w-7', text: 'text-base' },
    md: { box: 'h-9 w-9', text: 'text-lg' },
    lg: { box: 'h-11 w-11', text: 'text-2xl' },
  };
  const s = sizes[size];

  return (
    <Link href="/dashboard" className={cn('flex items-center gap-2.5 group', className)}>
      <div className={cn('relative flex items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-violet-500 to-cyan-500 shadow-md', s.box)}>
        <svg viewBox="0 0 24 24" fill="none" className="h-2/3 w-2/3 text-white">
          <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="2" opacity="0.4" />
          <circle cx="12" cy="12" r="6" stroke="currentColor" strokeWidth="2" />
          <path d="M12 8v4l3 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <span className={cn('font-bold tracking-tight', s.text)}>
        Navbat<span className="text-primary">24</span>
      </span>
    </Link>
  );
}
