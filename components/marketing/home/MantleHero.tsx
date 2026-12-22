'use client';

import { useCallback, useMemo, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { RollingWord } from '@/components/marketing/RollingWord';
import { HOME_COUNTRIES } from './countries';
import { DESKTOP, MantleCanvas } from './MantleCanvas';

const MANTLE_SECTORS = ['accounting', 'insurance', 'lending', 'tourism', 'manufacturing', 'farming'] as const;
const TAG = 'pointer-events-none absolute text-[11px] lg:text-[13px] uppercase tracking-[0.14em] text-[var(--color-text)]';

// Text first, canvas behind it on desktop and below it on smaller screens.
// The copy is plain server-rendered HTML with no entrance animation, so the
// headline and button work before any script runs. Below desktop width the
// whole hero is still: no weaving and no rolling country.
export function MantleHero() {
  const t = useTranslations('institutionalBuySide');
  const words = useMemo(() => HOME_COUNTRIES.map((c) => t(`countries.${c}.phrase`)), [t]);
  const regions = useMemo(() => HOME_COUNTRIES.map((c) => t(`countries.${c}.regions`).split(', ')), [t]);
  const sectors = useMemo(() => MANTLE_SECTORS.map((s) => t(`deals.sectors.${s}`)), [t]);
  const regionsRef = useRef<string[]>(regions[0]);
  const onCountry = useCallback(
    (i: number) => {
      regionsRef.current = regions[i];
    },
    [regions],
  );

  return (
    <section className="relative overflow-clip lg:flex lg:min-h-[clamp(520px,calc(100svh-73px),860px)] lg:items-center">
      <div className="relative z-10 mx-auto w-full max-w-6xl px-6 pt-12 md:pt-16 lg:pointer-events-none lg:pt-12 lg:pb-16">
        <div className="mantle-copy max-w-[640px] lg:max-w-[min(640px,48vw)]">
          <p className="text-[12px] lg:text-[13px] uppercase tracking-[0.14em] text-[var(--color-muted)]">{t('hero.eyebrow')}</p>
          <h1 className="mt-5 mb-6 text-balance font-[family-name:var(--font-serif)] text-[38px] md:text-[52px] lg:text-[clamp(38px,min(6.8svh,4vw),54px)] font-semibold leading-[1.12] tracking-[-0.01em] text-[var(--color-text)]">
            <span className="block">{t('hero.h1LeadBefore')} </span>
            <span className="block">
              <RollingWord words={words} media={DESKTOP} onIndexChange={onCountry} />
              {t('hero.h1LeadAfter')}{' '}
            </span>
            <span className="block italic text-[var(--color-terracotta)]">{t('hero.h1Emphasis')}</span>
          </h1>
          <p className="mb-8 max-w-[480px] text-[17px] lg:text-[18px] leading-[1.6] text-[var(--color-muted)]">{t('hero.sub')}</p>
          <a
            href="#enquiry"
            className="pointer-events-auto inline-flex items-center rounded-full bg-[var(--color-text)] px-6 py-4 text-[15px] sm:px-8 sm:py-4.5 sm:text-[16px] font-bold text-[var(--color-bg)] transition-opacity hover:opacity-90"
          >
            {t('hero.cta')}
          </a>
          <p className="mt-4 text-[13px] text-[var(--color-muted)]">{t('hero.note')}</p>
        </div>
      </div>
      <div className="relative mt-6 h-[340px] md:h-[420px] lg:absolute lg:inset-0 lg:mt-0 lg:h-auto">
        <MantleCanvas ariaLabel={t('hero.mantle.aria')} sectors={sectors} regionsRef={regionsRef} />
        <span className={`${TAG} right-6 bottom-4 lg:right-auto lg:left-[27%]`}>{t('hero.mantle.todaysOwner')}</span>
        <span className={`${TAG} top-4 left-6 lg:top-[6%] lg:left-[62%]`}>{t('hero.mantle.nextOwner')}</span>
        <span className="pointer-events-none absolute right-6 bottom-4 hidden text-[13px] text-[var(--color-muted)] lg:[@media(hover:hover)]:block motion-reduce:!hidden">
          {t('hero.mantle.note')}
        </span>
      </div>
    </section>
  );
}
