import { WEB_CONTABILIDADE_BOOK_HREF, WEB_CONTABILIDADE_CARTA_BOOK_HREF } from '@/lib/tracking/destinations';

// Settings for the accounting-firm landing page (/[locale]/contabilidade).
export const CONTABILIDADE = {
  bookHref: WEB_CONTABILIDADE_BOOK_HREF,
  // Investor line under the trust block. Off until the investor agrees to be named.
  showInvestorLine: false,
  investorName: '',
} as const;

// Same page at /pt/contabilidade-carta (letter campaign), with its own booking campaign.
export const CONTABILIDADE_CARTA = {
  bookHref: WEB_CONTABILIDADE_CARTA_BOOK_HREF,
} as const;

// Header booking link per campaign page path (path without the locale).
export const CAMPAIGN_BOOK_HREFS: Readonly<Record<string, string>> = {
  '/contabilidade': CONTABILIDADE.bookHref,
  '/contabilidade-carta': CONTABILIDADE_CARTA.bookHref,
};
