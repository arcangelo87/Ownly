import type { CSSProperties } from 'react';

// Stagger index for reveal animations (see globals.css). Kept out of
// Reveal.tsx so server components can call it.
export function revealDelay(i: number): CSSProperties {
  return { '--reveal-i': i } as CSSProperties;
}
