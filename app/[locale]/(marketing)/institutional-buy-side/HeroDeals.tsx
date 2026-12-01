import { getTranslations } from 'next-intl/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { formatEbitda, formatExactPrice, formatRevenue } from '@/lib/format';
import { DealTeaserCard, type DealTeaser } from '@/components/marketing/DealTeaserCard';
import { DealMarquee } from '@/components/marketing/DealMarquee';

const SECTORS = ['accounting', 'insurance', 'lending', 'tourism', 'farming'] as const;
type Sector = (typeof SECTORS)[number];

type Listing = {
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

// Accounting, insurance and lending live under professional_services (or
// elsewhere) in the listings table, so they are recognised by title.
// Tourism and farming map from the sector column.
const TITLE_RULES: [Sector, RegExp][] = [
  ['accounting', /accounting|bookkeeping|payroll|\btax\b|contabil/i],
  ['insurance', /insurance|seguro|assicura/i],
  ['lending', /mortgage|credit|lending|\bloan|cr[ée]dito|mutu/i],
];
const SECTOR_RULES: Record<string, Sector> = {
  hospitality_tourism: 'tourism',
  agriculture_land: 'farming',
};

function classify(l: Listing): Sector | null {
  for (const [sector, re] of TITLE_RULES) if (l.title && re.test(l.title)) return sector;
  return (l.sector && SECTOR_RULES[l.sector]) || null;
}

// Every live listing in one of the five carousel sectors goes in the
// carousel, newest first within each sector, interleaved so neighbouring
// cards come from different sectors. The loop shows each one in turn.
export async function HeroDeals({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'institutionalBuySide.deals' });
  const tDeals = await getTranslations({ locale, namespace: 'deals' });

  const { data } = await createAdminClient()
    .from('listings')
    .select('slug, title, sector, region, country, revenue_range, ebitda_margin, asking_price, asking_price_exact')
    .eq('status', 'live')
    .is('deleted_at', null)
    .not('slug', 'is', null)
    .order('created_at', { ascending: false });

  const groups = new Map<Sector, Listing[]>(SECTORS.map((s) => [s, []]));
  for (const l of (data ?? []) as Listing[]) {
    const sector = classify(l);
    if (sector) groups.get(sector)?.push(l);
  }
  const ordered: { sector: Sector; listing: Listing }[] = [];
  for (let round = 0; ordered.length < (data ?? []).length; round++) {
    const before = ordered.length;
    for (const sector of SECTORS) {
      const listing = groups.get(sector)?.[round];
      if (listing) ordered.push({ sector, listing });
    }
    if (ordered.length === before) break;
  }
  if (ordered.length === 0) return null;

  const deals: DealTeaser[] = ordered.map(({ sector, listing: l }) => {
    const country = l.country ? tDeals(`countries.${l.country}`) : '';
    return {
      key: l.slug ?? '',
      icon: sector,
      sector: t(`sectors.${sector}`),
      location: [l.region, country].filter(Boolean).join(', '),
      description: l.title ?? t(`sectors.${sector}`),
      revenue: formatRevenue(l.revenue_range),
      ebitda: formatEbitda(l.ebitda_margin),
      dealSize: formatExactPrice(l.asking_price_exact, l.asking_price),
      href: `/${locale}/deals/${l.slug}`,
      newTab: true,
    };
  });

  const labels = { revenue: t('revenue'), ebitda: t('ebitda'), dealSize: t('dealSize'), view: t('view') };

  return (
    <DealMarquee label={t('carouselLabel')}>
      {deals.map((deal) => (
        <DealTeaserCard key={deal.key} deal={deal} labels={labels} />
      ))}
    </DealMarquee>
  );
}
