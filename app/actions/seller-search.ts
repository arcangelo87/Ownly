'use server';

import { createAdminClient } from '@/lib/supabase/admin';
import type { SellerSearchInsert } from '@/types';

export async function submitSellerSearch(data: SellerSearchInsert) {
  const supabase = createAdminClient();
  const { error } = await supabase.from('seller_searches').insert({
    vertical: data.vertical || null,
    vertical_other: data.vertical_other || null,
    revenue_range: data.revenue_range || null,
    had_valuation: data.had_valuation || null,
    priorities: data.priorities?.length ? data.priorities : null,
    timeline: data.timeline || null,
    had_advisor_before: data.had_advisor_before,
    role: data.role || null,
    name: data.name?.trim() || null,
    email: data.email.trim().toLowerCase(),
    phone: data.phone?.trim() || null,
    message: data.message?.trim() || null,
  });
  if (error) throw error;
}

// Short form (campaign pages): save contact details first, then fill in the
// optional answers on the same seller_searches row, step by step.

// Which landing page a short-form lead came from (seller_searches.source).
const LEAD_SOURCES = new Set(['contabilidade', 'contabilidade-carta']);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// Answers can only be added to a row shortly after it was created.
const UPDATE_WINDOW_MS = 6 * 60 * 60 * 1000;

export async function startSellerSearch(data: {
  name: string;
  email: string;
  phone: string;
  vertical: string;
  source?: string;
}): Promise<string> {
  const name = data.name.trim();
  const email = data.email.trim().toLowerCase();
  if (!name || !EMAIL_RE.test(email)) throw new Error('invalid contact details');
  const supabase = createAdminClient();
  const contact = {
    name: name.slice(0, 200),
    email: email.slice(0, 320),
    phone: data.phone.trim().slice(0, 50) || null,
    vertical: data.vertical.slice(0, 50) || null,
  };
  const source = data.source && LEAD_SOURCES.has(data.source) ? data.source : null;
  const insert = (values: Record<string, unknown>) =>
    supabase.from('seller_searches').insert(values).select('id').single();
  let { data: row, error } = await insert({ ...contact, source });
  // PGRST204: the source column is not there yet (migration not run). Never lose the lead.
  if (error?.code === 'PGRST204') {
    console.error('[seller-search] source column missing, saving without it');
    ({ data: row, error } = await insert(contact));
  }
  if (error || !row) throw error ?? new Error('no row returned');
  return row.id as string;
}

export type SellerSearchAnswers = Partial<
  Pick<
    SellerSearchInsert,
    'revenue_range' | 'had_valuation' | 'priorities' | 'timeline' | 'had_advisor_before' | 'role' | 'message'
  >
>;

export async function updateSellerSearch(id: string, answers: SellerSearchAnswers): Promise<void> {
  if (!UUID_RE.test(id)) throw new Error('invalid id');
  // Only answers actually given: a skipped question never blanks a saved one.
  const patch: Record<string, unknown> = {};
  const text = (v: string | null | undefined, max: number) => (v ? v.trim().slice(0, max) : '');
  if (text(answers.revenue_range, 50)) patch.revenue_range = text(answers.revenue_range, 50);
  if (text(answers.had_valuation, 50)) patch.had_valuation = text(answers.had_valuation, 50);
  if (answers.priorities?.length) patch.priorities = answers.priorities.slice(0, 10).map((p) => p.slice(0, 50));
  if (text(answers.timeline, 50)) patch.timeline = text(answers.timeline, 50);
  if (typeof answers.had_advisor_before === 'boolean') patch.had_advisor_before = answers.had_advisor_before;
  if (text(answers.role, 200)) patch.role = text(answers.role, 200);
  if (text(answers.message, 5000)) patch.message = text(answers.message, 5000);
  if (Object.keys(patch).length === 0) return;

  const supabase = createAdminClient();
  const { error } = await supabase
    .from('seller_searches')
    .update(patch)
    .eq('id', id)
    .is('deleted_at', null)
    .gte('created_at', new Date(Date.now() - UPDATE_WINDOW_MS).toISOString());
  if (error) throw error;
}
