# apps/ingestion — Scrapers + AI extraction (Python)

**What is this?** The robot that collects government notifications. It visits official websites
(SSC, UPSC, APPSC…), finds new notices, reads the PDFs, extracts the details into the
[job format](../../docs/job-format.md), and saves them to the database as **drafts**.
A human then reviews and publishes them in the Internal Portal.

**Owner:** Harsha · **Tech:** Python 3.11+ · FastAPI · uv · **Port:** 8000 · **Internal only**

## Run it
```bash
cd apps/ingestion
cp .env.example .env            # first time only
uv sync                         # install dependencies
uv run uvicorn app.main:app --reload --port 8000
uv run pytest                   # tests
uv run ruff check . && uv run ruff format .   # lint + format
```

## Folder guide
```
app/
├── main.py         # FastAPI app — internal endpoints (protected by INTERNAL_SERVICE_TOKEN)
├── config.py       # settings from .env
├── schemas/        # the job format as Pydantic models (mirror of packages/types)
├── scrapers/       # ONE file per website: ssc.py, upsc.py, appsc.py… (extend base.py)
├── extract/        # PDF text, OCR, AI extraction → Opportunity object
└── db/             # saving drafts to Supabase
tests/              # pytest tests
```

## How one notification flows
```
scrapers/ssc.py  → finds "CGL 2026 notice.pdf" on ssc.gov.in
extract/         → downloads PDF, reads text (OCR if scanned), fills the job format
schemas/         → validates it (wrong shape = rejected, never saved)
db/              → saves as status='draft' with field_status for missing info
Internal Portal  → reviewer checks + publishes  (not this app)
```

## Rules
- **Never invent data** — missing = `null` + `field_status` (`not_in_source` / `pending`).
- **Only drafts.** This app never publishes anything.
- **Structure changes are never made by the scraper code.** Need a new column? Add it on dev with your `harsha_dev` login and save the SQL in `database/changes/`. New tables: ask Likhith.
- The scraper runs with the `ingestion_writer` login, which can only write **drafts**.
- **Be polite to government sites:** respect robots.txt, wait `CRAWL_DELAY_SECONDS` between requests, identify with `USER_AGENT`.
- Never bypass CAPTCHAs or logins — add those notices manually instead.
- Only government / official sources. Don't scrape private job portals' content.
  One exception, `scrapers/sarkariresult.py`, is a **radar**: it reads Sarkari Result's RSS feed only
  to learn that a new opening exists, then drafts the **official** PDF linked from the post. None of
  their text is stored, links still on an aggregator host are dropped, and drafts get the placeholder
  organisation "Organisation not set (fix in review)": set the real one before publishing.

## Hosting
Runs on a server in India: government sites block Render's foreign IPs. Install or update with
[`deploy/setup.sh`](deploy/setup.sh) (Ubuntu 24.04, steps at the top of the file): systemd service
behind Caddy (HTTPS), secrets in `/etc/applyfields-ingestion.env`.

## Schedule
`.github/workflows/scrape.yml` runs every 3 hours: wakes this service, asks `GET /sources/due`
(active sources whose `interval_hours` passed) and calls `POST /scrape/<key>` for each.
Repo secrets: `INGESTION_URL`, `INTERNAL_SERVICE_TOKEN`. Run one source by hand: Actions →
"Scrape notifications" → Run workflow → source key.
