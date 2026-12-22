import type { Metadata } from 'next';
import { useTranslations } from 'next-intl';
import { RollingWord } from '@/components/marketing/RollingWord';
import { ClosingThreads } from '@/components/marketing/home/ClosingThreads';
import { HOME_COUNTRIES } from '@/components/marketing/home/countries';
import { DealWork } from '@/components/marketing/home/DealWork';
import { SECTION_HEADING } from '@/components/marketing/home/heading';
import { HowItWorks } from '@/components/marketing/home/HowItWorks';
import { MantleHero } from '@/components/marketing/home/MantleHero';
import { NumberedCards } from '@/components/marketing/home/NumberedCards';
import { HeroDeals } from './HeroDeals';
import { FaqAccordion } from '@/components/marketing/FaqAccordion';
import { ExpandableInstitutionalForm } from '@/components/marketing/ExpandableInstitutionalForm';
import { pageMetadata } from '@/lib/seo/metadata';
import { setRequestLocale } from 'next-intl/server';
import { use } from 'react';
import '@/components/marketing/home/home.css';

// Served at /, /en and /en/institutional-buy-side; all canonicalise to the bare domain
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata('', locale);
}

// Public URL shared with investors: do not rename or move this route.
// If it must change, 301 redirect /en/institutional-buy-side to https://onmanto.com.
export default function InstitutionalBuySidePage({ params }: { params: Promise<{ locale: string }> }) {
  // Served via the / and /pt rewrites, which bypass next-intl's middleware
  const { locale } = use(params);
  setRequestLocale(locale);
  const t = useTranslations('institutionalBuySide');

  const faqs = [
    { question: t('faq.q1'), answer: t('faq.a1') },
    { question: t('faq.q2'), answer: t('faq.a2') },
    { question: t('faq.q3'), answer: t('faq.a3') },
    { question: t('faq.q4'), answer: t('faq.a4') },
  ];

  return (
    <>
      <MantleHero />

      {/* ── Live listings ── */}
      <div className="bg-[var(--color-surface)] pb-12">
        <HeroDeals locale={locale} />
      </div>

      <DealWork
        heading={t('work.heading')}
        items={[
          { label: t('work.item1Label'), desc: t('work.item1Desc') },
          { label: t('work.item2Label'), desc: t('work.item2Desc') },
          { label: t('work.item3Label'), desc: t('work.item3Desc') },
        ]}
      />

      <HowItWorks
        locale={locale}
        copy={{
          heading: t('howItWorks.heading'),
          steps: [
            { title: t('howItWorks.step1Label'), desc: t('howItWorks.step1Desc') },
            { title: t('howItWorks.step2Label'), desc: t('howItWorks.step2Desc') },
            { title: t('howItWorks.step3Label'), desc: t('howItWorks.step3Desc') },
          ],
          checks: [t('howItWorks.check1'), t('howItWorks.check2'), t('howItWorks.check3')],
          cta: t('hero.cta'),
          ctaHref: '#enquiry',
        }}
      />

      {/* ── Why work with Manto ── */}
      <section className="overflow-x-clip bg-[var(--color-surface)] px-6 py-24 lg:py-32">
        <div className="mx-auto max-w-6xl">
          <h2 className={`${SECTION_HEADING} mb-12 lg:mb-16`}>{t('whyUs.heading')}</h2>
          <NumberedCards
            items={[
              { label: t('whyUs.item1Label'), desc: t('whyUs.item1Desc') },
              { label: t('whyUs.item2Label'), desc: t('whyUs.item2Desc') },
              { label: t('whyUs.item3Label'), desc: t('whyUs.item3Desc') },
            ]}
          />
        </div>
      </section>

      {/* ── Questions ── */}
      <section className="px-6 py-24 lg:py-32">
        <div className="mx-auto max-w-2xl">
          <h2 className={`${SECTION_HEADING} mb-12`}>{t('faq.heading')}</h2>
          <FaqAccordion items={faqs} />
        </div>
      </section>

      {/* ── Enquiry form ── */}
      <section id="enquiry" className="relative overflow-clip bg-[var(--color-accent)] px-6 py-24 text-center lg:py-36">
        <ClosingThreads />
        <div className="relative">
          <h2 className="mx-auto mb-10 max-w-4xl text-balance font-[family-name:var(--font-serif)] text-[34px] md:text-[48px] lg:text-[60px] font-semibold leading-[1.15] tracking-[-0.01em] text-[var(--color-bg)]">
            <span className="block">{t('cta.headingLead')} </span>
            <span className="block">
              <RollingWord words={HOME_COUNTRIES.map((c) => t(`countries.${c}.phrase`))} />
              {t('cta.headingAfter')}
            </span>
          </h2>
          <ExpandableInstitutionalForm ctaLabel={t('cta.button')} note={t('cta.note')} />
        </div>
      </section>
    </>
  );
}
