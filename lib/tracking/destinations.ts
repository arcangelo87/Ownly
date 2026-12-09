// Fixed destinations for tracked links (/r/<campaign>/<firmId>?to=...).
// Never build a redirect from anything in the request: only these values.

export type ClickTarget = 'page' | 'book';

export const BOOKING_URL = 'https://calendar.app.google/W2M3UXRgGjbAGSuF9';

export const DEFAULT_LANDING_PATH = '/pt/sell-side';

// Landing path for `to=page`, per campaign. Unknown campaigns use DEFAULT_LANDING_PATH.
export const CAMPAIGN_LANDING_PATHS: Readonly<Record<string, string>> = {
  'acc-lt500k-first': '/pt/contabilidade',
  'acc-lt500k-fu': '/pt/contabilidade',
  'web-sell-side': '/pt/sell-side',
  'web-contabilidade': '/pt/contabilidade',
  'web-contabilidade-carta': '/pt/contabilidade-carta',
  // QR code printed on the letters (one code for all letters, firmId 'anon').
  'carta-qr': '/pt/contabilidade-carta',
};

export function resolveTarget(to: string | null | undefined): ClickTarget {
  return to === 'book' ? 'book' : 'page';
}

export function resolveDestination(campaign: string, target: ClickTarget): string {
  if (target === 'book') return BOOKING_URL;
  return Object.hasOwn(CAMPAIGN_LANDING_PATHS, campaign)
    ? CAMPAIGN_LANDING_PATHS[campaign]
    : DEFAULT_LANDING_PATH;
}

// Website booking button (/sell-side hero, closing section and header).
// Use a plain <a>, never next/link: Link prefetches, which would log fake clicks.
export const WEB_SELL_SIDE_BOOK_HREF = '/r/web-sell-side/anon?to=book';

// Booking button on the accounting-firm landing page (/contabilidade). Plain <a> too.
export const WEB_CONTABILIDADE_BOOK_HREF = '/r/web-contabilidade/anon?to=book';

// Booking button on /pt/contabilidade-carta (letter campaign). Plain <a> too.
export const WEB_CONTABILIDADE_CARTA_BOOK_HREF = '/r/web-contabilidade-carta/anon?to=book';

// URL encoded in the letter QR code. Changing it breaks the printed codes.
export const CARTA_QR_URL = 'https://onmanto.com/r/carta-qr/anon';
