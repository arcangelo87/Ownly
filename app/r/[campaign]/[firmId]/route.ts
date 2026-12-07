import { after } from 'next/server';
import { resolveDestination, resolveTarget } from '@/lib/tracking/destinations';
import { logClick } from '@/lib/tracking/log-click';

// Tracked links from outreach emails: /r/<campaign>/<firmId>?to=page|book
// Always redirects, even if logging fails. See CLAUDE.md, "Outreach click tracking".

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Context = { params: Promise<{ campaign: string; firmId: string }> };

function redirect(location: string): Response {
  return new Response(null, {
    status: 302,
    headers: {
      // Relative for our own pages, so the Host header never shapes the target.
      Location: location,
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}

async function destination(request: Request, context: Context) {
  const { campaign, firmId } = await context.params;
  const target = resolveTarget(new URL(request.url).searchParams.get('to'));
  return { campaign, firmId, target, location: resolveDestination(campaign, target) };
}

export async function GET(request: Request, context: Context): Promise<Response> {
  const { campaign, firmId, target, location } = await destination(request, context);

  // Log after the response is sent, so the click never waits on the database.
  try {
    after(async () => {
      try {
        await logClick(request, campaign, firmId, target);
      } catch (error) {
        console.error('[outreach-click] logging failed', error);
      }
    });
  } catch (error) {
    console.error('[outreach-click] could not schedule logging', error);
  }

  return redirect(location);
}

// Link checkers often send HEAD: redirect, but do not log.
export async function HEAD(request: Request, context: Context): Promise<Response> {
  const { location } = await destination(request, context);
  return redirect(location);
}
