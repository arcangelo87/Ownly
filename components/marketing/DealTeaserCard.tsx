import Link from 'next/link';

export type SectorIconKey = 'accounting' | 'insurance' | 'lending' | 'tourism' | 'farming' | 'other';

export interface DealTeaser {
  key: string;
  icon: SectorIconKey;
  sector: string;
  location: string;
  description: string;
  revenue: string;
  ebitda: string;
  dealSize: string;
  href?: string;
  newTab?: boolean;
}

interface DealTeaserCardProps {
  deal: DealTeaser;
  labels: { revenue: string; ebitda: string; dealSize: string; view: string };
}

const stroke = {
  fill: 'none',
  stroke: 'var(--color-accent)',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

// Line-art sector marks, same hand as the homepage illustration
function SectorIcon({ icon }: { icon: SectorIconKey }) {
  const paths: Record<SectorIconKey, string> = {
    accounting: 'M3 21 L14 18 L25 21 V8 L14 5 L3 8 Z M14 5 V18',
    insurance: 'M3 14 Q14 0 25 14 Q19.5 10 14 14 Q8.5 10 3 14 M14 4 V22 q0 3 -3 3 q-2 0 -2 -2',
    lending: 'M5 24 L7 4 L21 5.5 L19 25.5 Z M9 18 q2 -4 3.5 -0.5 q1.5 3.5 3 -1',
    tourism: 'M14 3 a3 3 0 1 0 .1 0 M14 9 L9 16 L14 25 L19 16 Z M17 6 H26 M23 6 v3',
    farming: 'M10 25 V9 M16 25 V5 M22 25 V9 M10 13 l-3 -3 M10 13 l3 -3 M16 9 l-3 -3 M16 9 l3 -3 M16 15 l-3 -3 M16 15 l3 -3 M22 13 l-3 -3 M22 13 l3 -3 M3 25 Q14 20 25 25',
    other: 'M4 10 H24 V24 H4 Z M10 10 V6 H18 V10 M4 16 H24',
  };
  return (
    <svg viewBox="0 0 28 28" width={28} height={28} aria-hidden="true" className="shrink-0">
      <path d={paths[icon]} style={stroke} />
    </svg>
  );
}

// Compact "deal memo" card: no photo, sector mark, three figures
export function DealTeaserCard({ deal, labels }: DealTeaserCardProps) {
  const metrics = [
    { label: labels.revenue, value: deal.revenue },
    { label: labels.ebitda, value: deal.ebitda },
    { label: labels.dealSize, value: deal.dealSize },
  ];
  const body = (
    <>
      <div className="flex items-start gap-3">
        <SectorIcon icon={deal.icon} />
        <div className="min-w-0">
          <p className="text-[12px] font-semibold text-[var(--color-accent)] leading-tight">{deal.sector}</p>
          <p className="text-[12px] text-[var(--color-muted)] leading-tight mt-0.5">{deal.location}</p>
        </div>
      </div>
      <p className="text-[14px] text-[var(--color-text)] leading-[1.5] line-clamp-2 min-h-[42px]">{deal.description}</p>
      <dl className="grid grid-cols-3 gap-2 pt-3 border-t border-[var(--color-border)]">
        {metrics.map(({ label, value }) => (
          <div key={label} className="min-w-0">
            <dt className="text-[11px] text-[var(--color-muted)] leading-tight">{label}</dt>
            <dd className="font-[family-name:var(--font-mono)] text-[14px] text-[var(--color-text)] mt-1 whitespace-nowrap">
              {value}
            </dd>
          </div>
        ))}
      </dl>
      {deal.href && <span className="text-[13px] text-[var(--color-terracotta)]">{labels.view}</span>}
    </>
  );
  const className =
    'flex flex-col gap-4 text-left bg-[var(--color-bg)] border border-[var(--color-border)] rounded-md p-5 h-full transition-colors';
  return deal.href ? (
    <Link
      href={deal.href}
      className={`${className} hover:border-[var(--color-accent)]`}
      {...(deal.newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  );
}
