import { getTranslations } from 'next-intl/server';
import { ShieldCheck, Lock, Target, Handshake, EyeOff, Calculator, Users, Clock, ClipboardList, Search, LifeBuoy } from 'lucide-react';
import { IconCircle } from '@/components/marketing/IconCircle';
import { Reveal } from '@/components/marketing/Reveal';
import { revealDelay } from '@/components/marketing/revealDelay';
import { FaqAccordion } from '@/components/marketing/FaqAccordion';
import { ExpandableSellerForm } from '@/components/marketing/ExpandableSellerForm';
import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo/metadata';
import { CONTABILIDADE } from '@/lib/campaigns/contabilidade';
import { StickyBookBar } from '@/components/marketing/StickyBookBar';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata('/contabilidade', locale);
}

const BOOK_BUTTON_CLASS =
  'inline-flex items-center px-9 py-4.5 bg-[var(--color-text)] text-white text-[17px] font-bold rounded-full hover:opacity-90 transition-opacity';

// Landing page for the accounting-firm cold emails (noindex, see SITE_PAGES).
// Same sections as /sell-side, with succession copy for gabinete owners.
export default async function ContabilidadePage() {
  const t = await getTranslations('contabilidade');

  const callFacts = [
    { icon: Clock, label: t('callFacts.duration') },
    { icon: Lock, label: t('callFacts.confidential') },
    { icon: ShieldCheck, label: t('callFacts.noObligation') },
  ];

  const whyUs = [
    { icon: Lock, label: t('whyUs.item1Label'), desc: t('whyUs.item1Desc') },
    { icon: Target, label: t('whyUs.item2Label'), desc: t('whyUs.item2Desc') },
    { icon: Handshake, label: t('whyUs.item3Label'), desc: t('whyUs.item3Desc') },
  ];

  const problems = [
    { icon: EyeOff, label: t('problem.item1Label'), desc: t('problem.item1Desc') },
    { icon: Calculator, label: t('problem.item2Label'), desc: t('problem.item2Desc') },
    { icon: Users, label: t('problem.item3Label'), desc: t('problem.item3Desc') },
    { icon: Clock, label: t('problem.item4Label'), desc: t('problem.item4Desc') },
  ];

  const steps = [
    { icon: ClipboardList, label: t('howItWorks.step1Label'), desc: t('howItWorks.step1Desc') },
    { icon: Search, label: t('howItWorks.step2Label'), desc: t('howItWorks.step2Desc') },
    { icon: LifeBuoy, label: t('howItWorks.step3Label'), desc: t('howItWorks.step3Desc') },
  ];

  const faqs = [
    { question: t('faq.q1'), answer: t('faq.a1') },
    { question: t('faq.q2'), answer: t('faq.a2') },
    { question: t('faq.q3'), answer: t('faq.a3') },
    { id: 'cost', question: t('faq.q4'), answer: t('faq.a4') },
  ];

  return (
    <>
      {/* ── Hero ── */}
      <section className="py-28 md:py-40 px-6 text-center bg-[var(--color-surface)]">
        <div className="mx-auto max-w-2xl reveal-load">
          <p style={revealDelay(0)} className="text-[11px] font-bold tracking-[0.12em] uppercase text-[var(--color-muted)] mb-5">
            {t('hero.eyebrow')}
          </p>
          <h1 style={revealDelay(1)} className="font-[family-name:var(--font-serif)] text-[36px] md:text-[48px] font-semibold leading-[1.18] tracking-[-0.02em] text-[var(--color-text)] mb-6">
            {t('hero.h1Lead')}{' '}
            <span className="italic text-[var(--color-terracotta)]">{t('hero.h1Emphasis')}</span>
          </h1>
          <p style={revealDelay(2)} className="text-[16px] md:text-[17px] text-[var(--color-muted)] leading-[1.65] mb-8 max-w-[480px] mx-auto">
            {t('hero.sub')}
          </p>
          <a
            id="hero-book"
            href={CONTABILIDADE.bookHref}
            target="_blank"
            rel="noopener"
            style={revealDelay(3)}
            className={BOOK_BUTTON_CLASS}
          >
            {t('bookCall')}
          </a>
          {/* What the call involves, right under the button */}
          <ul style={revealDelay(4)} className="stagger-fade mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13px] font-medium text-[var(--color-muted)]">
            {callFacts.map(({ icon: Icon, label }, i) => (
              <li key={label} style={{ '--fade-i': i } as React.CSSProperties} className="flex items-center gap-1.5">
                <Icon size={15} strokeWidth={1.75} aria-hidden="true" className="text-[var(--color-accent)]" />
                {label}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Trust ── */}
      <section className="px-6 py-12 md:py-14 border-b border-[var(--color-border)]">
        <div className="mx-auto max-w-xl text-center">
          <p className="font-[family-name:var(--font-serif)] text-[20px] font-semibold text-[var(--color-text)] mb-1">
            {t('trust.name')}
          </p>
          <p className="text-[15px] text-[var(--color-muted)] leading-[1.6]">{t('trust.line')}</p>
          {CONTABILIDADE.showInvestorLine && CONTABILIDADE.investorName && (
            <p className="mt-4 text-[14px] text-[var(--color-text)] leading-[1.6]">
              {t('trust.investorLine', { name: CONTABILIDADE.investorName })}
            </p>
          )}
        </div>
      </section>

      {/* ── Why plan the transition with Manto ── */}
      <section className="py-24 md:py-32 px-6">
        <Reveal className="mx-auto max-w-5xl text-center">
          <h2 data-reveal-item className="font-[family-name:var(--font-serif)] text-[26px] md:text-[30px] font-semibold tracking-[-0.02em] text-[var(--color-text)] mb-1">
            {t('whyUs.heading')}
          </h2>
          <div data-reveal-item className="w-8 h-[3px] bg-[var(--color-terracotta)] mx-auto mb-16" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
            {whyUs.map(({ icon, label, desc }, i) => (
              <div key={label} data-reveal-item style={revealDelay(i + 1)} className="flex flex-col items-center gap-4">
                <IconCircle icon={icon} variant="surface" />
                <span className="text-[15px] font-semibold text-[var(--color-text)]">{label}</span>
                <p className="text-[14px] text-[var(--color-muted)] leading-[1.6] max-w-[220px]">{desc}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ── The problem ── */}
      <section className="py-24 md:py-32 px-6 bg-[var(--color-surface)]">
        <Reveal className="mx-auto max-w-3xl text-center">
          <h2 data-reveal-item className="font-[family-name:var(--font-serif)] text-[26px] md:text-[30px] font-semibold tracking-[-0.02em] text-[var(--color-text)] mb-1">
            {t('problem.heading')}
          </h2>
          <div data-reveal-item className="w-8 h-[3px] bg-[var(--color-terracotta)] mx-auto mb-16" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-16 gap-y-12 max-w-[640px] mx-auto">
            {problems.map(({ icon, label, desc }, i) => (
              <div key={label} data-reveal-item style={revealDelay(i + 1)} className="flex items-start gap-4 text-left">
                <IconCircle icon={icon} variant="bg" size={48} />
                <div>
                  <span className="block text-[15px] font-semibold text-[var(--color-text)] mb-1">{label}</span>
                  <p className="text-[14px] text-[var(--color-muted)] leading-[1.6]">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ── How it works ── */}
      <section className="py-24 md:py-32 px-6">
        <Reveal className="mx-auto max-w-4xl text-center">
          <div data-reveal-item className="flex items-center justify-center gap-3 mb-1">
            <h2 className="font-[family-name:var(--font-serif)] text-[26px] md:text-[30px] font-semibold tracking-[-0.02em] text-[var(--color-text)]">
              {t('howItWorks.heading')}
            </h2>
            <span className="text-[12px] font-medium text-[var(--color-muted)] border border-[var(--color-border)] rounded-full px-3 py-1">
              {t('howItWorks.badge')}
            </span>
          </div>
          <div data-reveal-item className="w-8 h-[3px] bg-[var(--color-terracotta)] mx-auto mb-16" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
            {steps.map(({ icon, label, desc }, i) => (
              <div key={label} data-reveal-item style={revealDelay(i + 1)} className="flex flex-col items-center gap-4">
                <IconCircle icon={icon} variant="surface" />
                <span className="text-[15px] font-semibold text-[var(--color-text)]">{label}</span>
                <p className="text-[14px] text-[var(--color-muted)] leading-[1.6] max-w-[220px]">{desc}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ── Questions ── */}
      <section className="py-24 md:py-32 px-6">
        <div className="mx-auto max-w-2xl">
          <div className="text-center mb-16">
            <h2 className="font-[family-name:var(--font-serif)] text-[26px] md:text-[30px] font-semibold tracking-[-0.02em] text-[var(--color-text)] mb-1">
              {t('faq.heading')}
            </h2>
            <div className="w-8 h-[3px] bg-[var(--color-terracotta)] mx-auto" />
          </div>
          <FaqAccordion items={faqs} defaultOpen={['cost']} />
        </div>
      </section>

      {/* ── Footer CTA / enquiry form ── */}
      <section id="enquiry" className="py-24 md:py-32 px-6 bg-[var(--color-surface)] text-center">
        <div className="mx-auto max-w-md mb-10">
          <h2 className="font-[family-name:var(--font-serif)] text-[28px] md:text-[34px] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--color-text)] mb-2">
            {t('cta.headingLead')}{' '}
            <span className="italic text-[var(--color-terracotta)]">{t('cta.headingEmphasis')}</span>
          </h2>
        </div>
        <a href={CONTABILIDADE.bookHref} target="_blank" rel="noopener" className={BOOK_BUTTON_CLASS}>
          {t('bookCall')}
        </a>
        <div className="mt-6">
          <ExpandableSellerForm
            ctaLabel={t('cta.formLink')}
            note={t('cta.note')}
            variant="link"
            shortForm={{ vertical: 'accounting' }}
          />
        </div>
      </section>

      <StickyBookBar
        href={CONTABILIDADE.bookHref}
        label={t('bookCall')}
        heroTargetId="hero-book"
        closingTargetId="enquiry"
      />
    </>
  );
}
