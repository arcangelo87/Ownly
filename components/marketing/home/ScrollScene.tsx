'use client';

import { useEffect, useRef, type ComponentPropsWithoutRef } from 'react';

type Tag = 'section' | 'ol';

interface ScrollSceneProps extends ComponentPropsWithoutRef<'section'> {
  as?: Tag;
  // pin: progress through a tall section with a sticky child.
  // enter: from the top edge entering the window until it reaches `end`
  // (a fraction of the window height from the top).
  mode: 'pin' | 'enter';
  end?: number;
}

// Writes scroll progress (0 to 1) to --p and marks the element data-live
// while on screen. home.css scrubs paused animations with it, which works in
// every browser. Without script --p is unset and everything shows finished.
export function ScrollScene({ as = 'section', mode, end = 0, ...props }: ScrollSceneProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    let shown = '';
    const update = () => {
      frame = 0;
      const box = el.getBoundingClientRect();
      const view = window.innerHeight;
      const raw = mode === 'pin' ? -box.top / Math.max(1, box.height - view) : (view - box.top) / (view * (1 - end));
      const p = Math.max(0, Math.min(1, raw)).toFixed(4);
      if (p !== shown) el.style.setProperty('--p', (shown = p));
      el.toggleAttribute('data-live', box.top < view && box.bottom > 0);
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
    };
  }, [mode, end]);

  const Element = as as 'section';
  return <Element ref={ref} {...props} />;
}
