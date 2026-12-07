#!/usr/bin/env python3
"""Which firm clicked which outreach link.

Reads the outreach_click_summary view through the Supabase REST API and joins it
with a CSV export of the Contacts sheet. Standard library only.

    SUPABASE_URL=https://xxx.supabase.co SUPABASE_SERVICE_ROLE_KEY=... \\
      python3 tools/click_report.py contacts.csv [--campaign acc-lt500k-first]

firm_id = first 10 hex characters of sha256(lowercased, trimmed email), the
same as the send script.
"""

import argparse
import csv
import hashlib
import json
import os
import sys
import urllib.parse
import urllib.request

EMAIL_COLUMN = "Published email"
COMPANY_COLUMN = "Company"
PAGE_SIZE = 1000


def firm_id(email: str) -> str:
    return hashlib.sha256(email.strip().lower().encode("utf-8")).hexdigest()[:10]


def load_contacts(path: str) -> dict:
    with open(path, newline="", encoding="utf-8-sig") as f:
        reader = csv.DictReader(f)
        missing = {EMAIL_COLUMN, COMPANY_COLUMN} - set(reader.fieldnames or [])
        if missing:
            sys.exit(f"CSV is missing column(s): {', '.join(sorted(missing))}")
        firms = {}
        for row in reader:
            email = (row.get(EMAIL_COLUMN) or "").strip()
            if email:
                firms[firm_id(email)] = (row.get(COMPANY_COLUMN) or "").strip() or email
        return firms


def fetch_summary(base_url: str, key: str, campaign) -> list:
    rows, offset = [], 0
    while True:
        params = {"select": "*", "order": "campaign,firm_id", "limit": PAGE_SIZE, "offset": offset}
        if campaign:
            params["campaign"] = f"eq.{campaign}"
        url = f"{base_url.rstrip('/')}/rest/v1/outreach_click_summary?{urllib.parse.urlencode(params)}"
        req = urllib.request.Request(url, headers={"apikey": key, "Authorization": f"Bearer {key}"})
        with urllib.request.urlopen(req, timeout=30) as resp:
            page = json.load(resp)
        rows.extend(page)
        if len(page) < PAGE_SIZE:
            return rows
        offset += PAGE_SIZE


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("contacts_csv", help="CSV export of the Contacts sheet")
    parser.add_argument("--campaign", help="only this campaign, e.g. acc-lt500k-first")
    args = parser.parse_args()

    base_url = os.environ.get("SUPABASE_URL") or os.environ.get("NEXT_PUBLIC_SUPABASE_URL")
    key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
    if not base_url or not key:
        sys.exit("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY")

    firms = load_contacts(args.contacts_csv)
    rows = fetch_summary(base_url, key, args.campaign)

    report = []
    for r in rows:
        company = firms.get(r["firm_id"]) or (
            "(website)" if r["firm_id"] == "anon" else f"(unknown {r['firm_id']})"
        )
        report.append((
            company,
            r["campaign"],
            r["human_clicks"],
            r["bot_clicks"] + r["burst_clicks"],
            (r["last_human_click_at"] or "")[:16].replace("T", " "),
            "yes" if r["human_clicked_book"] else "",
        ))
    # Most recent human click first; firms with only filtered clicks at the end.
    report.sort(key=lambda x: x[4], reverse=True)

    header = ("Company", "Campaign", "Human", "Filtered", "Last human click (UTC)", "Booked")
    widths = [max(len(str(v)) for v in col) for col in zip(header, *report)]
    for line in (header, *report):
        print("  ".join(str(v).ljust(w) for v, w in zip(line, widths)).rstrip())
    print(f"\n{len(report)} firm(s) with clicks, {sum(1 for r in report if r[2])} with human clicks.")


if __name__ == "__main__":
    main()
