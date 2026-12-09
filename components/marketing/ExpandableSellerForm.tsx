'use client';

import { useState } from 'react';
import { SellerSearchFormEmbed } from '@/components/seller/SellerSearchFormEmbed';

interface ExpandableSellerFormProps {
  ctaLabel: string;
  note?: string;
  // 'link' shows the opener as a quiet text link, for when a primary button sits above it.
  variant?: 'button' | 'link';
  // Short form: contact details first, then optional questions (campaign pages).
  shortForm?: { vertical: string; source?: string };
}

export function ExpandableSellerForm({ ctaLabel, note, variant = 'button', shortForm }: ExpandableSellerFormProps) {
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <div className="flex flex-col items-center">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={
            variant === 'link'
              ? 'text-[15px] font-semibold text-[var(--color-text)] underline underline-offset-4 decoration-[var(--color-border)] hover:decoration-[var(--color-text)] transition-colors'
              : 'inline-flex items-center px-9 py-4.5 bg-[var(--color-text)] text-white text-[17px] font-bold rounded-full hover:opacity-90 transition-opacity'
          }
        >
          {ctaLabel}
        </button>
        {note && <p className="mt-4 text-[13px] text-[var(--color-muted)]">{note}</p>}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg)] px-6 py-8 text-left md:px-10 md:py-10">
      <SellerSearchFormEmbed shortForm={shortForm} />
    </div>
  );
}
