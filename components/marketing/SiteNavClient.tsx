'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { usePathname } from '@/i18n/navigation';
import { Logo } from '@/components/ui/Logo';
import { LanguageSwitcher } from '@/components/marketing/LanguageSwitcher';
import type { Locale } from '@/lib/seo/pages';
import { WEB_SELL_SIDE_BOOK_HREF } from '@/lib/tracking/destinations';

export function SiteNavClient({ available }: { available: Record<Locale, string[]> }) {
  const t = useTranslations('nav');
  const tFooter = useTranslations('footer');
  const locale = useLocale();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isHome = pathname === '' || pathname === '/';

  const mobileLinks = [
    { href: `/${locale}/buyers`, label: tFooter('buySide'), isCurrent: pathname === '/buyers' },
    { href: locale === 'en' ? '/en/institutional-buy-side' : `/${locale}`, label: tFooter('institutionalBuySide'), isCurrent: isHome || pathname === '/institutional-buy-side' },
    { href: `/${locale}/sell-side`, label: tFooter('sellSide'), isCurrent: pathname === '/sell-side' },
    { href: `/${locale}/deals`, label: tFooter('browse'), isCurrent: pathname === '/deals' },
  ].filter(({ isCurrent }) => !isCurrent);

  const anchorCtaPages: Record<string, string> = {
    '/buyers': '#founding',
    '/brokers': '#founding',
    '/buy-side': '#enquiry',
    '/institutional-buy-side': '#enquiry',
  };

  const ctaHref = isHome ? '#enquiry' : (anchorCtaPages[pathname] ?? `/${locale}/sell`);

  // /sell-side: the header button books a call (tracked redirect, so a plain <a>, no prefetch).
  const isSellSide = pathname === '/sell-side';
  const tSellSide = useTranslations('sellSide');
  const CtaLink = isSellSide ? 'a' : Link;
  const ctaTarget = isSellSide ? WEB_SELL_SIDE_BOOK_HREF : ctaHref;
  const ctaLabel = isSellSide ? tSellSide('bookCall') : t('getStarted');

  return (
    <nav className="border-b border-[var(--color-border)] bg-[var(--color-bg)] relative z-50">
      <div className="mx-auto max-w-6xl px-6 py-4 flex items-center gap-5 md:gap-8">
        <Link href={`/${locale}`} className="shrink-0" onClick={() => setOpen(false)}>
          <Logo width={135} />
        </Link>

        <div className="ml-auto">
          <LanguageSwitcher available={available} />
        </div>

        <div className="hidden md:flex items-center gap-4 shrink-0">
          <CtaLink
            href={ctaTarget}
            className="group relative inline-flex items-center overflow-hidden rounded-[4px] border border-[var(--color-accent)] px-6 py-3 text-[14px] font-semibold text-[var(--color-accent)] transition-colors duration-300 hover:text-white"
          >
            <span className="absolute inset-0 origin-left scale-x-0 bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-terracotta)] transition-transform duration-300 group-hover:scale-x-100" />
            <span className="relative">{ctaLabel}</span>
          </CtaLink>
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden p-2 -mr-2 text-[var(--color-text)]"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          {open ? (
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M4 4L16 16M16 4L4 16" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
            </svg>
          )}
        </button>
      </div>

      {/* Mobile dropdown */}
      {open && (
        <div className="md:hidden border-t border-[var(--color-border)] bg-[var(--color-bg)] px-6 pb-6 pt-4 flex flex-col gap-1">
          {mobileLinks.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className="py-3 text-[16px] text-[var(--color-text)] border-b border-[var(--color-border)] last:border-b-0"
            >
              {label}
            </Link>
          ))}
          <CtaLink
            href={ctaTarget}
            onClick={() => setOpen(false)}
            className="mt-4 inline-flex justify-center items-center px-4 py-3 bg-[var(--color-accent)] text-white text-[15px] font-medium rounded-[4px] hover:opacity-90 transition-opacity"
          >
            {ctaLabel}
          </CtaLink>
        </div>
      )}
    </nav>
  );
}
