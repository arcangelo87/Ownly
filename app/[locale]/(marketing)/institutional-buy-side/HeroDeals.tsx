import { getTranslations } from 'next-intl/server';
import { getHomeDeals, HOME_SECTORS, type HomeListing, type HomeSector } from '@/lib/listings/home-deals';
import { formatEbitda, formatExactPrice, formatRevenue } from '@/lib/format';
import { DealTeaserCard, type DealTeaser } from '@/components/marketing/DealTeaserCard';
import { DealMarquee } from '@/components/marketing/DealMarquee';

// Every live listing in one of the five carousel sectors goes in the
// carousel, newest first within each sector, interleaved so neighbouring
// cards come from different sectors. The loop shows each one in turn.
export async function HeroDeals({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'institutionalBuySide.deals' });
  const tDeals = await getTranslations({ locale, namespace: 'deals' });

  const groups = await getHomeDeals();
  const rounds = Math.max(...HOME_SECTORS.map((sector) => groups[sector].length));
  const ordered: { sector: HomeSector; listing: HomeListing }[] = [];
  for (let round = 0; round < rounds; round++) {
    for (const sector of HOME_SECTORS) {
      const listing = groups[sector][round];
      if (listing) ordered.push({ sector, listing });
    }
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
