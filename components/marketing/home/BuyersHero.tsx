'use client';

import { useRef } from 'react';
import { useTranslations } from 'next-intl';
import { HeroLayout } from './HeroLayout';

// Individual buyers' hero. This page is about Portugal only, so nothing rolls.
export function BuyersHero() {
  const t = useTranslations('buyers.hero');
  const tCountry = useTranslations('institutionalBuySide.countries.portugal');
  const regionsRef = useRef<string[]>(tCountry('regions').split(', '));

  return (
    <HeroLayout copy={{ eyebrow: t('eyebrow'), sub: t('sub'), cta: t('cta'), note: t('note') }} ctaHref="#founding" regionsRef={regionsRef}>
      {t('h1Lead')} <span className="italic text-[var(--color-terracotta)]">{t('h1Emphasis')}</span>
    </HeroLayout>
  );
}
