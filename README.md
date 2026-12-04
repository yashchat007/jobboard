# Job openings dashboard

A static list of **SWE intern** postings in **India**, refreshed from public career boards by a GitHub Actions cron (every 6 hours). No login, no paid APIs, no notifications.

## Edit the watch list

- `companies.json` — companies to scrape. Each entry needs `name` and `type` (`greenhouse` | `lever` | `ashby` | `workday` | `html`). ATS boards use a `slug`. Workday boards use `tenant` and `site` (optional `host`, default `{tenant}.wd1.myworkdayjobs.com`). HTML/JSON sources use a public `url` plus a `parser` (`google_af`, `amazon_json`, `oracle_hcm`, `atom`, `atlassian_table`, `phenom`).
- `titles.json` — case-insensitive **substring** keywords. A posting is kept only if the title looks like an intern role **and** matches one of these strings.

Then run **Update jobs** once (Actions → workflow → Run workflow), or wait for the next cron.

## One-time GitHub setup

1. **Pages:** Settings → Pages → Build and deployment → Source: **Deploy from a branch** → Branch: **main** → folder: **/ (root)** → Save. The site will be at `https://yashchat007.github.io/jobboard/`.
2. **Workflow write access:** Settings → Actions → General → Workflow permissions → **Read and write permissions** → Save.
3. **First fetch:** Actions → **Update jobs** → **Run workflow**.

`jobs.json` is fully replaced each successful run (closed roles disappear). `first_seen` is kept for roles that are still open.
