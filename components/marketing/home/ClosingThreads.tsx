const LINES = Array.from({ length: 44 }, (_, i) => {
  const n = i * 7.5;
  return `M${720 + n} 800C${1150 + i * 1.4} ${640 - i * 10.2} ${880 + i * 7} ${90 + i * 11} 1500 ${10 + i * 10}`;
});

// The finished mantle behind the closing section, with a light running along it
export function ClosingThreads() {
  return (
    <svg aria-hidden="true" viewBox="0 0 1440 760" preserveAspectRatio="xMaxYMid slice" className="pointer-events-none absolute inset-0 size-full" fill="none">
      {LINES.map((d) => (
        <path key={d} d={d} strokeWidth={1.8} style={{ stroke: 'var(--color-bg)', opacity: 0.18 }} />
      ))}
      {LINES.map((d, i) => (
        <path
          key={d}
          d={d}
          pathLength={1}
          className="home-sweep"
          strokeWidth={2.6}
          style={{ stroke: 'var(--color-ember)', opacity: 0.28, animationDelay: `${(-6 + i * 0.04).toFixed(2)}s` }}
        />
      ))}
    </svg>
  );
}
