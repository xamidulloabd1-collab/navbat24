'use client';
import { usePathname, useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { Globe } from 'lucide-react';
import { locales, localeNames, type Locale } from '@/i18n/config';
import { Select } from '@/components/ui/select';

export function LocaleSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  function handleChange(newLocale: string) {
    const segments = pathname.split('/');
    segments[1] = newLocale;
    router.push(segments.join('/'));
  }

  return (
    <div className="relative flex items-center gap-2">
      <Globe className="h-4 w-4 text-muted-foreground" />
      <Select
        value={locale}
        onChange={(e) => handleChange(e.target.value)}
        className="h-9 w-[130px]"
      >
        {locales.map((l) => (
          <option key={l} value={l}>
            {localeNames[l as Locale]}
          </option>
        ))}
      </Select>
    </div>
  );
}
