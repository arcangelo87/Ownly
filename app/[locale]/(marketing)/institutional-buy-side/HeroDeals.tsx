import { getTranslations } from 'next-intl/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { formatEbitda, formatExactPrice, formatRevenue } from '@/lib/format';
import { DealTeaserCard, type DealTeaser, type SectorIconKey } from '@/components/marketing/DealTeaserCard';
import { DealMarquee } from '@/components/marketing/DealMarquee';

// One real listing per homepage sector, picked by hand. If a listing is taken
// down (sold, unpublished) its card simply drops out of the carousel.
const FEATURED: { slug: string; sector: Exclude<SectorIconKey, 'other'> }[] = [
  { slug: 'professional-services-lisboa-portugal-0a6003', sector: 'accounting' },
  { slug: 'professional-services-norte-portugal-b5a071', sector: 'insurance' },
  { slug: 'professional-services-algarve-portugal-2b4ba4', sector: 'lending' },
  { slug: 'hospitality-and-tourism-toscana-italy', sector: 'tourism' },
  { slug: 'manufacturing-veneto-italy', sector: 'manufacturing' },
];

type Listing = {
  slug: string;
  title: string | null;
  region: string | null;
  country: string | null;
  revenue_range: string | null;
  ebitda_margin: string | null;
  asking_price: string | null;
  asking_price_exact: number | null;
};

export async function HeroDeals({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'institutionalBuySide.deals' });
  const tDeals = await getTranslations({ locale, namespace: 'deals' });

  const { data } = await createAdminClient()
    .from('listings')
    .select('slug, title, region, country, revenue_range, ebitda_margin, asking_price, asking_price_exact')
    .in(
      'slug',
      FEATURED.map((f) => f.slug),
    )
    .eq('status', 'live')
    .is('deleted_at', null);
  const bySlug = new Map(((data ?? []) as Listing[]).map((l) => [l.slug, l]));

  const deals: DealTeaser[] = FEATURED.flatMap(({ slug, sector }) => {
    const l = bySlug.get(slug);
    if (!l) return [];
    const country = l.country ? tDeals(`countries.${l.country}`) : '';
    return [
      {
        key: slug,
        icon: sector,
        sector: t(`sectors.${sector}`),
        location: [l.region, country].filter(Boolean).join(', '),
        description: l.title ?? t(`sectors.${sector}`),
        revenue: formatRevenue(l.revenue_range),
        ebitda: formatEbitda(l.ebitda_margin),
        dealSize: formatExactPrice(l.asking_price_exact, l.asking_price),
        href: `/${locale}/deals/${slug}`,
      },
    ];
  });
  if (deals.length === 0) return null;

  const labels = { revenue: t('revenue'), ebitda: t('ebitda'), dealSize: t('dealSize'), view: t('view') };

  return (
    <DealMarquee label={t('carouselLabel')}>
      {deals.map((deal) => (
        <DealTeaserCard key={deal.key} deal={deal} labels={labels} />
      ))}
    </DealMarquee>
  );
}
