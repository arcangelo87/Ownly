import { WEB_CONTABILIDADE_BOOK_HREF } from '@/lib/tracking/destinations';

// Settings for the accounting-firm landing page (/[locale]/contabilidade).
export const CONTABILIDADE = {
  bookHref: WEB_CONTABILIDADE_BOOK_HREF,
  // Investor line under the trust block. Off until the investor agrees to be named.
  showInvestorLine: false,
  investorName: '',
} as const;
