# Job openings dashboard

Interactive dashboard for **SWE intern** postings in **India**, backed by `jobs.json` and refreshed from public career boards by the **Update jobs** cron (every 6 hours). The React UI does not run the scraper itself.

## Data pipeline (unchanged)

- `companies.json` — companies to scrape (`greenhouse` | `lever` | `ashby` | `html`).
- `titles.json` — intern title keywords.
- `update_jobs.py` + `.github/workflows/update.yml` — fetches openings and commits `jobs.json`.

Root `jobs.json` is the source of truth. `npm run build` copies it into `public/jobs.json` for the Vite app.

## Dashboard (local)

```bash
npm ci
npm run dev
```

## GitHub Pages

After merge to `main`:

1. Settings → **Pages** → Build and deployment → Source: **GitHub Actions** (not “deploy from branch”).
2. Settings → Actions → General → Workflow permissions → **Read and write** (for the jobs cron).
3. Run **Update jobs** once if `jobs.json` is empty, then **Deploy dashboard to Pages** runs on push to `main`.

Site URL: `https://yashchat007.github.io/jobboard/`

## Vercel

Preview deployments only (`vercel.json` disables production deploys from `main`). Connect the repo in Vercel for PR preview URLs.

## Data fields used by the UI

| Field | Use |
|-------|-----|
| `last_updated` | Header metadata |
| `first_seen` | Sort default, date range, KPI “new this week”, trend chart |
| `company`, `title`, `location`, `link` | Table and filters |
| `location_listed` | “location not listed” tag |

There is no separate employer **posted date** in `jobs.json`; trends use `first_seen` (when the cron first saw the role).