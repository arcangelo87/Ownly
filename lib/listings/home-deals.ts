import { cache } from 'react';
import { createAdminClient } from '@/lib/supabase/admin';

export const HOME_SECTORS = ['accounting', 'insurance', 'lending', 'tourism', 'farming'] as const;
export type HomeSector = (typeof HOME_SECTORS)[number];

export type HomeListing = {
  slug: string | null;
  title: string | null;
  sector: string | null;
  region: string | null;
  country: string | null;
  revenue_range: string | null;
  ebitda_margin: string | null;
  asking_price: string | null;
  asking_price_exact: number | null;
};

export type HomeDealGroups = Record<HomeSector, HomeListing[]>;

// Accounting, insurance and lending live under professional_services (or
// elsewhere) in the listings table, so they are recognised by title.
// Tourism and farming map from the sector column.
const TITLE_RULES: [HomeSector, RegExp][] = [
  ['accounting', /accounting|bookkeeping|payroll|\btax\b|contabil/i],
  ['insurance', /insurance|seguro|assicura/i],
  ['lending', /mortgage|credit|lending|\bloan|cr[ée]dito|mutu/i],
];
const SECTOR_RULES: Record<string, HomeSector> = {
  hospitality_tourism: 'tourism',
  agriculture_land: 'farming',
};

export function classifyListing(l: Pick<HomeListing, 'title' | 'sector'>): HomeSector | null {
  for (const [sector, re] of TITLE_RULES) if (l.title && re.test(l.title)) return sector;
  return (l.sector && SECTOR_RULES[l.sector]) || null;
}

export function groupBySector(listings: HomeListing[]): HomeDealGroups {
  const groups: HomeDealGroups = { accounting: [], insurance: [], lending: [], tourism: [], farming: [] };
  for (const l of listings) {
    const sector = classifyListing(l);
    if (sector) groups[sector].push(l);
  }
  return groups;
}

// Live listings in the homepage sectors, newest first within each. Cached per
// request: the carousel and the pipeline share one query.
export const getHomeDeals = cache(async (): Promise<HomeDealGroups> => {
  const { data } = await createAdminClient()
    .from('listings')
    .select('slug, title, sector, region, country, revenue_range, ebitda_margin, asking_price, asking_price_exact')
    .eq('status', 'live')
    .is('deleted_at', null)
    .not('slug', 'is', null)
    .order('created_at', { ascending: false });
  return groupBySector((data ?? []) as HomeListing[]);
});
