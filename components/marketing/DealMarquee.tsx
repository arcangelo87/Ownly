'use client';

import { Children, useEffect, useRef } from 'react';

interface DealMarqueeProps {
  children: React.ReactNode;
  label: string;
}

// Pixels per second. Phones show one card at a time, so they move faster.
const SPEED_DESKTOP = 35;
const SPEED_MOBILE = 70;
// How long auto-scroll waits after a swipe, wheel or keyboard focus ends.
const RESUME_AFTER_MS = 1500;

// Endless sideways carousel built on a real scroll container, so people can
// swipe or trackpad-scroll it at their own speed. Script nudges scrollLeft
// every frame; the cards are rendered twice and the position wraps by one
// set, so the loop has no seam in either direction. Auto-scroll pauses while
// a mouse hovers, while a finger is down (plus a moment for momentum), and
// while a card has keyboard focus. Tapping a card cannot leave it paused.
// With reduced motion it is a plain swipeable row.
export function DealMarquee({ children, label }: DealMarqueeProps) {
  const ref = useRef<HTMLElement>(null);
  const items = Children.toArray(children);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // The second set is for the loop only: keep it out of the tab order
    el.querySelectorAll<HTMLElement>('[data-copy] a, [data-copy] button').forEach((n) => (n.tabIndex = -1));
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let pos = el.scrollLeft;
    let last = performance.now();
    let hovering = false;
    let touching = false;
    let keyboardFocus = false;
    let resumeAt = 0;
    let frame = 0;

    const tick = (now: number) => {
      const dt = Math.min(now - last, 50) / 1000;
      last = now;
      const half = el.scrollWidth / 2;
      // Follow the user if they moved it (swipe, momentum, trackpad)
      if (Math.abs(el.scrollLeft - pos) > 2) pos = el.scrollLeft;
      const paused = hovering || touching || keyboardFocus || now < resumeAt;
      if (!paused) pos += (window.innerWidth < 768 ? SPEED_MOBILE : SPEED_DESKTOP) * dt;
      if (half > 0) {
        if (pos >= half) pos -= half;
        else if (pos < 0) pos += half;
      }
      if (Math.abs(el.scrollLeft - pos) > 0.5) el.scrollLeft = pos;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    const holdFor = () => (resumeAt = performance.now() + RESUME_AFTER_MS);
    const onPointerEnter = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') hovering = true;
    };
    const onPointerLeave = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') hovering = false;
    };
    const onTouchStart = () => (touching = true);
    const onTouchEnd = () => {
      touching = false;
      holdFor();
    };
    const onWheel = () => holdFor();
    const onFocusIn = (e: FocusEvent) => {
      keyboardFocus = e.target instanceof HTMLElement && e.target.matches(':focus-visible');
    };
    const onFocusOut = () => {
      keyboardFocus = false;
    };
    // Coming back from a deal opened in another tab: start moving again
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        hovering = false;
        touching = false;
        keyboardFocus = false;
        last = performance.now();
      }
    };

    el.addEventListener('pointerenter', onPointerEnter);
    el.addEventListener('pointerleave', onPointerLeave);
    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchend', onTouchEnd, { passive: true });
    el.addEventListener('touchcancel', onTouchEnd, { passive: true });
    el.addEventListener('wheel', onWheel, { passive: true });
    el.addEventListener('focusin', onFocusIn);
    el.addEventListener('focusout', onFocusOut);
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('pageshow', onVisible);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener('pointerenter', onPointerEnter);
      el.removeEventListener('pointerleave', onPointerLeave);
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchend', onTouchEnd);
      el.removeEventListener('touchcancel', onTouchEnd);
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('focusin', onFocusIn);
      el.removeEventListener('focusout', onFocusOut);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('pageshow', onVisible);
    };
  }, []);

  const set = (copy: boolean) =>
    items.map((child, i) => (
      <li
        key={`${copy ? 'b' : 'a'}${i}`}
        className="w-[300px] shrink-0 pr-4"
        {...(copy ? { 'aria-hidden': true, 'data-copy': '' } : {})}
      >
        {child}
      </li>
    ));

  return (
    <section ref={ref} aria-label={label} className="deal-marquee mt-12 mx-[calc(50%-50vw)]">
      <ul className="deal-marquee-track flex w-max py-1">
        {set(false)}
        {set(true)}
      </ul>
    </section>
  );
}
