'use client';

import { useEffect, useRef, type RefObject } from 'react';
import { seeded } from './random';

interface MantleCanvasProps {
  ariaLabel: string;
  sectors: string[];
  // Regions of the country currently in the headline, for the hover label.
  regionsRef: RefObject<string[]>;
}

// The threads are laid out on a W x H board and stretched to the canvas.
const W = 1440;
const H = 860;
// Below this width the canvas sits under the text and shows only the part of
// the board from CROP_X to the right.
const DESKTOP = '(min-width: 1024px)';
const CROP_X = 440;
// Seconds after which the light version (phones, tablets) stops, and the
// moment the reduced-motion version shows.
const LIGHT_END = 5.2;
const STILL_AT = 5.2;

function ease(v: number): number {
  const x = Math.max(0, Math.min(1, v));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function bezier(a: number, b: number, c: number, d: number, t: number): number {
  const m = 1 - t;
  return m * m * m * a + 3 * m * m * t * b + 3 * m * t * t * c + t * t * t * d;
}

// Hero illustration: loose threads weave into a mantle. With a mouse on
// desktop they part around the cursor, the nearest one names a sector and
// region, and a double click weaves again. Scrolling unravels them. The loop
// only runs while the canvas is on screen and the tab is visible.
export function MantleCanvas({ ariaLabel, sectors, regionsRef }: MantleCanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = ref.current;
    const g = el?.getContext('2d');
    if (!el || !g) return;

    const css = getComputedStyle(document.documentElement);
    const color = (name: string) => css.getPropertyValue(name).trim();
    const green = color('--color-accent');
    const terracotta = color('--color-terracotta');
    const ink = color('--color-text');
    const paper = color('--color-bg');
    const font = `500 16px ${getComputedStyle(el).fontFamily}`;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const desktop = window.matchMedia(DESKTOP);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let threads = 0;
    let points = 0;
    let frame = 0;
    let last = 0;
    let time = 0;
    let onScreen = false;
    let inside = false;
    let force = 0;
    // Cursor in CSS pixels, and the eased position the threads react to
    let mx = 0;
    let my = 0;
    let sx: number | null = null;
    let sy = 0;

    const draw = (T: number, unravel: number) => {
      const crop = desktop.matches ? 0 : CROP_X;
      const kx = width / (W - crop);
      const ky = height / H;
      const all: Float32Array[] = [];
      let best = -1;
      let bestDist = 26;

      for (let i = 0; i < threads; i++) {
        const u = i / (threads - 1);
        const woven = ease((T - 0.2 - seeded(i, 1) * 1.1) / 1.9);
        const pts = new Float32Array(points * 3);
        for (let k = 0; k < points; k++) {
          const t = k / (points - 1);
          const twist = Math.sin(t * 4.4 - T * 0.55) * 1.15 + 0.35;
          const spread = (u - 0.5) * (230 + 150 * Math.sin(t * 3.1 + 0.4));
          const fold = Math.sin(t * 7 + u * 5.5 - T * 1.3) * 16 * (0.3 + t);
          let x = bezier(560, 1010, 880, 1520, t) + spread * Math.cos(twist) * 0.95 + fold * 0.6;
          let y = bezier(940, 620, 190, 110, t) + spread * Math.sin(twist) * 0.55 + spread * 0.25 + fold;
          if (woven < 1) {
            const lx = 640 + seeded(i, 2) * 780 + Math.sin(t * 5 + i + T * 0.7) * 46 + (t - 0.5) * (seeded(i, 3) - 0.5) * 420;
            const ly = 40 + seeded(i, 4) * 780 + (t - 0.5) * (seeded(i, 5) - 0.5) * 420 + Math.cos(t * 4 + i * 2 + T * 0.6) * 40;
            x = lx + (x - lx) * woven;
            y = ly + (y - ly) * woven;
          }
          if (unravel > 0) {
            const hx = 780 + (i % 5) * 140 + (seeded(i, 6) - 0.5) * 100 + Math.sin(t * 6 + i + T) * 16;
            x += (hx - x) * unravel;
            y += (900 - t * 720 - y) * unravel;
          }
          x = (x - crop) * kx;
          y *= ky;
          if (force > 0.01 && sx !== null) {
            const dx = x - sx;
            const dy = y - sy;
            const q = Math.hypot(dx, dy);
            if (q < 150 && q > 0.1) {
              const push = (q / 150) * Math.pow(1 - q / 150, 2) * 260 * force;
              x += (dx / q) * push;
              y += (dy / q) * push;
            }
          }
          pts[k * 3] = x;
          pts[k * 3 + 1] = y;
          pts[k * 3 + 2] = (Math.sin(twist + u * 3.2 + t * 2) + 1) / 2;
          if (inside && woven > 0.9) {
            const d = Math.hypot(x - mx, y - my);
            if (d < bestDist) {
              bestDist = d;
              best = i;
            }
          }
        }
        all.push(pts);
      }

      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, width, height);
      g.lineCap = 'round';
      const trace = (p: Float32Array, from: number, to: number) => {
        g.beginPath();
        g.moveTo(p[from * 3], p[from * 3 + 1]);
        for (let k = from + 1; k <= to; k++) g.lineTo(p[k * 3], p[k * 3 + 1]);
        g.stroke();
      };

      const end = points - 1;
      all.forEach((p, i) => {
        const u = i / (threads - 1);
        g.strokeStyle = green;
        for (let a = 0; a < end; a += 9) {
          const z = p[a * 3 + 2];
          g.globalAlpha = 0.12 + 0.5 * z;
          g.lineWidth = 0.6 + 1.1 * z;
          trace(p, a, Math.min(end, a + 9));
        }
        // The terracotta pass travelling from one owner to the next
        const head = ((T - 2.2) * 0.22 - u * 0.22) % 1.5;
        if (T > 2.2 && head > 0) {
          const from = Math.max(0, Math.floor((head - 0.34) * end));
          const to = Math.min(end, Math.floor(head * end));
          if (to > from) {
            g.strokeStyle = terracotta;
            g.globalAlpha = 0.45 + 0.5 * p[to * 3 + 2];
            g.lineWidth = 1.9;
            trace(p, from, to);
          }
        }
      });
      g.globalAlpha = 1;

      if (best >= 0) {
        g.strokeStyle = terracotta;
        g.lineWidth = 3.4;
        trace(all[best], 0, end);
        const regions = regionsRef.current;
        const label = [sectors[best % sectors.length], regions[(best * 5 + 3) % regions.length]].filter(Boolean).join(' · ');
        g.font = font;
        const boxWidth = g.measureText(label).width + 32;
        const bx = Math.min(width - boxWidth - 12, mx + 18);
        const by = Math.max(12, my - 46);
        g.fillStyle = ink;
        g.fillRect(bx, by, boxWidth, 34);
        g.fillStyle = paper;
        g.textBaseline = 'middle';
        g.fillText(label, bx + 16, by + 18);
      }
      el.style.cursor = best >= 0 ? 'pointer' : '';
    };

    const tick = (now: number) => {
      frame = 0;
      time += Math.min(now - last, 50) / 1000;
      last = now;
      if (inside) {
        if (sx === null) {
          sx = mx;
          sy = my;
        }
        sx += (mx - sx) * 0.18;
        sy += (my - sy) * 0.18;
      }
      force += ((inside ? 1 : 0) - force) * 0.08;
      if (!desktop.matches) {
        draw(Math.min(time, LIGHT_END), 0);
        if (time < LIGHT_END) play();
        return;
      }
      draw(time, ease(Math.max(0, -el.getBoundingClientRect().top) / 700));
      play();
    };

    const play = () => {
      if (frame || !onScreen || document.hidden || reduced.matches) return;
      frame = requestAnimationFrame(tick);
    };
    const pause = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const resume = () => {
      if (frame) return;
      last = performance.now();
      play();
    };

    const resize = () => {
      const box = el.getBoundingClientRect();
      width = box.width;
      height = box.height;
      const light = !desktop.matches;
      dpr = Math.min(light ? 1.5 : 2, window.devicePixelRatio || 1);
      threads = light ? 36 : 96;
      points = light ? 55 : 90;
      el.width = Math.round(width * dpr);
      el.height = Math.round(height * dpr);
      if (reduced.matches) {
        pause();
        inside = false;
        force = 0;
        draw(STILL_AT, 0);
      } else {
        draw(light ? Math.min(time, LIGHT_END) : time, 0);
        resume();
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !desktop.matches || reduced.matches) return;
      const box = el.getBoundingClientRect();
      mx = e.clientX - box.left;
      my = e.clientY - box.top;
      inside = true;
    };
    const onLeave = () => {
      inside = false;
    };
    const onDoubleClick = () => {
      if (desktop.matches) time = 0;
    };
    const onVisibility = () => (document.hidden ? pause() : resume());

    const resizer = new ResizeObserver(resize);
    resizer.observe(el);
    const viewer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) resume();
      else pause();
    });
    viewer.observe(el);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    el.addEventListener('dblclick', onDoubleClick);
    document.addEventListener('visibilitychange', onVisibility);
    reduced.addEventListener('change', resize);
    return () => {
      pause();
      resizer.disconnect();
      viewer.disconnect();
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      el.removeEventListener('dblclick', onDoubleClick);
      document.removeEventListener('visibilitychange', onVisibility);
      reduced.removeEventListener('change', resize);
    };
  }, [sectors, regionsRef]);

  return <canvas ref={ref} role="img" aria-label={ariaLabel} className="absolute inset-0 size-full select-none" />;
}
