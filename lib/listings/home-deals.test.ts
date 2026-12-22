import { describe, expect, it } from 'vitest';
import { classifyListing, groupBySector, type HomeListing } from './home-deals';

const listing = (title: string | null, sector: string | null): HomeListing => ({
  slug: 's', title, sector, region: null, country: 'PT',
  revenue_range: null, ebitda_margin: null, asking_price: null, asking_price_exact: null,
});

describe('homepage deal classification', () => {
  it('recognises professional services by title', () => {
    expect(classifyListing(listing('Accounting & Tax Practice', 'professional_services'))).toBe('accounting');
    expect(classifyListing(listing('Insurance Brokerage', 'professional_services'))).toBe('insurance');
    expect(classifyListing(listing('Mortgage & Credit Brokerage', 'professional_services'))).toBe('lending');
  });
  it('maps tourism and farming from the sector column, even without a title', () => {
    expect(classifyListing(listing(null, 'hospitality_tourism'))).toBe('tourism');
    expect(classifyListing(listing('Almond Farm', 'agriculture_land'))).toBe('farming');
  });
  it('leaves other sectors out and keeps empty sectors as empty lists', () => {
    const groups = groupBySector([listing('Go Kart Track', 'leisure_entertainment'), listing('First', 'hospitality_tourism'), listing('Second', 'hospitality_tourism')]);
    expect(groups.tourism.map((l) => l.title)).toEqual(['First', 'Second']);
    expect(groups.accounting).toEqual([]);
  });
});
