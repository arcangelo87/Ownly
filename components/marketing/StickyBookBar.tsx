'use client';

import { useEffect, useState } from 'react';

// Mobile only: a booking bar that slides up once the hero booking button has
// scrolled out of view, and hides again while the closing section is on screen
// (it has its own button). Tracked link, so a plain <a> in a new tab.
export function StickyBookBar({
  href,
  label,
  heroTargetId,
  closingTargetId,
}: {
  href: string;
  label: string;
  heroTargetId: string;
  closingTargetId: string;
}) {
  const [pastHero, setPastHero] = useState(false);
  const [atClosing, setAtClosing] = useState(false);

  useEffect(() => {
    const hero = document.getElementById(heroTargetId);
    const closing = document.getElementById(closingTargetId);
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === hero) {
          // Past the hero button only once it has left through the top.
          setPastHero(!entry.isIntersecting && entry.boundingClientRect.top < 0);
        }
        if (entry.target === closing) setAtClosing(entry.isIntersecting);
      }
    });
    if (hero) observer.observe(hero);
    if (closing) observer.observe(closing);
    return () => observer.disconnect();
  }, [heroTargetId, closingTargetId]);

  const visible = pastHero && !atClosing;

  return (
    <div
      aria-hidden={!visible}
      className={[
        'md:hidden fixed inset-x-0 bottom-0 z-40 border-t border-[var(--color-border)] bg-[var(--color-bg)] px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]',
        'transition-transform duration-200 ease-out motion-reduce:transition-none',
        visible ? 'translate-y-0' : 'translate-y-full',
      ].join(' ')}
    >
      <a
        href={href}
        target="_blank"
        rel="noopener"
        tabIndex={visible ? 0 : -1}
        className="flex w-full items-center justify-center rounded-full bg-[var(--color-text)] py-3.5 text-[16px] font-bold text-white hover:opacity-90 transition-opacity"
      >
        {label}
      </a>
    </div>
  );
}
