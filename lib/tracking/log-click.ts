import { createHash } from 'node:crypto';
import { createAdminClient } from '@/lib/supabase/admin';
import { detectBot } from './bot-detect';
import type { ClickTarget } from './destinations';

// Server-only. Writes one row to outreach_clicks with the service role key.

const MAX_LEN = 512;

function clip(value: string | null, max = MAX_LEN): string | null {
  return value === null ? null : value.slice(0, max);
}

function clientIp(headers: Headers): string | null {
  const forwarded = headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim() || null;
  return headers.get('x-real-ip');
}

// sha256(ip + salt + UTC date): the salt is a fixed secret, the date makes the
// hash change every day, so the same visitor cannot be followed across days.
// Without a salt we store nothing: an unsalted IP hash can be reversed.
export function hashIp(ip: string | null, salt: string | undefined, now = new Date()): string | null {
  if (!ip || !salt) return null;
  const day = now.toISOString().slice(0, 10);
  return createHash('sha256').update(`${ip}|${salt}|${day}`).digest('hex');
}

export async function logClick(
  request: Request,
  campaign: string,
  firmId: string,
  target: ClickTarget,
): Promise<void> {
  const userAgent = request.headers.get('user-agent');
  const bot = detectBot(userAgent);
  const salt = process.env.CLICK_IP_SALT;
  if (!salt) console.warn('[outreach-click] CLICK_IP_SALT is not set, ip_hash left empty');

  const { error } = await createAdminClient().from('outreach_clicks').insert({
    campaign: campaign.slice(0, 64),
    firm_id: firmId.slice(0, 64),
    target,
    user_agent: clip(userAgent),
    referrer: clip(request.headers.get('referer')),
    ip_hash: hashIp(clientIp(request.headers), salt),
    is_probable_bot: bot.isBot,
    bot_reason: bot.reason,
  });
  if (error) throw new Error(`insert failed: ${error.message}`);
}
