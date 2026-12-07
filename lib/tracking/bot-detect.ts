// Flags (never drops) clicks that are probably mail scanners, link checkers or
// link previews, based on the user agent alone. Scanners that send a normal
// browser user agent (Microsoft Defender SafeLinks often does) are not caught
// here: the burst rule in the outreach_click_summary view handles those.

export type BotCheck = { isBot: boolean; reason: string | null };

const RULES: ReadonlyArray<readonly [reason: string, pattern: RegExp]> = [
  ['google-image-proxy', /GoogleImageProxy/i],
  ['microsoft-safelinks', /safelinks/i],
  // Office apps fetch a link before opening the browser; the real click follows.
  ['microsoft-office-prefetch', /Microsoft Office|MSOffice|ms-office|Outlook-Express|BingPreview/i],
  ['barracuda', /barracuda/i],
  ['mimecast', /mimecast/i],
  ['proofpoint', /proofpoint/i],
  ['urlscan', /urlscan/i],
  ['python-requests', /python-requests|python-urllib|aiohttp|httpx/i],
  ['curl', /\bcurl\//i],
  ['wget', /\bwget\//i],
  ['http-library', /Go-http-client|okhttp|axios|node-fetch|undici|Java\/|libwww-perl|Apache-HttpClient/i],
  ['headless-browser', /HeadlessChrome|PhantomJS|Puppeteer|Playwright|Selenium|SlimerJS/i],
  ['link-preview', /facebookexternalhit|WhatsApp|SkypeUriPreview|Iframely|embedly/i],
  ['generic-bot', /bot|crawler|spider|scanner|preview|monitor/i],
];

// Real phone models whose names contain "bot".
const FALSE_POSITIVES = /\bcubot\b/i;

export function detectBot(userAgent: string | null | undefined): BotCheck {
  const ua = (userAgent ?? '').trim();
  if (ua === '') return { isBot: true, reason: 'empty-user-agent' };
  const cleaned = ua.replace(FALSE_POSITIVES, '');
  for (const [reason, pattern] of RULES) {
    if (pattern.test(cleaned)) return { isBot: true, reason };
  }
  return { isBot: false, reason: null };
}
