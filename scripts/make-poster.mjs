// Patient poster: the torn and the repaired gluteus tendon. Since 12/13/2026
// the art is the hand-drawn style illustrations he approved that day
// (docs/art/2026-12-13-illustration-*.png), drawn from the approved 3D model
// renders (docs/3d/renders/2026-11-22-poster-*.png, made by
// docs/3d/scripts/poster-render.py), with the navy background cut out (full size masters, and 1800 px
// "-poster" copies that keep the PDF small). One US
// letter page, printed to PDF by headless Chrome. Run by hand:
// node scripts/make-poster.mjs, then copy the PDF to
// "public/print/Gluteus Tendon Tear and Repair Poster.pdf" (print center).
//
// All wording is the approved site text (content/learn.ts DIAGNOSIS and
// ANATOMY, content/before.ts SURGERY_DAY), shortened for print.

import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { registerHooks } from "node:module";

// src/lib/site.ts imports a JSON file without an import attribute (fine for
// Next.js); tell Node to load .json files as JSON.
registerHooks({
  load(url, context, next) {
    return url.endsWith(".json") ? next(url, { ...context, importAttributes: { type: "json" } }) : next(url, context);
  },
});
const { procedureLabel } = await import("../src/lib/procedures.ts");
const { PRACTICE, SITE_NAME } = await import("../src/lib/site.ts");

const DATE = "2026-12-13";
const CHROME = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const root = fileURLToPath(new URL("..", import.meta.url));
const b64 = (f) => readFileSync(join(root, f)).toString("base64");
const font = `data:font/woff2;base64,${b64("node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2")}`;
// Print masters (11/22/2026): POSTER_IMAGES points at higher-resolution
// renders ("{stage}" is torn or repaired), POSTER_OUT is the PDF to write, and
// LABELED_ART_DIR also writes each labeled figure as its own page.
const img = (stage) =>
  `data:image/png;base64,${readFileSync(resolve(root, (process.env.POSTER_IMAGES ?? `docs/art/${DATE}-illustration-{stage}-poster.png`).replace("{stage}", stage))).toString("base64")}`;
const qr = `data:image/png;base64,${b64("docs/launch/2026-11-19-qr-site.png")}`;

// Art size in pixels; callout points are percentages of it. K keeps the
// labels the same printed size as on the 11/22/2026 poster (2773 px renders).
const W = 3200;
const H = 2560;
const K = W / 2773;

// [label lines, point x%, point y%, label x%, label y%, side]
const TORN = [
  [["Gluteus medius"], 53.3, 27.8, 30, 20, "left"],
  [["Torn tendon end"], 50.3, 58.6, 30, 50, "left"],
  [["Irritated bursa"], 43.4, 69.6, 30, 66, "left"],
  [["Greater trochanter"], 48.7, 81.2, 30, 84, "left"],
  [["Gluteus", "minimus"], 66, 33, 82, 26, "right"],
  [["Bare", "footprint"], 54.7, 69, 82, 80, "right"],
];
const REPAIRED = [
  [["Gluteus medius"], 52.4, 34.8, 30, 27, "left"],
  [["Crossing sutures"], 48.2, 71, 30, 66, "left"],
  [["Anchors", "in the bone"], 42.4, 75.7, 30, 82, "left"],
  [["Gluteus", "minimus"], 64.5, 42, 82, 36, "right"],
  [["Tendon sewn", "back onto", "the bone"], 55.7, 65.5, 82, 76, "right"],
];

function callouts(list) {
  const fs = 96 * K; // label size in art pixels
  return list
    .map(([lines, px, py, lx, ly, side]) => {
      const [x1, y1, x2, y2] = [(px * W) / 100, (py * H) / 100, (lx * W) / 100, (ly * H) / 100];
      const end = side === "left" ? x2 + 40 * K : x2 - 40 * K; // short level tail before the text
      const anchor = side === "left" ? "end" : "start";
      const tx = side === "left" ? x2 + 10 * K : x2 - 10 * K;
      const top = y2 - ((lines.length - 1) * fs * 1.15) / 2 + fs * 0.35;
      const text = lines.map((l, i) => `<tspan x="${tx}" y="${top + i * fs * 1.15}">${l}</tspan>`).join("");
      return `<polyline points="${x1},${y1} ${end},${y2} ${x2 + (side === "left" ? 30 : -30) * K},${y2}" />
        <circle cx="${x1}" cy="${y1}" r="${20 * K}" />
        <text text-anchor="${anchor}" font-size="${fs}">${text}</text>`;
    })
    .join("\n");
}

const figure = (stage, list) => `<div class="fig">
  <img src="${img(stage)}" alt="">
  <svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${callouts(list)}</svg>
</div>`;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: Inter; src: url(${font}) format("woff2"); font-weight: 100 900; }
@page { size: letter; margin: 0; }
* { box-sizing: border-box; }
html, body { margin: 0; }
body { width: 8.5in; height: 11in; background: #1d2440; color: #e9edf6; font-family: Inter, sans-serif;
  -webkit-print-color-adjust: exact; print-color-adjust: exact; padding: 0.5in 0.5in 0.4in; display: flex; flex-direction: column; }
