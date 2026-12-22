import type { CSSProperties } from 'react';
import { ScrollScene } from './ScrollScene';

// Three or four numbered cards. On desktop they rise into place one after another as
// the row scrolls up (home.css).
export function NumberedCards({ items }: { items: { label: string; desc: string }[] }) {
  return (
    <ScrollScene as="ol" mode="enter" end={0.3} className={`grid grid-cols-1 gap-6 ${items.length === 4 ? 'md:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-3 lg:gap-10'}`}>
      {items.map(({ label, desc }, i) => (
        <li
          key={label}
          // Spread over 0 to 2, so the last card always lands as the scroll ends
          style={{ '--rise-i': (i * 2) / (items.length - 1) } as CSSProperties}
          className={`home-rise rounded-2xl bg-[var(--color-card)] p-7 ${items.length === 4 ? '' : 'lg:p-9'} text-[var(--color-text)]`}
        >
          <div aria-hidden="true">
            <div className="h-1 bg-[var(--color-terracotta)]" />
            <div className="my-5 lg:my-6 font-[family-name:var(--font-serif)] text-[48px] lg:text-[64px] font-semibold lining-nums leading-none text-[var(--color-terracotta)]">
              0{i + 1}
            </div>
          </div>
          <h3 className="mb-3 text-[20px] lg:text-[22px] font-semibold leading-[1.3]">{label}</h3>
          <p className="text-[16px] leading-[1.6] text-[var(--color-muted)]">{desc}</p>
        </li>
      ))}
    </ScrollScene>
  );
}
