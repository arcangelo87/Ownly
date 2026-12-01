'use client';

import { useEffect, useRef, useState } from 'react';

interface SectorPipelineProps {
  labels: {
    accounting: string;
    insurance: string;
    lending: string;
    tourism: string;
    manufacturing: string;
    farming: string;
  };
  doneLabel: string;
  ariaLabel: string;
}

const PIPE = 'M44 120 C70 84 104 86 124 98 C150 112 176 84 198 112 C226 100 252 92 276 112 C304 96 330 90 358 110 C388 96 420 92 450 112';
const NODES: [number, number][] = [
  [44, 120],
  [124, 98],
  [198, 112],
  [276, 112],
  [358, 110],
  [450, 112],
];
const TRAVEL_MS = 3600;
const START_MS = 1100; // after the hero text has faded in

const ink = { stroke: 'var(--color-accent)' };
const accent = { stroke: 'var(--color-terracotta)' };
const line = { fill: 'none', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
const fine = { ...ink, strokeWidth: 0.8 };

// Homepage illustration: six sectors (drawn in one order, placed in another
// via translate so neighbouring sectors read as a mix) on a desk, joined by a
// pipeline. A marker travels the line once and each sector it reaches is
// inked in and ticked. Start states live in globals.css (.sector-pipeline)
// and only apply with scripting on and motion allowed, so crawlers, no-JS and
// reduced-motion visitors see the finished drawing.
export function SectorPipeline({ labels, doneLabel, ariaLabel }: SectorPipelineProps) {
  const ref = useRef<SVGSVGElement>(null);
  const [lit, setLit] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setLit(NODES.length + 1);
      return;
    }
    // Where each node sits along PIPE (0 to 1), so ticks land as the marker passes
    const probe = el.querySelector<SVGPathElement>('[data-pipe]');
    const total = probe?.getTotalLength() ?? 1;
    const nodeAt = NODES.map(([nx, ny]) => {
      let best = 0;
      let bestDist = Infinity;
      for (let l = 0; l <= total; l += 1) {
        const p = probe ? probe.getPointAtLength(l) : { x: 0, y: 0 };
        const d = (p.x - nx) ** 2 + (p.y - ny) ** 2;
        if (d < bestDist) {
          bestDist = d;
          best = l;
        }
      }
      return best / total;
    });
    const mounted = performance.now();
    const timers: number[] = [];
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        observer.disconnect();
        const wait = Math.max(0, START_MS - (performance.now() - mounted));
        timers.push(window.setTimeout(() => setPlaying(true), wait));
        nodeAt.forEach((at, i) => {
          timers.push(window.setTimeout(() => setLit(i + 1), wait + at * TRAVEL_MS));
        });
        timers.push(window.setTimeout(() => setLit(NODES.length + 1), wait + TRAVEL_MS + 300));
      },
      { threshold: 0.4 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      timers.forEach(clearTimeout);
    };
  }, []);

  const on = (i: number) => (lit > i ? { 'data-on': '' } : {});
  const label = (x: number, text: string) => (
    <text x={x} y={206} fontSize={10} textAnchor="middle" fill="var(--color-muted)" fontFamily="var(--font-sans)">
      {text}
    </text>
  );

  return (
    <svg
      ref={ref}
      viewBox="0 76 510 162"
      role="img"
      aria-label={ariaLabel}
      className="sector-pipeline w-full h-auto overflow-visible"
      {...(playing ? { 'data-playing': '' } : {})}
    >
      <path d="M8 182 H502" style={{ ...ink, strokeWidth: 1.2 }} />

      <g data-obj {...on(1)} transform="translate(80 0)">
        <path d="M14 180 L44 172 L74 180 V142 L44 134 L14 142 Z" style={{ ...line, ...ink }} />
        <path d="M44 134 V172" style={{ ...line, ...ink, strokeWidth: 1.2 }} />
        <path d="M20 150 l18 -5 M20 157 l18 -5 M20 164 l18 -5 M50 145 l18 5 M50 152 l18 5 M50 159 l18 5" style={fine} />
        {label(44, labels.accounting)}
      </g>

      <g data-obj {...on(3)} transform="translate(152 0)">
        <path d="M96 142 Q124 104 152 142" style={{ ...line, ...ink }} />
        <path
          d="M96 142 Q103 136 110 142 Q117 136 124 142 Q131 136 138 142 Q145 136 152 142"
          style={{ ...line, ...ink, strokeWidth: 1.2 }}
        />
        <path d="M124 112 V172 q0 8 -7 8 q-6 0 -6 -6" style={{ ...line, ...ink }} />
        <path d="M124 112 Q112 124 110 142 M124 112 Q136 124 138 142" style={{ ...fine, fill: 'none' }} />
        {label(124, labels.insurance)}
      </g>

      <g data-obj {...on(5)} transform="translate(246 0)">
        <path d="M176 180 L182 128 L220 132 L214 184 Z" style={{ ...line, ...ink }} />
        <path d="M186 140 l26 3 M185 148 l26 3 M184 156 l20 2" style={fine} />
        <path d="M188 170 q4 -8 7 -1 q3 7 6 -2 q3 -6 7 0" style={{ ...line, ...accent, strokeWidth: 1.4 }} />
        <path d="M226 178 L248 140 l4 2 L230 180 Z M226 178 l-2 6" style={{ ...line, ...ink, strokeWidth: 1.4 }} />
        {label(204, labels.lending)}
      </g>

      <g data-obj {...on(0)} transform="translate(-232 0)">
        <path d="M276 128 a6 6 0 1 0 .1 0" style={{ ...line, ...ink }} />
        <path d="M282 134 H304 M296 134 v6 M302 134 v5" style={{ ...line, ...ink }} />
        <path d="M274 140 L264 160 L274 180 L284 160 Z" style={{ ...line, ...ink }} />
        <text x={274} y={164} fontSize={10} textAnchor="middle" fill="var(--color-accent)" fontFamily="var(--font-mono)">
          12
        </text>
        {label(276, labels.tourism)}
      </g>

      <g data-obj {...on(2)} transform="translate(-162 0)">
        <path d="M358 145 a13 13 0 1 0 .1 0 M358 153 a5 5 0 1 0 .1 0" style={{ ...line, ...ink }} />
        <path d="M371.0 158.0 L376.0 158.0 M367.2 167.2 L370.7 170.7 M358.0 171.0 L358.0 176.0 M348.8 167.2 L345.3 170.7 M345.0 158.0 L340.0 158.0 M348.8 148.8 L345.3 145.3 M358.0 145.0 L358.0 140.0 M367.2 148.8 L370.7 145.3" style={{ ...line, ...ink, strokeWidth: 3, strokeLinecap: 'butt' }} />
        <path d="M384 165 a7 7 0 1 0 .1 0" style={{ ...line, ...ink, strokeWidth: 1.2 }} />
        <path d="M390.1 175.5 L392.7 177.0 M384.0 179.0 L384.0 182.0 M377.9 175.5 L375.3 177.0 M377.9 168.5 L375.3 167.0 M384.0 165.0 L384.0 162.0 M390.1 168.5 L392.7 167.0" style={{ ...line, ...ink, strokeWidth: 2.4, strokeLinecap: 'butt' }} />
        {label(366, labels.manufacturing)}
      </g>

      <g data-obj {...on(4)} transform="translate(-84 0)">
        <path d="M420 180 Q446 170 472 180 M432 180 Q452 173 476 180" style={{ ...fine, fill: 'none' }} />
        <path d="M452 180 V130 M462 180 V120 M472 180 V130" style={{ ...line, ...ink }} />
        <path d="M452 134 l-4 -5 M452 134 l4 -5 M452 142 l-4 -5 M452 142 l4 -5 M462 124 l-4 -5 M462 124 l4 -5 M462 132 l-4 -5 M462 132 l4 -5 M462 140 l-4 -5 M462 140 l4 -5 M472 134 l-4 -5 M472 134 l4 -5 M472 142 l-4 -5 M472 142 l4 -5" style={{ ...line, ...ink, strokeWidth: 1.2 }} />
        <path d="M424 134 a8 8 0 1 0 .1 0" style={{ ...line, ...accent, strokeWidth: 1.2 }} />
        {label(450, labels.farming)}
      </g>

      <path data-pipe d={PIPE} style={{ ...accent, fill: 'none', strokeWidth: 1.4, strokeDasharray: '3 4' }} />

      {NODES.map(([x, y], i) => (
        <g key={x} data-chk {...on(i)}>
          <circle cx={x + 10} cy={y - 10} r={7} fill="var(--color-accent)" />
          <path
            d={`M${x + 6.5} ${y - 10} l2.5 2.5 l4.5 -5`}
            style={{ ...line, stroke: 'var(--color-bg)' }}
          />
        </g>
      ))}

      <circle data-token r={5} fill="var(--color-terracotta)" style={{ offsetPath: `path('${PIPE}')` }} />

      <text
        data-done
        {...on(NODES.length)}
        x={255}
        y={232}
        fontSize={11}
        fontWeight={600}
        textAnchor="middle"
        fill="var(--color-accent)"
        fontFamily="var(--font-sans)"
      >
        {doneLabel}
      </text>
    </svg>
  );
}
