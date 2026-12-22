'use client';

import { useMemo, type ReactNode, type RefObject } from 'react';
import { useTranslations } from 'next-intl';
import { MantleCanvas } from './MantleCanvas';

const MANTLE_SECTORS = ['accounting', 'insurance', 'lending', 'tourism', 'manufacturing', 'farming'] as const;
const TAG = 'pointer-events-none absolute text-[13px] uppercase tracking-[0.14em] text-[var(--color-text)]';

interface HeroLayoutProps {
  copy: { eyebrow: string; sub: string; cta: string; note: string };
  ctaHref: string;
  // Regions named by the hover label
  regionsRef: RefObject<string[]>;
  // The headline
  children: ReactNode;
}

// Text over the canvas on desktop, text alone on smaller screens.
// The copy is plain server-rendered HTML with no entrance animation, so the
// headline and button work before any script runs.
export function HeroLayout({ copy, ctaHref, regionsRef, children }: HeroLayoutProps) {
  const t = useTranslations('institutionalBuySide.hero.mantle');
  const tSectors = useTranslations('institutionalBuySide.deals.sectors');
  const sectors = useMemo(() => MANTLE_SECTORS.map((s) => tSectors(s)), [tSectors]);

  return (
    <section className="relative overflow-clip lg:flex lg:min-h-[clamp(520px,calc(100svh-73px),860px)] lg:items-center">
      <div className="relative z-10 mx-auto w-full max-w-6xl px-6 pt-12 pb-16 md:pt-16 md:pb-20 lg:pointer-events-none lg:pt-12 lg:pb-16">
        <div className="mantle-copy max-w-[640px] lg:max-w-[min(640px,48vw)]">
          <p className="text-[12px] lg:text-[13px] uppercase tracking-[0.14em] text-[var(--color-muted)]">{copy.eyebrow}</p>
          <h1 className="mt-5 mb-6 text-balance font-[family-name:var(--font-serif)] text-[38px] md:text-[52px] lg:text-[clamp(38px,min(6.8svh,4vw),54px)] font-semibold leading-[1.12] tracking-[-0.01em] text-[var(--color-text)]">
            {children}
          </h1>
          <p className="mb-8 max-w-[480px] text-[17px] lg:text-[18px] leading-[1.6] text-[var(--color-muted)]">{copy.sub}</p>
          <a
            href={ctaHref}
            className="pointer-events-auto inline-flex items-center rounded-full bg-[var(--color-text)] px-6 py-4 text-[15px] sm:px-8 sm:py-4.5 sm:text-[16px] font-bold text-[var(--color-bg)] transition-opacity hover:opacity-90"
          >
            {copy.cta}
          </a>
          <p className="mt-4 text-[13px] text-[var(--color-muted)]">{copy.note}</p>
        </div>
      </div>
      <div className="absolute inset-0 hidden lg:block">
        <MantleCanvas ariaLabel={t('aria')} sectors={sectors} regionsRef={regionsRef} />
        <span className={`${TAG} bottom-4 left-[27%]`}>{t('todaysOwner')}</span>
        <span className={`${TAG} top-[6%] left-[62%]`}>{t('nextOwner')}</span>
        <span className="pointer-events-none absolute right-6 bottom-4 hidden text-[13px] text-[var(--color-muted)] [@media(hover:hover)]:block motion-reduce:!hidden">
          {t('note')}
        </span>
      </div>
    </section>
  );
}
