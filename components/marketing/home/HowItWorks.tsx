import { getTranslations } from 'next-intl/server';
import { formatEbitda, formatExactPrice, formatRevenue } from '@/lib/format';
import { getHomeDeals, HOME_SECTORS } from '@/lib/listings/home-deals';
import { PipelineBoard, type PipelineCopy, type PipelineLane } from './PipelineBoard';

// "How it works": loads the newest live listing per sector for the board.
// A sector without one keeps its chip and shows an invitation instead.
export async function HowItWorks({ locale, copy }: { locale: string; copy: PipelineCopy }) {
  const t = await getTranslations({ locale, namespace: 'institutionalBuySide' });
  const groups = await getHomeDeals();

  const lanes: PipelineLane[] = HOME_SECTORS.map((sector) => {
    const label = t(`deals.sectors.${sector}`);
    const l = groups[sector][0];
    if (!l) return { sector, label, deal: null };
    const metrics: { label: string; value: string }[] = [];
    if (l.revenue_range) metrics.push({ label: t('deals.revenue'), value: formatRevenue(l.revenue_range) });
    if (l.ebitda_margin && l.ebitda_margin !== 'not_sure') {
      metrics.push({ label: t('deals.ebitda'), value: formatEbitda(l.ebitda_margin) });
    }
    if (l.asking_price || l.asking_price_exact != null) {
      metrics.push({ label: t('deals.dealSize'), value: formatExactPrice(l.asking_price_exact, l.asking_price) });
    }
    return {
      sector,
      label,
      deal: { title: l.title ?? label, region: l.region, href: `/${locale}/deals/${l.slug}`, metrics },
    };
  });

  return <PipelineBoard lanes={lanes} copy={copy} />;
}
