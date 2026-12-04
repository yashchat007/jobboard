# Job openings dashboard

Interactive dashboard for **SWE intern** postings in **India**, backed by `jobs.json` and refreshed from public career boards by the **Update jobs** workflow. The React UI does not run the scraper itself.

## Data pipeline

- `companies.json` — companies to scrape. Each entry needs `name` and `type` (`greenhouse` | `lever` | `ashby` | `workday` | `html`). ATS boards use a `slug`. Workday boards use `tenant` and `site` (optional `host`, default `{tenant}.wd1.myworkdayjobs.com`). HTML/JSON sources use a public `url` plus a `parser` (`google_af`, `amazon_json`, `oracle_hcm`, `atom`, `atlassian_table`, `phenom`).
- `titles.json` — case-insensitive **substring** keywords. A posting is kept only if the title looks like an intern role **and** matches one of these strings.
- `update_jobs.py` + `.github/workflows/update.yml` — fetches openings and commits `jobs.json` to `main`.

Root `jobs.json` is the source of truth on `main`. Local dev copies it into `public/jobs.json` via `npm run dev` / `npm run build`.

## Reliable trigger

The primary schedule is an external **[cron-job.org](https://cron-job.org)** job that POSTs to `https://api.github.com/repos/yashchat007/jobboard/actions/workflows/update.yml/dispatches` with body `{"ref":"main"}` and headers `Authorization: Bearer <fine-grained PAT>`, `Accept: application/vnd.github+json`, `X-GitHub-Api-Version: 2022-11-28`, `Content-Type: application/json`. Use a fine-grained PAT scoped only to the `yashchat007/jobboard` repository with **Actions: Read and write** (metadata read-only is added automatically). Store the token only in cron-job.org—never commit it.

The GitHub Actions schedule in `update.yml` (`55 17 * * *` / `55 23 * * *`, 11:25 PM and 5:25 AM IST) is a **fallback** if the external job fails. `concurrency` queues overlapping runs (`cancel-in-progress: false`) so a fallback cron does not abort an in-flight external trigger mid-commit.

## Dashboard (local)

```bash
npm ci
npm run dev
```

## GitHub Pages (approach A — GitHub Actions + live `jobs.json`)

The built SPA is deployed with **`.github/workflows/deploy-pages.yml`**. The site does **not** bundle a frozen snapshot of currently open roles: in production it fetches  
`https://raw.githubusercontent.com/yashchat007/jobboard/main/jobs.json`  
on each visit, so new cron commits show up without redeploying the UI. (`update.yml` is unchanged; `GITHUB_TOKEN` pushes do not need to trigger a Pages build for data freshness.)

**One-time setup after merge:**

1. Settings → **Pages** → Build and deployment → Source: **GitHub Actions** (replace “Deploy from branch / root”).
2. Settings → Actions → General → Workflow permissions → **Read and write** (for the jobs cron).
3. Merge this PR (or push to `main`) so **Deploy dashboard to Pages** runs once.

Site URL: `https://yashchat007.github.io/jobboard/`

## Vercel

Preview deployments only (`vercel.json` disables production deploys from `main`). Previews also load live `jobs.json` from `main`.

## Data fields used by the UI

| Field | Use |
|-------|-----|
| `last_updated` | Header metadata |
| `first_seen` | Sort default, date range, KPI “new this week” |
| `company`, `title`, `location`, `link` | Table and filters |
| `location_listed` | “location not listed” tag |

There is no separate employer **posted date** in `jobs.json`; trends use `first_seen` (when the cron first saw the role).