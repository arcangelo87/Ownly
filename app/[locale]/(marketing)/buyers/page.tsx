import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { BuyersHero } from '@/components/marketing/home/BuyersHero';
import { ClosingThreads } from '@/components/marketing/home/ClosingThreads';
import { DealWork } from '@/components/marketing/home/DealWork';
import { SECTION_HEADING } from '@/components/marketing/home/heading';
import { HowItWorks } from '@/components/marketing/home/HowItWorks';
import { NumberedCards } from '@/components/marketing/home/NumberedCards';
import { ExpandableBuyerForm } from '@/components/marketing/ExpandableBuyerForm';
import { FaqAccordion } from '@/components/marketing/FaqAccordion';
import { pageMetadata } from '@/lib/seo/metadata';
import '@/components/marketing/home/home.css';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata('/buyers', locale);
}

export default async function BuyersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations('buyers');
  // Labels on the pipeline board are shared with the homepage
  const tBoard = await getTranslations('institutionalBuySide.howItWorks');

  const faqs = [
    { question: t('faq.q1'), answer: t('faq.a1') },
    { question: t('faq.q2'), answer: t('faq.a2') },
    { question: t('faq.q4'), answer: t('faq.a4') },
    { question: t('faq.q5'), answer: t('faq.a5') },
  ];

  return (
    <>
      <BuyersHero />

      {/* ── Why invest ── */}
      <section className="overflow-x-clip bg-[var(--color-surface)] px-6 py-24 lg:py-32">
        <div className="mx-auto max-w-6xl">
          <h2 className={`${SECTION_HEADING} mb-12 lg:mb-16`}>{t('whyInvest.heading')}</h2>
          <NumberedCards
            items={[
              { label: t('whyInvest.item1Label'), desc: t('whyInvest.item1Desc') },
              { label: t('whyInvest.item2Label'), desc: t('whyInvest.item2Desc') },
              { label: t('whyInvest.item3Label'), desc: t('whyInvest.item3Desc') },
            ]}
          />
        </div>
      </section>

      <DealWork
        heading={t('problem.heading')}
        items={[
          { label: t('problem.item1Label'), desc: t('problem.item1Desc') },
          { label: t('problem.item2Label'), desc: t('problem.item2Desc') },
          { label: t('problem.item3Label'), desc: t('problem.item3Desc') },
          { label: t('problem.item4Label'), desc: t('problem.item4Desc') },
        ]}
      />

      <HowItWorks
        locale={locale}
        copy={{
          heading: t('howItWorks.heading'),
          badge: t('howItWorks.badge'),
          steps: [
            { title: t('howItWorks.step1Label'), desc: t('howItWorks.step1Desc') },
            { title: t('howItWorks.step2Label'), desc: t('howItWorks.step2Desc') },
            { title: t('howItWorks.step3Label'), desc: t('howItWorks.step3Desc') },
          ],
          checks: [t('howItWorks.check1'), tBoard('check2'), tBoard('check3')],
          cta: t('hero.cta'),
          ctaHref: '#founding',
        }}
      />

      {/* ── Questions ── */}
      <section className="bg-[var(--color-surface)] px-6 py-24 lg:py-32">
        <div className="mx-auto max-w-2xl">
          <h2 className={`${SECTION_HEADING} mb-12`}>{t('faq.heading')}</h2>
          <FaqAccordion items={faqs} />
        </div>
      </section>

      {/* ── Buyer search form ── */}
      <section id="founding" className="relative overflow-clip bg-[var(--color-accent)] px-6 py-24 text-center lg:py-36">
        <ClosingThreads />
        <div className="relative">
          <h2 className="mx-auto mb-10 max-w-4xl text-balance font-[family-name:var(--font-serif)] text-[34px] md:text-[48px] lg:text-[60px] font-semibold leading-[1.15] tracking-[-0.01em] text-[var(--color-bg)]">
            {t('cta.headingLead')} <span className="italic">{t('cta.headingEmphasis')}</span>
          </h2>
          <ExpandableBuyerForm ctaLabel={t('cta.button')} note={t('cta.note')} />
        </div>
      </section>
    </>
  );
}
