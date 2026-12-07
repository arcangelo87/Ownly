import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { Logo } from '@/components/ui/Logo';
import { LanguageSwitcher } from '@/components/marketing/LanguageSwitcher';
import { availablePaths } from '@/lib/seo/metadata';
import { CONTABILIDADE } from '@/lib/campaigns/contabilidade';

// Campaign landing pages (cold email traffic): no site navigation, so the only
// ways out are the booking button and the form. Logo, language toggle, privacy
// and terms stay. The logo is not a link on purpose.
export default function CampaignLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  return (
    <div className="flex flex-col min-h-screen">
      <CampaignHeader />
      <main className="flex-1">{children}</main>
      <CampaignFooter params={params} />
    </div>
  );
}

function CampaignHeader() {
  const t = useTranslations('contabilidade');
  return (
    <header className="border-b border-[var(--color-border)] bg-[var(--color-bg)] relative z-40">
      <div className="mx-auto max-w-6xl px-5 md:px-6 py-3.5 md:py-4 flex items-center gap-4 md:gap-8">
        <span className="shrink-0 md:hidden"><Logo width={96} /></span>
        <span className="shrink-0 hidden md:block"><Logo width={135} /></span>
        <div className="ml-auto">
          <LanguageSwitcher available={availablePaths()} />
        </div>
        <a
          href={CONTABILIDADE.bookHref}
          target="_blank"
          rel="noopener"
          className="group relative inline-flex shrink-0 items-center overflow-hidden rounded-[4px] border border-[var(--color-accent)] px-3.5 py-2 md:px-6 md:py-3 text-[13px] md:text-[14px] font-semibold text-[var(--color-accent)] transition-colors duration-300 hover:text-white"
        >
          <span className="absolute inset-0 origin-left scale-x-0 bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-terracotta)] transition-transform duration-300 group-hover:scale-x-100" />
          <span className="relative">{t('bookCall')}</span>
        </a>
      </div>
    </header>
  );
}

async function CampaignFooter({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <CampaignFooterInner locale={locale} />;
}

function CampaignFooterInner({ locale }: { locale: string }) {
  const t = useTranslations('footer');
  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-bg)] mt-auto">
      <div className="mx-auto max-w-6xl px-6 py-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 text-[12px] text-[var(--color-muted)]">
        <div className="flex flex-col gap-3">
          <Logo width={110} />
          <span>{t('copyright')}</span>
        </div>
        <div className="flex items-center gap-5">
          <Link href={`/${locale}/privacy`} className="hover:text-[var(--color-text)] transition-colors">
            {t('privacy')}
          </Link>
          <Link href={`/${locale}/terms`} className="hover:text-[var(--color-text)] transition-colors">
            {t('terms')}
          </Link>
          <a
            href="https://www.linkedin.com/in/arcangelo-passaro-280b8048/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t('linkedin')}
            className="hover:text-[var(--color-text)] transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.114 20.452H3.56V9h3.554v11.452z" />
            </svg>
          </a>
        </div>
      </div>
    </footer>
  );
}
