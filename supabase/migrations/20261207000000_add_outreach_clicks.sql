-- First-party click tracking for outreach emails (/r/<campaign>/<firm_id>?to=page|book).
-- One row per GET. Written only by the server with the service role key.
CREATE TABLE IF NOT EXISTS outreach_clicks (
  id               uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  clicked_at       timestamptz NOT NULL DEFAULT now(),
  campaign         text        NOT NULL,
  firm_id          text        NOT NULL,
  target           text        NOT NULL CHECK (target IN ('page', 'book')),
  user_agent       text,
  referrer         text,
  ip_hash          text,
  is_probable_bot  boolean     NOT NULL DEFAULT false,
  bot_reason       text,
  deleted_at       timestamptz
);

CREATE INDEX IF NOT EXISTS outreach_clicks_campaign_firm_idx
  ON outreach_clicks (campaign, firm_id, clicked_at);

-- RLS on, no policies: anon and authenticated can neither read nor write.
ALTER TABLE outreach_clicks ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON outreach_clicks FROM anon, authenticated;

-- Per campaign and firm. A click counts as human when:
--   1. its user agent is not flagged (is_probable_bot), and
--   2. it is not part of a burst: another unflagged click for the same campaign
--      and firm within 10 seconds. Mail scanners that use a normal browser user
--      agent open every link in an email at once; people do not.
-- The web campaign shares one firm_id ('anon') across visitors, so no burst rule there.
-- security_invoker: the view obeys the table's RLS instead of bypassing it.
CREATE OR REPLACE VIEW outreach_click_summary WITH (security_invoker = true) AS
WITH live AS (
  SELECT * FROM outreach_clicks WHERE deleted_at IS NULL
),
classified AS (
  SELECT
    c.*,
    (
      NOT c.is_probable_bot
      AND c.firm_id <> 'anon'
      AND EXISTS (
        SELECT 1 FROM live o
        WHERE o.campaign = c.campaign
          AND o.firm_id = c.firm_id
          AND o.id <> c.id
          AND NOT o.is_probable_bot
          AND o.clicked_at BETWEEN c.clicked_at - interval '10 seconds'
                               AND c.clicked_at + interval '10 seconds'
      )
    ) AS is_burst
  FROM live c
)
SELECT
  campaign,
  firm_id,
  count(*)::int                                                     AS total_clicks,
  count(*) FILTER (WHERE is_probable_bot)::int                      AS bot_clicks,
  count(*) FILTER (WHERE is_burst)::int                             AS burst_clicks,
  count(*) FILTER (WHERE NOT is_probable_bot AND NOT is_burst)::int AS human_clicks,
  min(clicked_at) FILTER (WHERE NOT is_probable_bot AND NOT is_burst) AS first_human_click_at,
  max(clicked_at) FILTER (WHERE NOT is_probable_bot AND NOT is_burst) AS last_human_click_at,
  coalesce(bool_or(target = 'book') FILTER (WHERE NOT is_probable_bot AND NOT is_burst), false)
                                                                    AS human_clicked_book
FROM classified
GROUP BY campaign, firm_id;

REVOKE ALL ON outreach_click_summary FROM anon, authenticated;
GRANT SELECT ON outreach_click_summary TO service_role;
