import { describe, expect, it } from 'vitest';
import { detectBot } from './bot-detect';

const CHROME_MAC =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const SAFARI_IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
const EDGE_WIN =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0';
const CUBOT_ANDROID =
  'Mozilla/5.0 (Linux; Android 12; CUBOT KINGKONG 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36';

describe('detectBot', () => {
  it.each([
    ['', 'empty-user-agent'],
    ['   ', 'empty-user-agent'],
    [null, 'empty-user-agent'],
    [undefined, 'empty-user-agent'],
    ['Mozilla/5.0 (Windows NT 5.1; rv:11.0) Gecko Firefox/11.0 (via ggpht.com GoogleImageProxy)', 'google-image-proxy'],
    ['Microsoft SafeLinks', 'microsoft-safelinks'],
    ['Microsoft Office/16.0 (Windows NT 10.0; Microsoft Outlook 16.0.17928; Pro)', 'microsoft-office-prefetch'],
    ['Mozilla/5.0 (compatible; MSOffice 16)', 'microsoft-office-prefetch'],
    ['Barracuda Sentinel (EE)', 'barracuda'],
    ['Mimecast-URL-Protect/1.0', 'mimecast'],
    ['Proofpoint URL Defense', 'proofpoint'],
    ['Mozilla/5.0 (compatible; urlscan.io)', 'urlscan'],
    ['python-requests/2.32.3', 'python-requests'],
    ['curl/8.7.1', 'curl'],
    ['Wget/1.21.4', 'wget'],
    ['Go-http-client/2.0', 'http-library'],
    ['Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.0.0 Safari/537.36', 'headless-browser'],
    ['facebookexternalhit/1.1', 'link-preview'],
    ['Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)', 'generic-bot'],
    ['Slackbot-LinkExpanding 1.0', 'generic-bot'],
    ['SomeCrawler/1.0', 'generic-bot'],
    ['Mozilla/5.0 (compatible; Yahoo! Slurp; spider)', 'generic-bot'],
  ])('flags %j as %s', (ua, reason) => {
    expect(detectBot(ua)).toEqual({ isBot: true, reason });
  });

  it.each([CHROME_MAC, SAFARI_IPHONE, EDGE_WIN, CUBOT_ANDROID])('passes real browser %s', (ua) => {
    expect(detectBot(ua)).toEqual({ isBot: false, reason: null });
  });
});