h1 { margin: 0; font-size: 25pt; font-weight: 700; letter-spacing: 0.02em; line-height: 1.15; color: #f4f6fb; }
.by { margin: 4pt 0 0; font-size: 10pt; color: #aeb7cf; }
.panel { display: flex; align-items: center; gap: 0.25in; margin-top: 0.22in; }
.panel.flip { flex-direction: row-reverse; }
.fig { position: relative; width: 4.6in; flex: none; }
.fig img { display: block; width: 100%;
  /* the art's background is transparent; fade the cut edges of the
     bones at the top and bottom into the page */
  -webkit-mask-image: linear-gradient(to bottom, transparent, #000 6%, #000 90%, transparent); }
.fig svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.fig polyline { fill: none; stroke: #ffffff; stroke-width: ${7 * K}; stroke-linejoin: round; }
.fig circle { fill: #ffffff; }
.fig text { fill: #ffffff; font-family: Inter, sans-serif; font-weight: 600; }
.text { flex: 1; }
h2 { margin: 0 0 2pt; font-size: 17pt; font-weight: 700; letter-spacing: 0.03em; color: #8fd8c8; }
.sub { margin: 0 0 8pt; font-size: 11pt; font-weight: 600; color: #cdd4e6; }
.text p { margin: 0 0 7pt; font-size: 10.5pt; line-height: 1.42; color: #e2e7f2; }
footer { margin-top: auto; display: flex; align-items: center; gap: 0.2in; border-top: 1px solid #3a4470; padding-top: 0.14in; }
footer img { width: 0.85in; height: 0.85in; background: #fff; padding: 3pt; border-radius: 4pt; }
.site { font-size: 10pt; color: #cdd4e6; line-height: 1.35; }
.site strong { display: block; font-size: 15pt; color: #ffffff; }
.doc { margin-left: auto; text-align: right; font-size: 9.5pt; line-height: 1.4; color: #cdd4e6; }
.doc strong { color: #ffffff; font-size: 10.5pt; }
.credit { margin: 6pt 0 0; font-size: 7.5pt; color: #8f98b3; }
</style></head><body>
<h1>UNDERSTANDING GLUTEUS TENDON<br>TEARS &amp; REPAIR</h1>
<p class="by">${PRACTICE.doctor} &middot; ${PRACTICE.specialty}</p>

<section class="panel">
  ${figure("torn", TORN)}
  <div class="text">
    <h2>THE TORN TENDON</h2>
    <p>The gluteus medius and minimus are muscles on the outside of the hip. They move the leg out to the side and help you stand upright and walk without a limp.</p>
    <p>In a tear, the tendon pulls away from the greater trochanter, often called the "lateral hip bone," and leaves the bone bare. It is sometimes called the rotator cuff tear of the hip.</p>
    <p>A tear can cause lasting pain that feels like trochanteric bursitis. It can also cause weakness and limping.</p>
  </div>
</section>

<section class="panel flip">
  ${figure("repaired", REPAIRED)}
  <div class="text">
    <h2>THE REPAIR</h2>
    <p class="sub">${procedureLabel("standard")}</p>
    <p>A small incision is made on the outer part of your hip. The irritated bursa is removed if present, and a small window is made in the IT band to reach the tendon.</p>
    <p>Small anchors in the bone hold sutures that sew the tendon back down and press it flat onto the bone. This secures the repair and lets the tendon heal.</p>
    <p>This surgery has a high success rate in treating pain, and may restore strength to the gluteus muscle.</p>
  </div>
</section>

<footer>
  <img src="${qr}" alt="">
  <div class="site">Your recovery guide online<strong>${SITE_NAME}</strong>Scan with your phone camera</div>
  <div class="doc"><strong>${PRACTICE.doctor}</strong><br>${PRACTICE.group}<br>Office ${PRACTICE.office.label}</div>
</footer>
<p class="credit">Drawn from Dr. Gombera's 3D hip model. The IT band is hidden to show the tendons. Bone shapes: HuBMAP Visible Human Male (CC BY 4.0).</p>
</body></html>`;

const tmp = mkdtempSync(join(tmpdir(), "poster-"));
const htmlFile = join(tmp, "poster.html");
writeFileSync(htmlFile, html);
const out = process.env.POSTER_OUT ? resolve(root, process.env.POSTER_OUT) : join(root, "docs", "launch", `${DATE}-gluteus-tendon-poster.pdf`);
const print = (file, pdf) =>
  execFileSync(CHROME, ["--headless", "--disable-gpu", ...(process.env.CHROME_FLAGS ?? "").split(" ").filter(Boolean), "--no-pdf-header-footer", `--print-to-pdf=${pdf}`, `file://${file}`], { stdio: "ignore" });
print(htmlFile, out);
console.log("wrote", out);

// Each labeled figure on its own page: 11 in wide art with room for the labels.
if (process.env.LABELED_ART_DIR) {
  const artH = (11 * H) / W;
  for (const [stage, name, list] of [["torn", "torn", TORN], ["repaired", "repaired", REPAIRED]]) {
    const page = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: Inter; src: url(${font}) format("woff2"); font-weight: 100 900; }
@page { size: 13.4in ${(artH + 0.8).toFixed(2)}in; margin: 0; }
html, body { margin: 0; }
body { background: #1d2440; -webkit-print-color-adjust: exact; print-color-adjust: exact; padding: 0.4in 1.2in; }
.fig { position: relative; width: 11in; }
.fig img { display: block; width: 100%; -webkit-mask-image: linear-gradient(to bottom, transparent, #000 6%, #000 90%, transparent); }
.fig svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.fig polyline { fill: none; stroke: #ffffff; stroke-width: ${7 * K}; stroke-linejoin: round; }
.fig circle { fill: #ffffff; }
.fig text { fill: #ffffff; font-family: Inter, sans-serif; font-weight: 600; }
</style></head><body>${figure(stage, list)}</body></html>`;
    const f = join(tmp, `${name}.html`);
    writeFileSync(f, page);
    const pdf = resolve(root, process.env.LABELED_ART_DIR, `${DATE}-gluteus-${name}-art-labeled.pdf`);
    print(f, pdf);
    console.log("wrote", pdf);
  }
}
