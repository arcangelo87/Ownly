import { describe, expect, it } from 'vitest';
import { BOOKING_URL, DEFAULT_LANDING_PATH, resolveDestination, resolveTarget } from './destinations';

describe('resolveTarget', () => {
  it.each([
    ['page', 'page'], ['book', 'book'], [null, 'page'], ['', 'page'],
    ['BOOK', 'page'], ['https://evil.example', 'page'], ['//evil.example', 'page'],
  ])('%j -> %s', (to, expected) => expect(resolveTarget(to)).toBe(expected));
});

describe('resolveDestination', () => {
  it('sends book to the booking calendar', () => {
    expect(resolveDestination('acc-lt500k-first', 'book')).toBe(BOOKING_URL);
  });
  it('sends page to the campaign landing path', () => {
    expect(resolveDestination('acc-lt500k-first', 'page')).toBe('/pt/contabilidade');
    expect(resolveDestination('acc-lt500k-fu', 'page')).toBe('/pt/contabilidade');
    expect(resolveDestination('web-sell-side', 'page')).toBe('/pt/sell-side');
    expect(resolveDestination('web-contabilidade-carta', 'page')).toBe('/pt/contabilidade-carta');
    expect(resolveDestination('carta-qr', 'page')).toBe('/pt/contabilidade-carta');
  });
  it.each(['unknown', '__proto__', 'constructor', 'toString', ''])('unknown campaign %j -> default', (c) => {
    expect(resolveDestination(c, 'page')).toBe(DEFAULT_LANDING_PATH);
  });
});
