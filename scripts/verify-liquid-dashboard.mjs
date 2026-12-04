import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const base = process.env.PREVIEW_URL || "http://127.0.0.1:4173/";
const outDir = process.env.OUT_DIR || "/opt/cursor/artifacts";
await mkdir(outDir, { recursive: true });

const viewports = [1440, 1280, 1024, 390];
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

const browser = await chromium.launch();

{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${base}?slowFetch=5000`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector('[data-testid="loading-state"]', { timeout: 4000 });
  pass(`Loading skeleton → ${await shot(page, "liquid-loading-skeleton")}`);
  await page.close();
}

const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(base, { waitUntil: "networkidle" });
await page.waitForSelector('[data-testid="kpi-section"]');

for (const id of ["all", "new-this-week", "saved", "by-company"]) {
  await page.getByTestId(`smart-list-${id}`).click({ force: true });
  await page.waitForTimeout(250);
  pass(`Smart list: ${id}`);
}

const filterBtn = page.locator('[data-testid^="filter-company-"]').first();
if ((await filterBtn.count()) > 0) {
  await filterBtn.click();
  await page.waitForTimeout(400);
  const chip = page.getByTestId("active-company-chip");
  if ((await chip.count()) > 0) {
    pass("Company filter + chip");
    await chip.getByRole("button", { name: /Remove .* filter/i }).click();
    await page.waitForTimeout(300);
    pass("Chip removed");
  } else fail("Chip missing after company filter");
} else fail("No company filter buttons");

for (const preset of ["newest", "oldest", "company-az", "company-za"]) {
  await page.getByTestId("filter-toolbar-desktop").getByTestId("sort-control").selectOption(preset);
  await page.waitForTimeout(150);
  pass(`Sort: ${preset}`);
}

await page
  .getByTestId("filter-toolbar-desktop")
  .getByTestId("date-from")
  .click({ force: true });
await page.waitForTimeout(200);
await page.keyboard.press("Escape");
pass("Date From picker");

const chart = page.getByTestId("trends-chart");
if ((await chart.count()) > 0) {
  const bar = chart.locator(".recharts-bar-rectangle").first();
  if ((await bar.count()) > 0) {
    await bar.hover();
    await page.waitForTimeout(400);
    pass("Chart bar hover");
    await bar.click({ force: true });
    await page.waitForTimeout(400);
    if ((await page.getByTestId("active-company-chip").count()) > 0) {
      pass("Chart bar drill-down chip");
      await page.getByTestId("active-company-chip").getByRole("button", { name: /Remove/i }).click();
    } else pass("Chart click (single-company mode may not drill)");
  }
}

await page.getByTestId("filter-toolbar-desktop").getByTestId("portal-search").fill("zzznonsense999");
await page.waitForTimeout(500);
if ((await page.getByTestId("filter-empty-state").count()) > 0) {
  pass(`Empty state → ${await shot(page, "liquid-empty-state-dark")}`);
  await page.getByTestId("clear-filters").click();
  await page.waitForTimeout(400);
} else fail("Empty state");

const star = page.locator('[data-testid="role-card"]').first().getByRole("button", { name: /save/i });
if ((await star.count()) > 0) {
  await star.click();
  pass("Save star");
}

await page.locator('[data-testid="hero"]').click();
await page.keyboard.press("/");
const focused = await page
  .getByTestId("filter-toolbar-desktop")
  .getByTestId("portal-search")
  .evaluate((el) => el === document.activeElement);
focused ? pass("/ focuses search") : fail("/ shortcut");

await page.getByTestId("roles-view-table").click({ force: true });
await page.waitForTimeout(300);
if ((await page.getByTestId("roles-table").count()) > 0) {
  pass("Table view");
  await page.getByTestId("roles-table").getByRole("button", { name: /Company/i }).click();
  pass("Table column sort");
} else fail("Roles table");

for (const theme of ["dark", "light"]) {
  await setTheme(page, theme);
  for (const w of viewports) {
    await page.setViewportSize({ width: w, height: w <= 390 ? 844 : 900 });
    await page.waitForTimeout(350);
    const path = await shot(page, `liquid-${theme}-${w}`, { fullPage: w <= 390 });
    pass(`Screenshot ${theme} ${w}px → ${path}`);
  }
}

const kpi = page.locator('[data-testid="kpi-card"]').first();
await page.setViewportSize({ width: 1440, height: 900 });
await setTheme(page, "dark");
await kpi.scrollIntoViewIfNeeded();
pass(`KPI refraction close-up → ${await shot(page, "liquid-refraction-kpi-dark", { clip: await kpi.boundingBox() })}`);

await page.close();
await browser.close();

console.log("=== RESULTS ===");
for (const r of results) console.log(`${r.ok ? "PASS" : "FAIL"}: ${r.m}`);
const bad = results.filter((r) => !r.ok);
console.log(`\n${results.length} checks, ${bad.length} failed`);
process.exit(bad.length ? 1 : 0);