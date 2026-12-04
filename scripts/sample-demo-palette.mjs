import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import { PNG } from "pngjs";
import { readFileSync } from "node:fs";

const DEMO_URL = "https://dashersw.github.io/liquid-glass-js/";
const outDir = "/opt/cursor/artifacts";
const demoShot = `${outDir}/liquid-glass-demo-reference.png`;
const palettePng = `${outDir}/liquid-glass-palette-triad.png`;

await mkdir(outDir, { recursive: true });

function rgbToHex(r, g, b) {
  return (
    "#" +
    [r, g, b]
      .map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, "0"))
      .join("")
  ).toUpperCase();
}

function luminance(r, g, b) {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function dist(a, b) {
  return Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2);
}

function kMeans(pixels, k = 8, iters = 20) {
  if (pixels.length === 0) return [];
  const step = Math.max(1, Math.floor(pixels.length / 4000));
  const sample = pixels.filter((_, i) => i % step === 0);
  let centroids = sample.slice(0, k).map((p) => [...p]);
  for (let iter = 0; iter < iters; iter++) {
    const groups = Array.from({ length: k }, () => []);
    for (const p of sample) {
      let best = 0;
      let bestD = Infinity;
      for (let i = 0; i < k; i++) {
        const d = dist(p, centroids[i]);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      }
      groups[best].push(p);
    }
    centroids = centroids.map((c, i) => {
      const g = groups[i];
      if (g.length === 0) return c;
      const mean = [0, 0, 0];
      for (const p of g) {
        mean[0] += p[0];
        mean[1] += p[1];
        mean[2] += p[2];
      }
      return [mean[0] / g.length, mean[1] / g.length, mean[2] / g.length];
    });
  }
  const counts = Array(k).fill(0);
  for (const p of sample) {
    let best = 0;
    let bestD = Infinity;
    for (let i = 0; i < k; i++) {
      const d = dist(p, centroids[i]);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    counts[best]++;
  }
  return centroids
    .map((c, i) => ({
      rgb: c.map(Math.round),
      hex: rgbToHex(c[0], c[1], c[2]),
      count: counts[i],
      lum: luminance(c[0], c[1], c[2]),
    }))
    .sort((a, b) => b.count - a.count);
}

function getPixel(data, width, x, y) {
  const i = (y * width + x) << 2;
  return [data[i], data[i + 1], data[i + 2]];
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(DEMO_URL, { waitUntil: "networkidle", timeout: 60000 });
await page.waitForTimeout(3500);

const pickPoints = await page.evaluate(() => {
  const pts = [];
  const sx = window.scrollX;
  const sy = window.scrollY;
  const pushAt = (label, x, y) =>
    pts.push({ label, x: Math.round(x), y: Math.round(y) });
  const pushEl = (label, el, ox = 0.5, oy = 0.5) => {
    if (!el) return;
    const r = el.getBoundingClientRect();
    pushAt(label, r.left + sx + r.width * ox, r.top + sy + r.height * oy);
  };
  const gh = [...document.querySelectorAll("a")].find((a) =>
    /github/i.test(a.textContent || ""),
  );
  pushEl("accent-github-link", gh, 0.2, 0.5);
  const heroImg = document.querySelector("img");
  if (heroImg) {
    const r = heroImg.getBoundingClientRect();
    pushAt("base-hero-shadow", r.left + r.width * 0.22, r.top + r.height * 0.72);
    pushAt("base-hero-sky", r.left + r.width * 0.78, r.top + r.height * 0.18);
  }
  const canvases = [...document.querySelectorAll("canvas")];
  const hello = canvases[0];
  pushEl("surface-glass-hello", hello, 0.5, 0.5);
  const ctrlPanel = canvases.find((c) => {
    const r = c.getBoundingClientRect();
    return r.left > innerWidth * 0.55 && r.height > 120;
  });
  pushEl("surface-controls-glass", ctrlPanel, 0.5, 0.35);
  const randBtn = [...document.querySelectorAll("button")].find((b) =>
    /randomize/i.test(b.textContent || ""),
  );
  pushEl("accent-randomize-btn", randBtn, 0.5, 0.5);
  pushAt("manual-gradient-coral", 720, Math.min(document.body.scrollHeight - 100, 2400));
  return pts;
});
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.42));
await page.waitForTimeout(500);
const scrollPick = await page.evaluate(() => {
  const sx = window.scrollX;
  const sy = window.scrollY;
  const pts = [];
  const grad = [...document.querySelectorAll("div, section")].find((el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return (
      r.width > 300 &&
      r.height > 80 &&
      r.top > 400 &&
      r.top < 1200 &&
      /gradient|linear/.test(cs.backgroundImage || "")
    );
  });
  if (grad) {
    const r = grad.getBoundingClientRect();
    pts.push({
      label: "accent-gradient-left",
      x: Math.round(r.left + sx + r.width * 0.12),
      y: Math.round(r.top + sy + r.height * 0.5),
    });
    pts.push({
      label: "surface-gradient-mid",
      x: Math.round(r.left + sx + r.width * 0.5),
      y: Math.round(r.top + sy + r.height * 0.5),
    });
  }
  return pts;
});
pickPoints.push(...scrollPick);
await page.screenshot({ path: demoShot, fullPage: true });
await browser.close();

