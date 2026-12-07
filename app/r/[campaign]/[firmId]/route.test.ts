import { beforeEach, describe, expect, it, vi } from 'vitest';

const { pending, insert, createAdminClient } = vi.hoisted(() => {
  const insert = vi.fn();
  return {
    pending: [] as Promise<unknown>[],
    insert,
    createAdminClient: vi.fn(() => ({ from: vi.fn(() => ({ insert })) })),
  };
});

// Run after() callbacks immediately and keep their promises so tests can await them.
vi.mock('next/server', () => ({
  after: (fn: () => Promise<unknown>) => {
    pending.push(Promise.resolve().then(fn));
  },
}));
vi.mock('@/lib/supabase/admin', () => ({ createAdminClient }));

import { GET, HEAD } from './route';
import { BOOKING_URL } from '@/lib/tracking/destinations';

const CHROME =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

function call(method: 'GET' | 'HEAD', path: string, headers: Record<string, string> = {}) {
  const url = new URL(path, 'https://onmanto.com');
  const [, , campaign, firmId] = url.pathname.split('/');
  const request = new Request(url, { method, headers: { 'user-agent': CHROME, ...headers } });
  const context = { params: Promise.resolve({ campaign, firmId }) };
  return (method === 'GET' ? GET : HEAD)(request, context);
}

async function flush() {
  await Promise.all(pending.splice(0));
}

beforeEach(() => {
  pending.length = 0;
  insert.mockReset().mockResolvedValue({ error: null });
  createAdminClient.mockClear();
  vi.stubEnv('CLICK_IP_SALT', 'test-salt');
});

describe('GET /r/[campaign]/[firmId]', () => {
  it('redirects to=page to the campaign landing page with no-store', async () => {
    const res = await call('GET', '/r/acc-lt500k-first/0123456789?to=page');
    expect(res.status).toBe(302);
    expect(res.headers.get('location')).toBe('/pt/contabilidade');
    expect(res.headers.get('cache-control')).toBe('no-store');
  });

  it('redirects to=book to the booking calendar', async () => {
    const res = await call('GET', '/r/acc-lt500k-fu/0123456789?to=book');
    expect(res.headers.get('location')).toBe(BOOKING_URL);
  });

  it.each(['', '?to=https://evil.example', '?to=//evil.example', '?to=unknown', '?next=https://evil.example'])(
    'falls back to page and never redirects off the allowlist (%s)',
    async (query) => {
      const res = await call('GET', `/r/acc-lt500k-first/0123456789${query}`);
      expect(res.headers.get('location')).toBe('/pt/contabilidade');
    },
  );

  it('sends unknown campaigns to the default page', async () => {
    const res = await call('GET', '/r/nope/0123456789?to=page');
    expect(res.headers.get('location')).toBe('/pt/sell-side');
    await flush();
    expect(insert).toHaveBeenCalledWith(expect.objectContaining({ campaign: 'nope' }));
  });

  it('logs a human click without the raw IP', async () => {
    await call('GET', '/r/acc-lt500k-first/0123456789?to=book', {
      'x-forwarded-for': '203.0.113.7, 10.0.0.1',
      referer: 'https://mail.google.com/',
    });
    await flush();
    expect(insert).toHaveBeenCalledTimes(1);
    const row = insert.mock.calls[0][0];
    expect(row).toMatchObject({
      campaign: 'acc-lt500k-first',
      firm_id: '0123456789',
      target: 'book',
      user_agent: CHROME,
      referrer: 'https://mail.google.com/',
      is_probable_bot: false,
      bot_reason: null,
    });
    expect(row.ip_hash).toMatch(/^[0-9a-f]{64}$/);
    expect(JSON.stringify(row)).not.toContain('203.0.113.7');
  });

  it('stores no ip_hash when the salt is missing', async () => {
    vi.stubEnv('CLICK_IP_SALT', '');
    await call('GET', '/r/acc-lt500k-first/0123456789', { 'x-forwarded-for': '203.0.113.7' });
    await flush();
    expect(insert.mock.calls[0][0].ip_hash).toBeNull();
  });

  it('flags scanner clicks but still logs and redirects them', async () => {
    const res = await call('GET', '/r/acc-lt500k-first/0123456789?to=book', { 'user-agent': 'python-requests/2.32.3' });
    expect(res.headers.get('location')).toBe(BOOKING_URL);
    await flush();
    expect(insert.mock.calls[0][0]).toMatchObject({ is_probable_bot: true, bot_reason: 'python-requests' });
  });

  describe('fails open', () => {
    beforeEach(() => vi.spyOn(console, 'error').mockImplementation(() => {}));

    it('when the insert returns an error', async () => {
      insert.mockResolvedValue({ error: { message: 'db down' } });
      const res = await call('GET', '/r/acc-lt500k-first/0123456789?to=book');
      await flush();
      expect(res.status).toBe(302);
      expect(res.headers.get('location')).toBe(BOOKING_URL);
      expect(console.error).toHaveBeenCalled();
    });

    it('when the insert throws', async () => {
      insert.mockRejectedValue(new Error('network'));
      const res = await call('GET', '/r/acc-lt500k-first/0123456789?to=page');
      await flush();
      expect(res.status).toBe(302);
      expect(console.error).toHaveBeenCalled();
    });

    it('when the Supabase client cannot be created', async () => {
      createAdminClient.mockImplementationOnce(() => {
        throw new Error('missing env');
      });
      const res = await call('GET', '/r/acc-lt500k-first/0123456789?to=page');
      await flush();
      expect(res.status).toBe(302);
      expect(console.error).toHaveBeenCalled();
    });
  });
});

describe('HEAD /r/[campaign]/[firmId]', () => {
  it('redirects but does not log', async () => {
    const res = await call('HEAD', '/r/acc-lt500k-first/0123456789?to=book');
    await flush();
    expect(res.status).toBe(302);
    expect(res.headers.get('location')).toBe(BOOKING_URL);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(insert).not.toHaveBeenCalled();
  });
});
