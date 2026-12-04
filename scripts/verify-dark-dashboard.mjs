import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const base = process.env.PREVIEW_URL || "http://127.0.0.1:4173/";
const outDir = process.env.OUT_DIR || "/opt/cursor/artifacts";
await mkdir(outDir, { recursive: true });

const viewports = [
  { name: "ink-glass-1024", width: 1024, height: 768 },
  { name: "ink-glass-1280", width: 1280, height: 800 },
  { name: "ink-glass-1440", width: 1440, height: 900 },
  { name: "ink-glass-390", width: 390, height: 844 },
];

const SORT_PRESETS = ["newest", "oldest", "company-az", "company-za"];
const SMART_LISTS = ["all", "new-this-week", "saved", "by-company"];

const results = [];
const pass = (msg) => results.push({ ok: true, msg });
const fail = (msg) => results.push({ ok: false, msg });

const browser = await chromium.launch();

async function shot(page, name, opts = {}) {
  const path = `${outDir}/${name}.png`;
  await page.screenshot({ path, ...opts });
  return path;
}

// --- Palette smoke on shell ---
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(base, { waitUntil: "networkidle" });
  const bodyText = await page.locator("body").innerText();
  if (bodyText.includes("From main companies.json")) {
    fail("UI contains forbidden copy 'From main companies.json'");
  } else {
    pass("No 'From main companies.json' in rendered UI");
  }
  if (bodyText.includes("Checked every 6h")) {
    pass("KPI sublabel 'Checked every 6h' present");
  } else {
    fail("Expected KPI sublabel 'Checked every 6h'");
  }
  const shellBg = await page.getByTestId("app-shell").evaluate((el) => {
    return getComputedStyle(el).backgroundColor;
  });
  pass(`App shell computed background (frost): ${shellBg}`);
  await page.close();
}

// --- Loading skeleton ---
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${base}?slowFetch=5000`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector('[data-testid="loading-state"]', { timeout: 3000 });
  const path = await shot(page, "ink-glass-loading-skeleton");
  pass(`Loading skeleton visible (?slowFetch=5000) → ${path}`);
  await page.close();
}

const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(base, { waitUntil: "networkidle" });
await page.waitForSelector('[data-testid="kpi-section"]');

for (const id of SMART_LISTS) {
  const btn = page.getByTestId(`smart-list-${id}`);
  if ((await btn.count()) === 0) {
    fail(`Smart list button missing: ${id}`);
    continue;
  }
  await btn.click();
  await page.waitForTimeout(350);
  const active = await btn.evaluate((el) =>
    el.className.includes("bg-accent") || el.className.includes("text-accent-on"),
  );
  if (active) pass(`Smart list '${id}' selects and shows active state`);
  else fail(`Smart list '${id}' did not show active accent styling`);
}

await page.getByTestId("smart-list-all").click();
await page.waitForTimeout(250);

const filterBtn = page.locator('[data-testid^="filter-company-"]').first();
if ((await filterBtn.count()) > 0) {
  const testId = await filterBtn.getAttribute("data-testid");
  await filterBtn.click();
  await page.waitForTimeout(400);
  const chip = page.getByTestId("active-company-chip");
  if ((await chip.count()) > 0) {
    pass(`Company filter activated (${testId})`);
    await chip.getByRole("button", { name: /Remove .* filter/i }).click();
    await page.waitForTimeout(350);
    if ((await chip.count()) === 0) pass("Company chip removed via dismiss");
    else fail("Company chip still visible after dismiss");
  } else {
    fail("Company filter did not show active chip");
  }
} else {
  fail("No company filter buttons in strip");
}

for (const preset of SORT_PRESETS) {
  await page.getByTestId("filter-toolbar-desktop").getByTestId("sort-control").selectOption(preset);
  await page.waitForTimeout(200);
  const val = await page
    .getByTestId("filter-toolbar-desktop")
    .getByTestId("sort-control")
    .inputValue();
  if (val === preset) pass(`Sort preset '${preset}' applied`);
  else fail(`Sort preset '${preset}' expected, got '${val}'`);
}

await page.getByTestId("filter-toolbar-desktop").getByTestId("date-from").click();
await page.waitForTimeout(250);
const popover = page.locator('[data-radix-popper-content-wrapper]');
if ((await popover.count()) > 0) pass("Date From picker opened");
else fail("Date From picker did not open");
await page.keyboard.press("Escape");
await page.waitForTimeout(150);

const desktopSearch = page
  .getByTestId("filter-toolbar-desktop")
  .getByTestId("portal-search");
await desktopSearch.fill("");
await desktopSearch.fill("zzznonsensequery999");
await page.waitForTimeout(600);
const empty = page.getByTestId("filter-empty-state");
if ((await empty.count()) > 0) {
  const emptyPath = await shot(page, "ink-glass-empty-state");
  pass(`Empty state for nonsense search → ${emptyPath}`);
  await page.getByTestId("clear-filters").click();
  await page.waitForTimeout(500);
  if ((await page.getByTestId("filter-empty-state").count()) === 0) {
    pass("Clear filters restored role list from empty state");
  } else {
    fail("Clear filters did not dismiss empty state");
  }
} else {
  fail("Empty state not shown for nonsense search");
}

const card = page.locator('[data-testid="role-card"]').first();
if ((await card.count()) > 0) {
  const star = card.getByRole("button", { name: /save role/i });
  const before = await star.getAttribute("aria-pressed");
  await star.click();
  await page.waitForTimeout(200);
  const after = await star.getAttribute("aria-pressed");
  if (before !== after) pass("Save star toggled aria-pressed");
  else fail("Save star did not toggle");

  const locTrigger = card.locator("span.truncate").first();
  if ((await locTrigger.count()) > 0) {
    await locTrigger.hover();
    await page.waitForTimeout(500);
    pass("Hovered truncated location tooltip trigger");
  }
} else {
  fail("No role cards to test star/tooltip");
}

await desktopSearch.click();
await page.keyboard.press("Escape");
await page.locator('[data-testid="hero"]').click();
await page.waitForTimeout(100);
await page.keyboard.press("/");
await page.waitForTimeout(200);
const focused = await desktopSearch.evaluate((el) => el === document.activeElement);
if (focused) pass("Keyboard '/' focuses search input");
else fail("Keyboard '/' did not focus search");

for (const vp of viewports) {
  await page.setViewportSize({ width: vp.width, height: vp.height });
  await page.waitForTimeout(450);
  if (vp.width <= 390) {
    const mob = page.getByTestId("mobile-smart-lists");
    if ((await mob.count()) > 0) pass("Mobile smart-list nav visible at 390px");
    else fail("Mobile smart-list nav missing at 390px");
  }
  const path = await shot(page, vp.name, { fullPage: vp.width <= 390 });
  pass(`Screenshot ${vp.width}×${vp.height} → ${path}`);
}

await page.close();
await browser.close();

const failed = results.filter((r) => !r.ok);
console.log("=== VERIFICATION RESULTS ===");
for (const r of results) {
  console.log(`${r.ok ? "PASS" : "FAIL"}: ${r.msg}`);
}
console.log(`\nTotal: ${results.length} checks, ${failed.length} failed`);
process.exit(failed.length > 0 ? 1 : 0);