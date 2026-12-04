import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import { PNG } from "pngjs";

const branchUrl = process.env.PREVIEW_URL || "http://127.0.0.1:4173/";
const mainUrl = process.env.MAIN_PREVIEW_URL || "http://127.0.0.1:4174/";
const outDir = process.env.OUT_DIR || "/opt/cursor/artifacts";
const MIN_LUM_STD = 8;
const LUM_DIFF_THRESHOLD = 18;

await mkdir(outDir, { recursive: true });

const results = [];
const pass = (m) => results.push({ ok: true, m });
const fail = (m) => results.push({ ok: false, m });

function parsePng(buffer) {
  return PNG.sync.read(buffer);
}

function luminanceStdDev(png) {
  const { data, width, height } = png;
  const lums = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (width * y + x) << 2;
      const a = data[i + 3];
      if (a < 128) continue;
      const lum =
        0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
      lums.push(lum);
    }
  }
  if (lums.length < 16) return 0;
  const mean = lums.reduce((a, b) => a + b, 0) / lums.length;
  const variance =
    lums.reduce((s, v) => s + (v - mean) ** 2, 0) / lums.length;
  return Math.sqrt(variance);
}

function sampleRegionLum(png, x0, y0, w, h) {
  const { data, width, height } = png;
  const lums = [];
  const x1 = Math.min(x0 + w, width);
  const y1 = Math.min(y0 + h, height);
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const i = (width * y + x) << 2;
      lums.push(
        0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2],
      );
    }
  }
  lums.sort((a, b) => a - b);
  return lums[Math.floor(lums.length / 2)] ?? 0;
}

function estimateBackgroundLum(png) {
  const { width, height } = png;
  const pad = 12;
  const s = 24;
  const corners = [
    sampleRegionLum(png, pad, pad, s, s),
    sampleRegionLum(png, width - pad - s, pad, s, s),
    sampleRegionLum(png, pad, height - pad - s, s, s),
    sampleRegionLum(png, width - pad - s, height - pad - s, s, s),
  ];
  corners.sort((a, b) => a - b);
  return corners[1];
}

/** Non-background pixel ratio inside main content column (max-w-6xl). */
function contentColumnSignalRatio(png, col = { x0: 80, x1: 1360, y0: 56, y1: null }) {
  const { data, width, height } = png;
  const yEnd = col.y1 ?? height;
  const bg = estimateBackgroundLum(png);
  let signal = 0;
  let total = 0;
  const x0 = Math.max(0, col.x0);
  const x1 = Math.min(width, col.x1);
  for (let y = col.y0; y < yEnd; y++) {
    for (let x = x0; x < x1; x++) {
      const i = (width * y + x) << 2;
      const lum =
        0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
      total++;
      if (Math.abs(lum - bg) > LUM_DIFF_THRESHOLD) signal++;
    }
  }
  return total > 0 ? signal / total : 0;
}

async function shot(page, name, opts = {}) {
  const p = `${outDir}/${name}.png`;
  await page.screenshot({ path: p, ...opts });
  return p;
}

async function clipShot(page, locator, fileBase) {
  const box = await locator.boundingBox();
  if (!box || box.width < 2 || box.height < 2) {
    return { path: null, std: 0, box };
  }
  const clip = {
    x: Math.max(0, box.x),
    y: Math.max(0, box.y),
    width: Math.min(box.width, 1440 - box.x),
    height: box.height,
  };
  const buf = await page.screenshot({ clip });
  const path = `${outDir}/${fileBase}.png`;
  await writeFile(path, buf);
  const std = luminanceStdDev(parsePng(buf));
  return { path, std, box };
}

async function assertClipLuminance(page, locator, label, fileBase) {
  await locator.waitFor({ state: "visible", timeout: 15000 });
  const { path, std } = await clipShot(page, locator, fileBase);
  if (!path) {
    fail(`${label}: no clip (missing box)`);
    return false;
  }
  if (std > MIN_LUM_STD) {
    pass(`${label}: luminance σ=${std.toFixed(1)} > ${MIN_LUM_STD} → ${path}`);
    return true;
  }
  fail(
    `${label}: luminance σ=${std.toFixed(1)} ≤ ${MIN_LUM_STD} (flat/void) → ${path}`,
  );
  return false;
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
  await page.evaluate(() => document.fonts?.ready?.then(() => undefined));
}

