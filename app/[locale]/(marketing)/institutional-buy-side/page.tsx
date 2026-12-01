import type { Metadata } from 'next';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { Repeat, Target, Building2, Inbox, RefreshCw, EyeOff, ClipboardList, Search, ShieldCheck } from 'lucide-react';
import { IconCircle } from '@/components/marketing/IconCircle';
import { Reveal } from '@/components/marketing/Reveal';
import { revealDelay } from '@/components/marketing/revealDelay';
import { RollingWord } from '@/components/marketing/RollingWord';
import { SectorPipeline } from '@/components/marketing/SectorPipeline';
import { HeroDeals } from './HeroDeals';
import { FaqAccordion } from '@/components/marketing/FaqAccordion';
import { ExpandableInstitutionalForm } from '@/components/marketing/ExpandableInstitutionalForm';
import { pageMetadata } from '@/lib/seo/metadata';
import { setRequestLocale } from 'next-intl/server';
import { use } from 'react';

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

  const whyUs = [
    { icon: Repeat, label: t('whyUs.item1Label'), desc: t('whyUs.item1Desc') },
    { icon: Target, label: t('whyUs.item2Label'), desc: t('whyUs.item2Desc') },
    { icon: Search, label: t('whyUs.item3Label'), desc: t('whyUs.item3Desc') },
  ];

  const problems = [
    { icon: Building2, label: t('problem.item1Label'), desc: t('problem.item1Desc') },
    { icon: Inbox, label: t('problem.item2Label'), desc: t('problem.item2Desc') },
    { icon: RefreshCw, label: t('problem.item3Label'), desc: t('problem.item3Desc') },
    { icon: EyeOff, label: t('problem.item4Label'), desc: t('problem.item4Desc') },
  ];

  const steps = [
    { icon: ClipboardList, label: t('howItWorks.step1Label'), desc: t('howItWorks.step1Desc') },
    { icon: Search, label: t('howItWorks.step2Label'), desc: t('howItWorks.step2Desc') },
    { icon: ShieldCheck, label: t('howItWorks.step3Label'), desc: t('howItWorks.step3Desc') },
  ];

  const faqs = [
    { question: t('faq.q1'), answer: t('faq.a1') },
    { question: t('faq.q2'), answer: t('faq.a2') },
    { question: t('faq.q3'), answer: t('faq.a3') },
    { question: t('faq.q4'), answer: t('faq.a4') },
  ];

  return (
    <>
      {/* ── Hero ── */}
      <section className="pt-16 md:pt-24 pb-16 md:pb-24 px-6 text-center bg-[var(--color-surface)]">
        <div className="mx-auto max-w-5xl reveal-load">
          <p style={revealDelay(0)} className="text-[11px] font-bold tracking-[0.12em] uppercase text-[var(--color-muted)] mb-5">
            {t('hero.eyebrow')}
          </p>
          <h1 style={revealDelay(1)} className="max-w-2xl mx-auto font-[family-name:var(--font-serif)] text-[36px] md:text-[48px] font-semibold leading-[1.18] tracking-[-0.02em] text-[var(--color-text)] mb-6">
            {t('hero.h1LeadBefore')}{' '}
            <span className="block">
              <RollingWord words={[t('hero.h1Country1'), t('hero.h1Country2'), t('hero.h1Country3')]} />
              {t('hero.h1LeadAfter')}
            </span>
            <span className="italic text-[var(--color-terracotta)]">{t('hero.h1Emphasis')}</span>
          </h1>
          <p style={revealDelay(2)} className="text-[16px] md:text-[17px] text-[var(--color-muted)] leading-[1.65] mb-8 max-w-[480px] mx-auto">
            {t('hero.sub')}
          </p>
          <Link
            style={revealDelay(3)}
            href="#enquiry"
            className="inline-flex items-center px-9 py-4.5 bg-[var(--color-text)] text-white text-[17px] font-bold rounded-full hover:opacity-90 transition-opacity"
          >
            {t('hero.cta')}
          </Link>
          <p style={revealDelay(4)} className="mt-4 text-[13px] text-[var(--color-muted)]">{t('hero.note')}</p>
          <div style={revealDelay(5)}>
            <HeroDeals locale={locale} />
          </div>
        </div>
      </section>

      {/* ── Why work with Manto ── */}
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
          <div className="mt-20 md:mt-24 mx-auto max-w-[680px]">
            <SectorPipeline
              labels={{
                accounting: t('hero.illustration.accounting'),
                insurance: t('hero.illustration.insurance'),
                lending: t('hero.illustration.lending'),
                tourism: t('hero.illustration.tourism'),
                manufacturing: t('hero.illustration.manufacturing'),
              }}
              doneLabel={t('hero.illustration.done')}
              ariaLabel={t('hero.illustration.aria')}
            />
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
          <FaqAccordion items={faqs} />
        </div>
      </section>

      {/* ── Footer CTA / enquiry form ── */}
      <section id="enquiry" className="py-24 md:py-32 px-6 bg-[var(--color-surface)] text-center">
        <div className="mx-auto max-w-md mb-10">
          <h2 className="font-[family-name:var(--font-serif)] text-[28px] md:text-[34px] font-semibold leading-[1.2] tracking-[-0.02em] text-balance text-[var(--color-text)] mb-2">
            {t('cta.headingLead')}{' '}
            <span className="block italic text-[var(--color-terracotta)]">
              <RollingWord words={[t('cta.headingCountry1'), t('cta.headingCountry2'), t('cta.headingCountry3')]} />
              {t('cta.headingAfter')}
            </span>
          </h2>
        </div>
        <ExpandableInstitutionalForm ctaLabel={t('cta.button')} note={t('cta.note')} />
      </section>
    </>
  );
}