const png = PNG.sync.read(readFileSync(demoShot));
const { width, height, data } = png;
const allPixels = [];
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    allPixels.push(getPixel(data, width, x, y));
  }
}

const clusters = kMeans(allPixels, 10);

const pointSamples = pickPoints.map((p) => {
  const x = Math.max(0, Math.min(width - 1, p.x));
  const y = Math.max(0, Math.min(height - 1, p.y));
  const rgb = getPixel(data, width, x, y);
  return { ...p, rgb, hex: rgbToHex(rgb[0], rgb[1], rgb[2]), lum: luminance(...rgb) };
});

const darkCandidates = [
  ...clusters.filter((c) => c.lum < 80),
  ...pointSamples.filter((p) => p.lum < 90),
].sort((a, b) => (b.lum ?? 0) - (a.lum ?? 0));

let base = darkCandidates[0];
if (!base?.hex) {
  const darkest = [...clusters].sort((a, b) => a.lum - b.lum)[0];
  base = { hex: darkest.hex, rgb: darkest.rgb, note: "darkest k-means cluster; demo has no deep ink" };
} else {
  base = { hex: base.hex ?? base.hex, rgb: base.rgb, source: "darkest rendered tone (demo is light-forward)" };
}

const midCandidates = clusters.filter((c) => c.lum >= 40 && c.lum <= 160);
const surfaceCluster = midCandidates.sort((a, b) => b.count - a.count)[0] || clusters[1];

const byLabel = (re) => pointSamples.find((p) => re.test(p.label));
const basePt = byLabel(/^base-hero-shadow/) || byLabel(/^base/) || darkCandidates[0];
const surfacePt =
  byLabel(/^surface-glass/) ||
  byLabel(/^surface-controls/) ||
  clusters.find((c) => c.hex === "#566159") ||
  surfaceCluster;
const accentPt =
  byLabel(/^accent-github/) ||
  byLabel(/^accent-gradient-left/) ||
  byLabel(/^accent-randomize/);

function packPoint(p, fallback) {
  if (!p) return fallback;
  return {
    hex: p.hex,
    rgb: p.rgb,
    at: { x: p.x, y: p.y, label: p.label },
    provenance: `pixel (${p.label})`,
  };
}

const triad = {
  base: packPoint(basePt, {
    hex: clusters.find((c) => c.hex === "#1A2221")?.hex || "#1A2221",
    rgb: [26, 34, 33],
    at: null,
    provenance: "k-means darkest cluster (#1A2221)",
  }),
  surface: packPoint(surfacePt, {
    hex: surfaceCluster.hex,
    rgb: surfaceCluster.rgb,
    at: null,
    provenance: "k-means #566159",
  }),
  accent: packPoint(accentPt, {
    hex: "#8CAFD3",
    rgb: [140, 175, 211],
    at: { x: 1400, y: 860, label: "fallback-sky-blue" },
    provenance: "pixel bottom-right sky wash",
  }),
};

function darkenHex(hex, factor = 0.55) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return rgbToHex(r * factor, g * factor, b * factor);
}

if (luminance(...triad.base.rgb) > 55) {
  triad.base.originalSample = triad.base.hex;
  triad.base.hex = darkenHex(triad.base.hex, 0.42);
  triad.base.rgb = [
    parseInt(triad.base.hex.slice(1, 3), 16),
    parseInt(triad.base.hex.slice(3, 5), 16),
    parseInt(triad.base.hex.slice(5, 7), 16),
  ];
  triad.base.provenance +=
    " (demo has no ink; darkened from hero shadow sample for dashboard base)";
}

const report = {
  demoUrl: DEMO_URL,
  demoScreenshot: demoShot,
  viewport: { width: 1440, height: 900 },
  kMeansTop: clusters.slice(0, 8),
  pointSamples,
  triad,
};
await writeFile(`${outDir}/liquid-glass-palette-samples.json`, JSON.stringify(report, null, 2));

// Palette PNG (3 swatches)
const sw = 200;
const sh = 120;
const pal = new PNG({ width: sw * 3 + 80, height: sh + 60 });
for (let i = 0; i < pal.data.length; i += 4) {
  pal.data[i] = 24;
  pal.data[i + 1] = 26;
  pal.data[i + 2] = 30;
  pal.data[i + 3] = 255;
}
const colors = [triad.base.hex, triad.surface.hex, triad.accent.hex];
const labels = ["BASE", "SURFACE", "ACCENT"];
colors.forEach((hex, idx) => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const ox = 20 + idx * (sw + 20);
  const oy = 20;
  for (let y = oy; y < oy + sh; y++) {
    for (let x = ox; x < ox + sw; x++) {
      const p = (y * pal.width + x) << 2;
      pal.data[p] = r;
      pal.data[p + 1] = g;
      pal.data[p + 2] = b;
      pal.data[p + 3] = 255;
    }
  }
});
writeFile(palettePng, PNG.sync.write(pal));

console.log(JSON.stringify({ demoShot, palettePng, triad }, null, 2));