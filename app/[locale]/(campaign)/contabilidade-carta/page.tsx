import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { pageMetadata } from '@/lib/seo/metadata';
import { ContabilidadeLanding } from '@/components/campaign/ContabilidadeLanding';
import { CONTABILIDADE_CARTA } from '@/lib/campaigns/contabilidade';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata('/contabilidade-carta', locale);
}

// Same page as /contabilidade at its own URL, so this channel (the letter) has
// its own path in analytics and its own booking campaign. Portuguese only:
// /en/contabilidade-carta goes to the English /contabilidade page.
export default async function ContabilidadeCartaPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (locale !== 'pt') redirect('/en/contabilidade');
  return <ContabilidadeLanding bookHref={CONTABILIDADE_CARTA.bookHref} source="contabilidade-carta" />;
}
