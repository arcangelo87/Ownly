import { SECTION_HEADING } from './heading';
import { NumberedCards } from './NumberedCards';
import { between } from './random';
import { ScrollScene } from './ScrollScene';

const CLUSTERS = [230, 485, 715, 965, 1205];

const THREADS = Array.from({ length: 60 }, (_, i) => {
  const cx = CLUSTERS[i % 5];
  const top = cx + between(i, 1, -65, 65);
  return {
    d: `M${top} 0C${top} 260 ${between(i, 2, 100, 1400)} 300 ${cx + between(i, 3, -45, 45)} 700`,
    lit: i % 6 === 0,
  };
});

// The dark green section: numbered cards over threads that draw in on scroll
export function DealWork({ heading, items }: { heading: string; items: { label: string; desc: string }[] }) {
  return (
    <ScrollScene mode="enter" className="relative overflow-clip bg-[var(--color-accent)] px-6 py-24 lg:py-32">
      <svg aria-hidden="true" viewBox="0 0 1440 700" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full" fill="none">
        {THREADS.map(({ d, lit }, i) => (
          <path
            key={i}
            d={d}
            pathLength={1}
            className="home-fall-thread"
            strokeWidth={lit ? 2 : 1}
            style={{ stroke: lit ? 'var(--color-ember)' : 'var(--color-bg)', strokeOpacity: lit ? 0.75 : 0.2 }}
          />
        ))}
      </svg>
      <div className="relative mx-auto max-w-6xl">
        <h2 className={`${SECTION_HEADING} mb-12 lg:mb-16 text-[var(--color-bg)]`}>{heading}</h2>
        <NumberedCards items={items} />
      </div>
    </ScrollScene>
  );
}
