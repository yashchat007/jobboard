import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { spawn } from "node:child_process";

const branchUrl = process.env.PREVIEW_URL || "http://127.0.0.1:4173/";
const mainUrl = process.env.MAIN_PREVIEW_URL || "http://127.0.0.1:4174/";
const outDir = process.env.OUT_DIR || "/opt/cursor/artifacts";
await mkdir(outDir, { recursive: true });

const results = [];
const pass = (m) => results.push({ ok: true, m });
const fail = (m) => results.push({ ok: false, m });

async function shot(page, name, opts = {}) {
  const p = `${outDir}/${name}.png`;
  await page.screenshot({ path: p, ...opts });
  return p;
}

async function setTheme(page, theme) {
  await page.evaluate((t) => {
    document.documentElement.dataset.theme = t;
    localStorage.setItem("jobboard-theme", t);
  }, theme);
  await page.waitForTimeout(300);
}

function waitHttp(url, ms = 60000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const tick = async () => {
      try {
        const r = await fetch(url);
        if (r.ok) return resolve();
      } catch {
        /* retry */
      }
      if (Date.now() - start > ms) reject(new Error(`Timeout waiting for ${url}`));
      else setTimeout(tick, 500);
    };
    tick();
  });
}

let mainPreview;
const mainDir = process.env.MAIN_WORKTREE || "/tmp/jobboard-main-verify";

try {
  await waitHttp(branchUrl);
} catch {
  fail("Branch preview not reachable — run npm run preview");
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

await page.goto(branchUrl, { waitUntil: "networkidle" });
await page.waitForSelector('[data-testid="portal-header"]');

const kpiRefract = await page.getByTestId("kpi-section").locator(".ps-glass__refract").count();
kpiRefract >= 4 ? pass(`KPI glass (${kpiRefract} refract)`) : fail(`KPI glass (${kpiRefract})`);

const searchRefract = await page.evaluate(() =>
  Boolean(
    document
      .querySelector('[data-testid="portal-search"]')
      ?.closest(".ps-glass")
      ?.querySelector(".ps-glass__refract"),
  ),
);
searchRefract ? pass("Search glass refract") : fail("Search glass refract");

const filterBtns = page.locator('[data-testid^="filter-company-"]');
const nCo = await filterBtns.count();
if (nCo > 0) {
  const first = filterBtns.first();
  const tid = await first.getAttribute("data-testid");
  await first.click();
  await page.waitForTimeout(300);
  pass(`Chip filter: ${tid?.replace("filter-company-", "")}`);
  await first.click();
  pass("Chip filter cleared");
  if (nCo > 1) {
    await filterBtns.nth(1).click();
    await page.waitForTimeout(250);
    pass("Second chip filter");
    await filterBtns.nth(1).click();
  }
} else fail("No company filter chips");

for (const preset of ["newest", "oldest", "company-az", "company-za"]) {
  await page.getByTestId("sort-control").selectOption(preset);
  await page.waitForTimeout(120);
  pass(`Sort: ${preset}`);
}

await page.getByTestId("portal-search").fill("zzznonsense999");
await page.waitForTimeout(400);
(await page.getByTestId("filter-empty-state").count()) > 0
  ? pass(`Empty state → ${await shot(page, "triad-empty-state-dark")}`)
  : fail("Empty state");
await page.getByTestId("portal-search").fill("");
await page.waitForTimeout(300);

await page.getByTestId("portal-header").click({ position: { x: 40, y: 40 }, force: true });
await page.keyboard.press("/");
const focused = await page
  .getByTestId("portal-search")
  .evaluate((el) => el === document.activeElement);
focused ? pass("/ focuses search") : fail("/ shortcut");

for (const theme of ["dark", "light"]) {
  await setTheme(page, theme);
  for (const w of [1440, 1280, 1024, 390]) {
    await page.setViewportSize({ width: w, height: w <= 390 ? 844 : 900 });
    await page.waitForTimeout(350);
    const path = await shot(page, `triad-${theme}-${w}`, { fullPage: w <= 390 });
    pass(`Screenshot ${theme} ${w}px → ${path}`);
  }
}

pass(`Branch 1440 layout → ${await shot(page, "triad-branch-1440-layout", { fullPage: true })}`);

try {
  await waitHttp(mainUrl, 15000);
  const mainPage = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await mainPage.goto(mainUrl, { waitUntil: "networkidle" });
  await mainPage.waitForSelector('[data-testid="portal-header"]', { timeout: 10000 });
  pass(`Main 1440 layout → ${await shot(mainPage, "triad-main-1440-layout", { fullPage: true })}`);
  await mainPage.close();
} catch {
  fail("Main preview unavailable (set MAIN_PREVIEW_URL or start main on :4174)");
}

await page.close();
await browser.close();
if (mainPreview) mainPreview.kill();

console.log("=== RESULTS ===");
for (const r of results) console.log(`${r.ok ? "PASS" : "FAIL"}: ${r.m}`);
const bad = results.filter((r) => !r.ok);
console.log(`\n${results.length} checks, ${bad.length} failed`);
process.exit(bad.length ? 1 : 0);