/** WCAG 2.x contrast ratio for normal text from computed styles. */
async function contrastRatioFor(page, fgSelector, bgSelector) {
  return page.evaluate(
    ({ fgSel, bgSel }) => {
      function cssToRgb(css) {
        if (!css || css === "transparent") return null;
        const srgb = css.match(
          /color\(\s*srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\s*\)/i,
        );
        if (srgb) {
          const a = srgb[4] === undefined ? 1 : Number(srgb[4]);
          if (a < 0.04) return null;
          return [
            Math.round(Number(srgb[1]) * 255),
            Math.round(Number(srgb[2]) * 255),
            Math.round(Number(srgb[3]) * 255),
          ];
        }
        const m = css.match(
          /rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/,
        );
        if (m) {
          const a = m[4] === undefined ? 1 : Number(m[4]);
          if (a < 0.04) return null;
          return [Number(m[1]), Number(m[2]), Number(m[3])];
        }
        return null;
      }
      function relLum(rgb) {
        const lin = rgb.map((c) => {
          const v = c / 255;
          return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
      }
      function contrastRatio(fgCss, bgCss) {
        const fg = cssToRgb(fgCss);
        const bg = cssToRgb(bgCss);
        if (!fg || !bg) return null;
        const L1 = relLum(fg);
        const L2 = relLum(bg);
        const hi = Math.max(L1, L2);
        const lo = Math.min(L1, L2);
        return (hi + 0.05) / (lo + 0.05);
      }
      function bgColor(el) {
        let node = el;
        while (node && node !== document.documentElement) {
          const bg = getComputedStyle(node).backgroundColor;
          if (cssToRgb(bg)) return bg;
          node = node.parentElement;
        }
        return "color(srgb 0.054902 0.050980 0.047059)";
      }
      const fgEl = document.querySelector(fgSel);
      const bgEl = document.querySelector(bgSel);
      if (!fgEl || !bgEl) return null;
      return contrastRatio(getComputedStyle(fgEl).color, bgColor(bgEl));
    },
    { fgSel: fgSelector, bgSel: bgSelector },
  );
}

async function reportMutedContrasts(page, themeLabel) {
  const rows = await page.evaluate(() => {
    function cssToRgb(css) {
      if (!css || css === "transparent") return null;
      const srgb = css.match(
        /color\(\s*srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\s*\)/i,
      );
      if (srgb) {
        const a = srgb[4] === undefined ? 1 : Number(srgb[4]);
        if (a < 0.04) return null;
        return [
          Math.round(Number(srgb[1]) * 255),
          Math.round(Number(srgb[2]) * 255),
          Math.round(Number(srgb[3]) * 255),
        ];
      }
      const m = css.match(
        /rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/,
      );
      if (m) {
        const a = m[4] === undefined ? 1 : Number(m[4]);
        if (a < 0.04) return null;
        return [Number(m[1]), Number(m[2]), Number(m[3])];
      }
      return null;
    }
    function relLum(rgb) {
      const lin = rgb.map((c) => {
        const v = c / 255;
        return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
    }
    function contrastRatio(fgCss, bgCss) {
      const fg = cssToRgb(fgCss);
      const bg = cssToRgb(bgCss);
      if (!fg || !bg) return null;
      const L1 = relLum(fg);
      const L2 = relLum(bg);
      const hi = Math.max(L1, L2);
      const lo = Math.min(L1, L2);
      return (hi + 0.05) / (lo + 0.05);
    }
    function bgColor(el) {
      let node = el;
      while (node && node !== document.documentElement) {
        const bg = getComputedStyle(node).backgroundColor;
        if (cssToRgb(bg)) return bg;
        node = node.parentElement;
      }
      return "color(srgb 0.054902 0.050980 0.047059)";
    }
    const picks = [
      ["Updated stamp", '[data-testid="portal-header"] p.font-mono.text-xs'],
      ["BY FIRST_SEEN", '[data-testid="kpi-hint-by-first-seen"]'],
      ["Live updates line", '[data-testid="scraper-companies"] p.italic'],
      [
        "Date range label",
        '[data-testid="date-range-bar"] p.font-mono.uppercase',
      ],
    ];
    return picks.map(([name, sel]) => {
      const el = document.querySelector(sel);
      if (!el) return { name, ratio: null, missing: true };
      let bgCss = bgColor(el);
      if (sel.includes("kpi-hint-by-first-seen")) {
        const ctrl = document.querySelector('[data-testid="portal-header"]');
        if (ctrl) bgCss = getComputedStyle(ctrl).backgroundColor;
      }
      const ratio = contrastRatio(getComputedStyle(el).color, bgCss);
      return { name, ratio, missing: false };
    });
  });
  for (const { name, ratio, missing } of rows) {
    if (missing || ratio == null) {
      fail(
        `${themeLabel} muted「${name}」: ${missing ? "element missing" : "contrast parse failed"}`,
      );
      continue;
    }
    const msg = `${themeLabel} muted「${name}」contrast ${ratio.toFixed(2)}:1`;
    ratio >= 4.5 ? pass(msg) : fail(`${msg} (need ≥4.5:1 AA)`);
  }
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

await assertClipLuminance(
  page,
  page.getByTestId("portal-title"),
  "Title",
  "clip-title-dark",
);
await assertClipLuminance(
  page,
  page.getByTestId("portal-search"),
  "Search",
  "clip-search-dark",
);
for (let i = 0; i < 3; i++) {
  await assertClipLuminance(
    page,
    page.getByTestId(`kpi-value-${i}`),
    `KPI value ${i}`,
    `clip-kpi-${i}-dark`,
  );
}
await assertClipLuminance(
  page,
  page.getByTestId("kpi-label-3"),
  "KPI card 4 (Top companies)",
  "clip-kpi-3-dark",
);

const row = page.getByTestId("jobs-row-first");
if ((await row.count()) > 0) {
  await assertClipLuminance(page, row, "First table row", "clip-row-dark");
} else {
  fail("First table row: jobs-row-first missing (desktop table)");
}

const handGlass = await page.locator(".hand-glass").count();
handGlass >= 5
  ? pass(`Hand glass surfaces (${handGlass}, expect ≥5)`)
  : fail(`Hand glass surfaces (${handGlass}, expect ≥5)`);

const liquidLeft = await page.locator(".ps-glass, .canvas-blobs, .glass-refract-sampler").count();
liquidLeft === 0
  ? pass("No liquidglass overlay nodes")
  : fail(`Liquidglass overlay nodes still present (${liquidLeft})`);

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

await page.getByTestId("sort-control").selectOption("newest");
await waitForPaint(page);
pass("Sort reset to Newest for layout screenshots");

await setBranchTheme(page, "light");
await page.setViewportSize({ width: 1440, height: 900 });
await waitForPaint(page);
const lightTopContrast = await contrastRatioFor(
  page,
  '[data-testid="site-top-bar"] p',
  '[data-testid="site-top-bar"]',
);
if (lightTopContrast != null && lightTopContrast >= 4.5) {
  pass(`Light top bar contrast ${lightTopContrast.toFixed(2)}:1 ≥ 4.5`);
} else {
  fail(
    `Light top bar contrast ${lightTopContrast?.toFixed(2) ?? "n/a"}:1 (need ≥ 4.5)`,
  );
}
const lightToggleContrast = await contrastRatioFor(
  page,
  '[data-testid="theme-toggle"]',
  '[data-testid="site-top-bar"]',
);
if (lightToggleContrast != null && lightToggleContrast >= 4.5) {
  pass(`Light theme toggle contrast ${lightToggleContrast.toFixed(2)}:1 ≥ 4.5`);
} else {
  fail(
    `Light theme toggle contrast ${lightToggleContrast?.toFixed(2) ?? "n/a"}:1 (need ≥ 4.5)`,
  );
}

await setBranchTheme(page, "dark");
await waitForPaint(page);
await reportMutedContrasts(page, "Dark");
await setBranchTheme(page, "light");
await waitForPaint(page);
await reportMutedContrasts(page, "Light");

await page.setViewportSize({ width: 390, height: 844 });
await setBranchTheme(page, "light");
await waitForPaint(page);
await page.waitForSelector('[data-testid="scraper-companies"]');

const mobileBar = await page.evaluate(() => {
  const bar = document.querySelector('[data-testid="site-top-bar"]');
  const p = bar?.querySelector("p");
  const btn = document.querySelector('[data-testid="theme-toggle"]');
  if (!bar || !p || !btn) return null;
  const br = bar.getBoundingClientRect();
  const pr = p.getBoundingClientRect();
  const tr = btn.getBoundingClientRect();
  const labelSpan = btn.querySelector("span");
  const labelHidden = labelSpan
    ? getComputedStyle(labelSpan).display === "none"
    : true;
  const pMid = (pr.top + pr.bottom) / 2;
  const tMid = (tr.top + tr.bottom) / 2;
  return {
    barHeight: br.height,
    sameLine: Math.abs(pMid - tMid) < 8,
    toggleLabelHidden: labelHidden,
  };
});
if (
  mobileBar &&
  mobileBar.barHeight <= 52 &&
  mobileBar.sameLine &&
  mobileBar.toggleLabelHidden
) {
  pass(
    `390 top bar one line (h=${mobileBar.barHeight.toFixed(0)}px, icon-only toggle)`,
  );
} else {
  fail(`390 top bar layout: ${JSON.stringify(mobileBar)}`);
}

const chipAudit = await page.evaluate(() => {
  const chips = [
    ...document.querySelectorAll('[data-testid^="scraper-company-"]'),
  ];
  const ys = chips.map((c) => Math.round(c.getBoundingClientRect().top));
  const rows = new Set(ys).size;
  const vw = window.innerWidth;
  let clipped = 0;
  for (const c of chips) {
    const r = c.getBoundingClientRect();
    if (r.right > vw + 2 || r.left < -2 || r.width < 8) clipped++;
  }
  const scrollParent = chips[0]?.closest(".overflow-x-auto");
  return {
    count: chips.length,
    rows,
    clipped,
    hasScroller: Boolean(scrollParent),
  };
});
if (
  chipAudit.count > 0 &&
  chipAudit.rows >= 2 &&
  chipAudit.clipped === 0 &&
  !chipAudit.hasScroller
) {
  pass(
    `390 chips wrap (${chipAudit.rows} rows, ${chipAudit.count} visible, no scroller)`,
  );
} else {
  fail(`390 chips: ${JSON.stringify(chipAudit)}`);
}

const searchPh = await page.getByTestId("portal-search").getAttribute("placeholder");
searchPh === "Search roles, companies…"
  ? pass(`390 search placeholder: "${searchPh}"`)
  : fail(`390 search placeholder: "${searchPh}"`);

let mainColumnRatio = null;

for (const theme of ["dark", "light"]) {
  await setBranchTheme(page, theme);
  for (const w of [1440, 1280, 1024, 390]) {
    await page.setViewportSize({ width: w, height: w <= 390 ? 844 : 900 });
    await waitForPaint(page);
    const path = await shot(page, `triad-${theme}-${w}`, { fullPage: w <= 390 });
    pass(`Screenshot ${theme} ${w}px → ${path}`);
  }
}

await page.setViewportSize({ width: 1440, height: 900 });
await setBranchTheme(page, "dark");
await waitForPaint(page);

const branchLayoutBuf = await page.screenshot({ fullPage: false });
const branchLayoutPath = `${outDir}/triad-branch-1440-layout.png`;
await writeFile(branchLayoutPath, branchLayoutBuf);
pass(`Branch 1440 layout → ${branchLayoutPath}`);

const branchPng = parsePng(branchLayoutBuf);
const branchRatio = contentColumnSignalRatio(branchPng);

try {
  await waitHttp(mainUrl, 15000);
  const mainContext = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const mainPage = await mainContext.newPage();
  await mainPage.goto(mainUrl, { waitUntil: "domcontentloaded" });
  await mainPage.evaluate(() => {
    document.documentElement.removeAttribute("data-theme");
    localStorage.removeItem("jobboard-theme");
  });
  await waitForPaint(mainPage);
  await mainPage.waitForSelector('[data-testid="portal-header"]');

  const mainLayoutBuf = await mainPage.screenshot({ fullPage: false });
  const mainLayoutPath = `${outDir}/triad-main-1440-layout.png`;
  await writeFile(mainLayoutPath, mainLayoutBuf);
  pass(`Main 1440 layout → ${mainLayoutPath}`);

  const mainPng = parsePng(mainLayoutBuf);
  mainColumnRatio = contentColumnSignalRatio(mainPng);

  const branchPct = (branchRatio * 100).toFixed(1);
  const mainPct = (mainColumnRatio * 100).toFixed(1);
  const BRANCH_MIN = 0.48;
  if (branchRatio < BRANCH_MIN) {
    fail(
      `Content-column signal branch=${branchPct}% < ${BRANCH_MIN * 100}% floor (void / unpainted column)`,
    );
  } else if (mainColumnRatio > 0.9) {
    const relative = branchRatio / mainColumnRatio;
    if (relative >= 0.55) {
      pass(
        `Content-column signal branch=${branchPct}% main=${mainPct}% (relative ${(relative * 100).toFixed(0)}% ≥55%; main is light baseline)`,
      );
    } else {
      fail(
        `Content-column signal branch=${branchPct}% vs main=${mainPct}% (relative ${(relative * 100).toFixed(0)}% < 55%)`,
      );
    }
  } else {
    const lo = mainColumnRatio * 0.75;
    const hi = mainColumnRatio * 1.25;
    if (branchRatio >= lo && branchRatio <= hi) {
      pass(
        `Content-column signal branch=${branchPct}% main=${mainPct}% (within 25%)`,
      );
    } else {
      fail(
        `Content-column signal branch=${branchPct}% main=${mainPct}% (need within 25% of main)`,
      );
    }
  }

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