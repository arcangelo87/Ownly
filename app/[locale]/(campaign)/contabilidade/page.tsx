import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo/metadata';
import { ContabilidadeLanding } from '@/components/campaign/ContabilidadeLanding';
import { CONTABILIDADE } from '@/lib/campaigns/contabilidade';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata('/contabilidade', locale);
}

// Landing page for the accounting-firm cold emails (noindex, see SITE_PAGES).
export default function ContabilidadePage() {
  return <ContabilidadeLanding bookHref={CONTABILIDADE.bookHref} source="contabilidade" />;
}
