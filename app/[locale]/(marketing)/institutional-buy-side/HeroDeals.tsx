import { getTranslations } from 'next-intl/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { formatEbitda, formatExactPrice, formatRevenue } from '@/lib/format';
import { DealTeaserCard, type DealTeaser, type SectorIconKey } from '@/components/marketing/DealTeaserCard';
import { revealDelay } from '@/components/marketing/revealDelay';

const MIN_LIVE = 3;
const SAMPLE_KEYS = ['deal1', 'deal2', 'deal3'] as const;

type LiveListing = {
  id: string;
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

const ICON_BY_SECTOR: Record<string, SectorIconKey> = {
  professional_services: 'accounting',
  hospitality_tourism: 'tourism',
};

// Homepage hero deal cards: the latest live listings (sector, place and
// banded figures only), or labelled illustrative samples while there are
// fewer than MIN_LIVE.
export async function HeroDeals({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'institutionalBuySide.deals' });
  const tDeals = await getTranslations({ locale, namespace: 'deals' });

  const { data } = await createAdminClient()
    .from('listings')
    .select('id, slug, title, sector, region, country, revenue_range, ebitda_margin, asking_price, asking_price_exact')
    .eq('status', 'live')
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .limit(MIN_LIVE);
  const live = (data ?? []) as LiveListing[];
  const useLive = live.length >= MIN_LIVE;

  const deals: DealTeaser[] = useLive
    ? live.map((l) => {
        const sector = l.sector ? tDeals(`sectors.${l.sector}`) : '';
        const country = l.country ? tDeals(`countries.${l.country}`) : '';
        return {
          key: l.id,
          icon: (l.sector && ICON_BY_SECTOR[l.sector]) || 'other',
          sector,
          location: [l.region, country].filter(Boolean).join(', '),
          description: l.title ?? sector,
          revenue: formatRevenue(l.revenue_range),
          ebitda: formatEbitda(l.ebitda_margin),
          dealSize: formatExactPrice(l.asking_price_exact, l.asking_price),
          href: l.slug ? `/${locale}/deals/${l.slug}` : undefined,
        };
      })
    : SAMPLE_KEYS.map((k) => ({
        key: k,
        icon: t(`samples.${k}.icon`) as SectorIconKey,
        sector: t(`samples.${k}.sector`),
        location: t(`samples.${k}.location`),
        description: t(`samples.${k}.description`),
        revenue: t(`samples.${k}.revenue`),
        ebitda: t(`samples.${k}.ebitda`),
        dealSize: t(`samples.${k}.dealSize`),
      }));

  const labels = { revenue: t('revenue'), ebitda: t('ebitda'), dealSize: t('dealSize'), view: t('view') };

  return (
    <div style={revealDelay(5)} className="mt-12 mx-auto max-w-5xl">
      <div className="reveal-load grid grid-cols-1 md:grid-cols-3 gap-4">
        {deals.map((deal, i) => (
          <div key={deal.key} style={revealDelay(6 + i)} className={i === 2 ? 'hidden md:block' : undefined}>
            <DealTeaserCard deal={deal} labels={labels} />
          </div>
        ))}
      </div>
      {!useLive && <p className="mt-4 text-[12px] text-[var(--color-muted)]">{t('sampleNote')}</p>}
    </div>
  );
}
