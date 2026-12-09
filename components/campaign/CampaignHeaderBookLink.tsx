'use client';

import { usePathname } from '@/i18n/navigation';
import { CAMPAIGN_BOOK_HREFS, CONTABILIDADE } from '@/lib/campaigns/contabilidade';

// Header booking button of the campaign layout. Each campaign page has its own
// tracked booking link, so the layout picks it from the current path.
export function CampaignHeaderBookLink({ label }: { label: string }) {
  const pathname = usePathname().replace(/\/$/, '');
  const href = CAMPAIGN_BOOK_HREFS[pathname] ?? CONTABILIDADE.bookHref;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      className="group relative inline-flex shrink-0 items-center overflow-hidden rounded-[4px] border border-[var(--color-accent)] px-3.5 py-2 md:px-6 md:py-3 text-[13px] md:text-[14px] font-semibold text-[var(--color-accent)] transition-colors duration-300 hover:text-white"
    >
      <span className="absolute inset-0 origin-left scale-x-0 bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-terracotta)] transition-transform duration-300 group-hover:scale-x-100" />
      <span className="relative">{label}</span>
    </a>
  );
}
