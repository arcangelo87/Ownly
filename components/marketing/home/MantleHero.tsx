'use client';

import { useCallback, useMemo, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { RollingWord } from '@/components/marketing/RollingWord';
import { HOME_COUNTRIES } from './countries';
import { HeroLayout } from './HeroLayout';
import { DESKTOP } from './MantleCanvas';

// Homepage hero. The country in the headline rolls on desktop only.
export function MantleHero() {
  const t = useTranslations('institutionalBuySide');
  const words = useMemo(() => HOME_COUNTRIES.map((c) => t(`countries.${c}.phrase`)), [t]);
  const regions = useMemo(() => HOME_COUNTRIES.map((c) => t(`countries.${c}.regions`).split(', ')), [t]);
  const regionsRef = useRef<string[]>(regions[0]);
  const onCountry = useCallback(
    (i: number) => {
      regionsRef.current = regions[i];
    },
    [regions],
  );

  return (
    <HeroLayout
      copy={{ eyebrow: t('hero.eyebrow'), sub: t('hero.sub'), cta: t('hero.cta'), note: t('hero.note') }}
      ctaHref="#enquiry"
      regionsRef={regionsRef}
    >
      <span className="block">{t('hero.h1LeadBefore')} </span>
      <span className="block">
        <RollingWord words={words} media={DESKTOP} onIndexChange={onCountry} />
        {t('hero.h1LeadAfter')}{' '}
      </span>
      <span className="block italic text-[var(--color-terracotta)]">{t('hero.h1Emphasis')}</span>
    </HeroLayout>
  );
}
