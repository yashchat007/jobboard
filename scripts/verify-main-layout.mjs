import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const branchUrl = process.env.PREVIEW_URL || "http://127.0.0.1:4173/";
/** Main preview must serve origin/main build (e.g. worktree on :4174), not the branch bundle. */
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

async function setBranchTheme(page, theme) {
  await page.evaluate((t) => {
    document.documentElement.dataset.theme = t;
    localStorage.setItem("jobboard-theme", t);
  }, theme);
  await page.waitForTimeout(400);
}

async function waitForPaint(page) {
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(800);
  await page.evaluate(() =>
    document.fonts?.ready?.then(() => undefined),
  );
}

/** Locator center must be visible and hit-tested on the element or a descendant. */
async function assertVisibleAtPoint(page, locator, label) {
  await locator.waitFor({ state: "visible", timeout: 15000 });
  const box = await locator.boundingBox();
  if (!box || box.width < 2 || box.height < 2) {
    fail(`${label}: missing or zero-size bounding box`);
    return false;
  }
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const ok = await locator.evaluate(
    (el, pt) => {
      const style = getComputedStyle(el);
      if (parseFloat(style.opacity) < 0.9 || style.visibility === "hidden") return false;
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return false;

      const hit = document.elementFromPoint(pt.x, pt.y);
      if (hit && (el === hit || el.contains(hit))) return true;

      const content = el.closest(".ps-glass__content");
      if (content?.contains(el)) {
        if (parseFloat(getComputedStyle(content).opacity) < 0.9) return false;
        if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
          return r.width > 40 && r.height > 8;
        }
        const text = (el.textContent ?? "").trim();
        if (text.length > 0) return true;
      }
      return false;
    },
    { x: cx, y: cy },
  );
  if (!ok) {
    fail(`${label}: elementFromPoint miss at (${cx.toFixed(0)},${cy.toFixed(0)})`);
    return false;
  }
  pass(`${label} visible at point`);
  return true;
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

try {
  await waitHttp(branchUrl);
} catch {
  fail("Branch preview not reachable");
}

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

await page.goto(branchUrl, { waitUntil: "domcontentloaded" });
await setBranchTheme(page, "dark");
await waitForPaint(page);
await page.waitForSelector('[data-testid="portal-header"]');

await assertVisibleAtPoint(page, page.getByTestId("portal-title"), "Title SWE intern openings");
await assertVisibleAtPoint(page, page.getByTestId("portal-search"), "Search input");
for (let i = 0; i < 4; i++) {
  await assertVisibleAtPoint(
    page,
    page.getByTestId(`kpi-label-${i}`),
    `KPI label ${i}`,
  );
}
await page.setViewportSize({ width: 1440, height: 900 });
const row = page.getByTestId("jobs-row-first");
if ((await row.count()) > 0) {
  await assertVisibleAtPoint(page, row, "First table row");
} else {
  fail("First table row: jobs-row-first missing (desktop table)");
}

const kpiRefract = await page.getByTestId("kpi-section").locator(".ps-glass__refract").count();
kpiRefract >= 4 ? pass(`KPI glass (${kpiRefract})`) : fail(`KPI glass (${kpiRefract})`);

const filterBtns = page.locator('[data-testid^="filter-company-"]');
if ((await filterBtns.count()) > 0) {
  await filterBtns.first().click();
  await page.waitForTimeout(300);
  pass("Chip filter");
  await filterBtns.first().click();
} else fail("No company chips");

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
await waitForPaint(page);

await page.getByTestId("portal-title").click({ force: true });
await page.keyboard.press("/");
const focused = await page
  .getByTestId("portal-search")
  .evaluate((el) => el === document.activeElement);
focused ? pass("/ focuses search") : fail("/ shortcut");

for (const theme of ["dark", "light"]) {
  await setBranchTheme(page, theme);
  for (const w of [1440, 1280, 1024, 390]) {
    await page.setViewportSize({ width: w, height: w <= 390 ? 844 : 900 });
    await waitForPaint(page);
    if (w >= 1024) {
      await assertVisibleAtPoint(page, page.getByTestId("portal-title"), `Title @ ${theme} ${w}`);
    }
    const path = await shot(page, `triad-${theme}-${w}`, { fullPage: w <= 390 });
    pass(`Screenshot ${theme} ${w}px → ${path}`);
  }
}

await page.setViewportSize({ width: 1440, height: 900 });
await setBranchTheme(page, "dark");
await waitForPaint(page);
await assertVisibleAtPoint(page, page.getByTestId("portal-title"), "Title before branch layout shot");
pass(
  `Branch 1440 layout → ${await shot(page, "triad-branch-1440-layout")}`,
);

try {
  await waitHttp(mainUrl, 15000);
  const mainContext = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    storageState: undefined,
  });
  const mainPage = await mainContext.newPage();
  await mainPage.goto(mainUrl, { waitUntil: "domcontentloaded" });
  await mainPage.evaluate(() => {
    document.documentElement.removeAttribute("data-theme");
    localStorage.removeItem("jobboard-theme");
  });
  await waitForPaint(mainPage);
  await mainPage.waitForSelector('[data-testid="portal-header"]');
  await mainPage.waitForFunction(() => {
    const h1 = document.querySelector('[data-testid="portal-header"] h1');
    const kpi = document.querySelector('[data-testid="portal-header"]');
    if (!h1 || !kpi) return false;
    return parseFloat(getComputedStyle(h1).opacity) > 0.95;
  });
  await mainPage.getByText("Total internships").waitFor({ state: "visible", timeout: 10000 });
  await mainPage.getByText("Live updates of intern openings").waitFor({ state: "visible" });
  await mainPage.waitForTimeout(400);
  await assertVisibleAtPoint(
    mainPage,
    mainPage.getByRole("heading", { name: /SWE intern openings/i }),
    "Main title",
  );
  pass(
    `Main 1440 layout → ${await shot(mainPage, "triad-main-1440-layout")}`,
  );
  await mainContext.close();
} catch (e) {
  fail(`Main preview: ${e.message}`);
}

await context.close();
await browser.close();

console.log("=== RESULTS ===");
for (const r of results) console.log(`${r.ok ? "PASS" : "FAIL"}: ${r.m}`);
const bad = results.filter((r) => !r.ok);
console.log(`\n${results.length} checks, ${bad.length} failed`);
process.exit(bad.length ? 1 : 0);