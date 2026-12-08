'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export interface ContactData {
  name: string;
  email: string;
  phone: string;
}

// First step of the short seller form: name, email and phone only.
export function SellerContactStep({ onSubmit }: { onSubmit: (data: ContactData) => Promise<void> }) {
  const t = useTranslations('sellerSearch.step3');
  const tShort = useTranslations('sellerSearch.short');
  const [data, setData] = useState<ContactData>({ name: '', email: '', phone: '' });
  const [errors, setErrors] = useState<Partial<Record<keyof ContactData, string>>>({});
  const [saving, setSaving] = useState(false);

  function set(key: keyof ContactData, value: string) {
    setData((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const next: Partial<Record<keyof ContactData, string>> = {};
    if (!data.name.trim()) next.name = tShort('nameRequired');
    if (!data.email.trim()) next.email = t('errors.emailRequired');
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) next.email = t('errors.emailInvalid');
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setSaving(true);
    try {
      await onSubmit(data);
    } catch {
      setErrors({ email: t('errors.saveFailed') });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      <ContactField id="contact-name" label={t('name.label')} error={errors.name}>
        <Input id="contact-name" type="text" autoComplete="name" value={data.name}
          onChange={(e) => set('name', e.target.value)} placeholder={t('name.placeholder')} />
      </ContactField>
      <ContactField id="contact-email" label={t('email.label')} error={errors.email}>
        <Input id="contact-email" type="email" autoComplete="email" value={data.email}
          onChange={(e) => set('email', e.target.value)} placeholder={t('email.placeholder')} />
      </ContactField>
      <ContactField id="contact-phone" label={`${t('phone.label')} ${tShort('optionalTag')}`}>
        <Input id="contact-phone" type="tel" autoComplete="tel" value={data.phone}
          onChange={(e) => set('phone', e.target.value)} placeholder={t('phone.placeholder')} />
      </ContactField>
      <div className="mt-4 flex justify-end border-t border-[var(--color-border)] pt-8">
        <Button type="submit" disabled={saving}>{saving ? tShort('saving') : tShort('continue')}</Button>
      </div>
    </form>
  );
}

function ContactField({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
