'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useTranslations } from 'next-intl';
import { between, seeded } from './random';

export interface PipelineLane {
  sector: string;
  label: string;
  deal: { title: string; region: string | null; href: string; metrics: { label: string; value: string }[] } | null;
}

// Board geometry in design units, scaled to the window by home.css (--u)
const TOP = 222;
const GATES = [310, 390, 470];
const CARD_TOP = 580;
// How many candidate threads each check stops
const STOPPED = [18, 10, 6];
const LANE_X = [240, 480, 720, 960, 1200];

function laneGeometry(lane: number) {
  const cx = LANE_X[lane];
  const candidates = STOPPED.flatMap((count, gate) =>
    Array.from({ length: count }, (_, n) => {
      const seed = lane * 100 + gate * 30 + n;
      const from = cx + between(seed, 1, -52, 52);
      const to = cx + between(seed, 2, -100, 100);
      const y = GATES[gate];
      const mid = (y - TOP) * 0.54;
      return { d: `M${from} ${TOP}C${from} ${Math.round(TOP + mid)} ${to} ${Math.round(y - mid)} ${to} ${y}`, x: to, y, gate, seed };
    }),
  );
  const winners = [-1.5, -0.5, 0.5, 1.5].map((k) => {
    const top = cx + k * 28;
    const mid = cx + k * 60;
    const end = cx + k * 6;
    return `M${top} ${TOP}C${top} ${TOP + 108} ${mid} ${TOP + 138} ${mid} ${TOP + 208}S${end} ${CARD_TOP - 50} ${end} ${CARD_TOP}`;
  });
  return { candidates, moving: candidates.filter((_, n) => n % 4 === 0), winners };
}

const LANES = LANE_X.map((_, i) => laneGeometry(i));

// How it works. One set of markup, three layouts (home.css): a plain list on
// phones, the finished board on desktop, and the same board pinned and drawn
// by scroll where scroll-driven animations and motion are available.
export function PipelineBoard({ lanes }: { lanes: PipelineLane[] }) {
  const t = useTranslations('institutionalBuySide');
  const ref = useRef<HTMLElement>(null);
  const [off, setOff] = useState<ReadonlySet<string>>(new Set());

  // Looping dots only run while the section is on screen
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => el.toggleAttribute('data-live', entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Hiding the last sector brings them all back, so the board is never empty
  const toggle = (sector: string) =>
    setOff((prev) => {
      const next = new Set(prev);
      if (!next.delete(sector)) next.add(sector);
      return next.size === lanes.length ? new Set() : next;
    });

  const steps = ([1, 2, 3] as const).map((n) => ({ title: t(`howItWorks.step${n}Label`), desc: t(`howItWorks.step${n}Desc`) }));
  const checks = ([1, 2, 3] as const).map((n) => t(`howItWorks.check${n}`));
  const hasDeals = lanes.some((l) => l.deal);

  return (
    <section ref={ref} aria-labelledby="how-it-works" className="pipe">
      <div className="pipe-pin">
        <div className="pipe-stage">
          <h2 id="how-it-works" className="pipe-heading">
            {t('howItWorks.heading')}
          </h2>
          <ol className="pipe-steps">
            {steps.map(({ title, desc }, i) => (
              <li key={title}>
                <span className="pipe-progress" aria-hidden="true">
                  {t('howItWorks.progress', { step: i + 1 })}
                </span>
                <span className="pipe-number" aria-hidden="true">
                  0{i + 1}
                </span>
                <h3>{title}</h3>
                <p>{desc}</p>
              </li>
            ))}
          </ol>

          <div className="pipe-board">
            <svg viewBox="0 0 1440 840" aria-hidden="true" className="pipe-net" fill="none">
              {GATES.map((y, i) => (
                <line key={y} x1={60} x2={1380} y1={y} y2={y} className={`pipe-gate pipe-g${i}`} />
              ))}
              {lanes.map((lane, i) => {
                const { candidates, moving, winners } = LANES[i];
                return (
                  <g key={lane.sector} className="pipe-lane" {...(off.has(lane.sector) ? { 'data-off': '' } : {})}>
                    {candidates.map(({ d, seed }) => (
                      <path key={seed} d={d} pathLength={1} className="pipe-thread" />
                    ))}
                    {candidates.map(({ x, y, gate, seed }) => (
                      <circle key={seed} cx={x} cy={y} r={2} className={`pipe-stop pipe-g${gate}`} />
                    ))}
                    <g className="pipe-flow">
                      {moving.map(({ d, x, y, seed }) => {
                        const timing = {
                          animationDuration: `${(3 + seeded(seed, 3) * 3).toFixed(2)}s`,
                          animationDelay: `${(-seeded(seed, 4) * 6).toFixed(2)}s`,
                        };
                        return (
                          <g key={seed}>
                            <circle r={3.2} className="pipe-dot" style={{ offsetPath: `path("${d}")`, ...timing }} />
                            <circle cx={x} cy={y} r={13} className="pipe-ring" style={timing} />
                          </g>
                        );
                      })}
                    </g>
                    {lane.deal &&
                      winners.map((d, n) => (
                        <path key={d} d={d} pathLength={1} className="pipe-winner" style={{ '--n': n } as CSSProperties} />
                      ))}
                    {lane.deal && (
                      <g className="pipe-win">
                        {winners.map((d, n) => (
                          <circle
                            key={d}
                            r={4.5}
                            className="pipe-dot pipe-dot-win"
                            style={{ offsetPath: `path("${d}")`, animationDuration: '3.2s', animationDelay: `${(-seeded(i * 10 + n, 5) * 3.2).toFixed(2)}s` }}
                          />
                        ))}
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>

            <div role="group" aria-label={t('howItWorks.sectorsLabel')} className="pipe-chips">
              {lanes.map(({ sector, label }, i) => (
                <button
                  key={sector}
                  type="button"
                  aria-pressed={!off.has(sector)}
                  onClick={() => toggle(sector)}
                  className="pipe-chip"
                  style={{ '--x': LANE_X[i] } as CSSProperties}
                >
                  {label}
                </button>
              ))}
            </div>

            <ul className="pipe-checks">
              {checks.map((label, i) => (
                <li key={label} className={`pipe-g${i}`} style={{ '--y': GATES[i] } as CSSProperties}>
                  {label}
                </li>
              ))}
            </ul>

            <ul className="pipe-cards">
              {lanes.map(({ sector, label, deal }, i) => (
                <li
                  key={sector}
                  className="pipe-card"
                  style={{ '--x': LANE_X[i] } as CSSProperties}
                  inert={off.has(sector)}
                  {...(off.has(sector) ? { 'data-off': '' } : {})}
                  {...(deal ? {} : { 'data-empty': '' })}
                >
                  <a href={deal ? deal.href : '#enquiry'} {...(deal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                    <span className="pipe-card-sector">{[label, deal?.region].filter(Boolean).join(' · ')}</span>
                    <span className="pipe-card-title">{deal ? deal.title : t('howItWorks.emptyTitle')}</span>
                    {deal ? (
                      deal.metrics.map((m) => (
                        <span key={m.label} className="pipe-card-metric">
                          {m.label} <span className="whitespace-nowrap">{m.value}</span>
                        </span>
                      ))
                    ) : (
                      <span className="pipe-card-cta">{t('howItWorks.emptyDesc')}</span>
                    )}
                  </a>
                </li>
              ))}
            </ul>

            <p className="pipe-foot">
              {hasDeals && <>{t('howItWorks.note')} </>}
              <a href="#enquiry">{t('hero.cta')} →</a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
