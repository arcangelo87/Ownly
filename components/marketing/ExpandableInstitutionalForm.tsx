'use client';

import { useEffect, useState } from 'react';
import { InstitutionalSearchFormEmbed } from '@/components/institutional/InstitutionalSearchFormEmbed';

interface ExpandableInstitutionalFormProps {
  ctaLabel: string;
  note?: string;
}

export function ExpandableInstitutionalForm({ ctaLabel, note }: ExpandableInstitutionalFormProps) {
  const [open, setOpen] = useState(false);

  // Arriving from another page via #enquiry opens the form straight away
  useEffect(() => {
    if (window.location.hash === '#enquiry') setOpen(true);
  }, []);

  if (!open) {
    return (
      <div className="flex flex-col items-center">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center px-9 py-4.5 bg-[var(--color-bg)] text-[var(--color-text)] text-[17px] font-bold rounded-full hover:opacity-90 transition-opacity"
        >
          {ctaLabel}
        </button>
        {note && <p className="mt-4 text-[13px] text-[var(--color-bg)]">{note}</p>}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg)] px-6 py-8 text-left text-[var(--color-text)] md:px-10 md:py-10">
      <InstitutionalSearchFormEmbed />
    </div>
  );
}
