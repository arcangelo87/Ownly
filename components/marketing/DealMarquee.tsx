import { Children } from 'react';

interface DealMarqueeProps {
  children: React.ReactNode;
  label: string;
}

// Endless, slow sideways carousel. The set of cards is rendered twice and the
// track slides by exactly one set, so the loop has no seam. Pauses on hover
// and keyboard focus; with reduced motion it becomes a plain scrollable row.
// The second set is hidden from screen readers and the tab order.
export function DealMarquee({ children, label }: DealMarqueeProps) {
  const items = Children.toArray(children);
  const set = (copy: boolean) =>
    items.map((child, i) => (
      <li
        key={`${copy ? 'b' : 'a'}${i}`}
        className="w-[300px] shrink-0 pr-4"
        {...(copy ? { 'aria-hidden': true, inert: true } : {})}
      >
        {child}
      </li>
    ));

  return (
    <section aria-label={label} className="deal-marquee mt-12 mx-[calc(50%-50vw)] overflow-hidden">
      <ul className="deal-marquee-track flex w-max py-1" style={{ '--marquee-items': items.length } as React.CSSProperties}>
        {set(false)}
        {set(true)}
      </ul>
    </section>
  );
}
