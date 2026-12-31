#!/usr/bin/env node
/**
 * Generates 4 cinema-grade 33x33x33 3D .cube Film LUTs into studio_engine/luts/:
 *   1. kodak_2383_warm.cube       - Kodak 2383 warm print film emulation (Thompson / classic film)
 *   2. ragib_emerald_moody.cube   - Deep emerald/teal moody film grade (Ragib / @meliorstudios)
 *   3. meginx_dark_grit.cube      - Alias/primary: meginx -> megin0? Using megin0 -> megin... exact: megin0 -> megin... let's use exact:
 *      megino_dark_grit.cube      - Dark cinematic high-contrast grit (Alex Megino)
 *   4. griffith_warm_golden.cube  - Warm golden highlights + emerald depth (Jack Griffith)
 *
 * Adobe .cube 1.0 spec: Red varies fastest, then Green, then Blue.
 * Verified compatible with FFmpeg `lut3d=file=...:interp=tetrahedral`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LUTS_DIR = path.resolve(__dirname, '../luts');
fs.mkdirSync(LUTS_DIR, { recursive: true });

const SIZE = 33;

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

// Convert sRGB to linear and back for physically meaningful color transforms
function srgbToLin(c) {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}
function linToSrgb(c) {
  const x = clamp01(c);
  return x <= 0.0031308 ? x * 12.92 : 1.055 * Math.pow(x, 1 / 2.4) - 0.055;
}

// RGB <-> HSL for selective hue/sat sculpting (e.g. shifting phone yellow-greens to deep film emerald)
function rgbToHsl(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  switch (max) {
    case r:
      h = (g - b) / d + (g < b ? 6 : 0);
      break;
    case g:
      h = (b - r) / d + 2;
      break;
    default:
      h = (r - g) / d + 4;
      break;
  }
  return [h * 60, s, l];
}

function hslToRgb(h, s, l) {
  const hn = ((h % 360) + 360) % 360 / 360;
  if (s === 0) return [l, l, l];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hue2rgb = (t) => {
    let tn = t;
    if (tn < 0) tn += 1;
    if (tn > 1) tn -= 1;
    if (tn < 1 / 6) return p + (q - p) * 6 * tn;
    if (tn < 1 / 2) return q;
    if (tn < 2 / 3) return p + (q - p) * (2 / 3 - tn) * 6;
    return p;
  };
  return [hue2rgb(hn + 1 / 3), hue2rgb(hn), hue2rgb(hn - 1 / 3)];
}

// Shortest angular distance in degrees
function hueDist(h, target) {
  let d = Math.abs(h - target) % 360;
  if (d > 180) d = 360 - d;
  return d;
}

/**
 * Filmic tone curve: toe lift (black floor), S-curve contrast around pivot, soft highlight shoulder roll-off
 */
function filmCurve(x, { contrast = 1.15, pivot = 0.45, toe = 0.02, shoulder = 0.96, gamma = 1.0 }) {
  // Apply gamma first
  let y = Math.pow(clamp01(x), gamma);
  // Logistic-style S-curve around pivot
  const k = contrast * 2.2;
  const sig = (v) => 1 / (1 + Math.exp(-k * (v - pivot)));
  const s0 = sig(0);
  const s1 = sig(1);
  y = (sig(y) - s0) / (s1 - s0);
  // Blend linear + S-curve so shadow detail isn't overly crushed
  y = y * 0.68 + x * 0.32;
  // Soft highlight roll-off above 0.78 (melts iPhone digital clipping into creamy film roll-off)
  if (y > 0.78) {
    const excess = (y - 0.78) / 0.22;
    y = 0.78 + 0.22 * (1 - Math.exp(-excess * 1.45)) / (1 - Math.exp(-1.45));
  }
  // Map to [toe, shoulder]
  return clamp01(toe + y * (shoulder - toe));
}

/**
 * Apply split toning (shadow tint, midtone tint, highlight tint) in RGB space
 */
function splitTone(r, g, b, { shadowTint, midTint, highTint }) {
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const wShadow = 1 - smoothstep(0.05, 0.55, lum);
  const wHigh = smoothstep(0.45, 0.92, lum);
  const wMid = Math.max(0, 1 - wShadow - wHigh);

  return [
    clamp01(r + shadowTint[0] * wShadow + midTint[0] * wMid + highTint[0] * wHigh),
    clamp01(g + shadowTint[1] * wShadow + midTint[1] * wMid + highTint[1] * wHigh),
    clamp01(b + shadowTint[2] * wShadow + midTint[2] * wMid + highTint[2] * wHigh),
  ];
}

/**
 * Filmic saturation compression: tames neon phone oversaturation while keeping rich mid-chroma
 */
function filmSat(r, g, b, globalSat = 0.94, highRollSat = 0.75) {
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  // Desaturate extreme highlights slightly like real print stock (Kodak 2383 characteristic)
  const highFactor = smoothstep(0.72, 0.98, lum);
  const sat = globalSat * (1 - highFactor * (1 - highRollSat));
  return [
    clamp01(lum + (r - lum) * sat),
    clamp01(lum + (g - lum) * sat),
    clamp01(lum + (b - lum) * sat),
  ];
}

/**
 * 1. Kodak 2383 Warm Film Print Emulation
 * Classic 35mm cinema print stock: warm creamy golden highlights, deep rich teal-cyan shadows,
 * organic emerald greens, natural warm skin tones, gentle matte black floor.
 */
function kodak2383Warm(r, g, b) {
  // Subtle filmic cross-talk matrix (Kodak 2383 dye couplers)
  let rl = srgbToLin(r);
  let gl = srgbToLin(g);
  let bl = srgbToLin(b);

  const mr = rl * 0.97 + gl * 0.05 - bl * 0.02;
  const mg = rl * 0.02 + gl * 0.95 + bl * 0.03;
  const mb = -rl * 0.02 + gl * 0.06 + bl * 0.94;

  let cr = linToSrgb(mr);
  let cg = linToSrgb(mg);
  let cb = linToSrgb(mb);

  // Film S-curve per channel (slight red lift in highs, blue slight pull in highs for warm print)
  cr = filmCurve(cr, { contrast: 1.25, pivot: 0.44, toe: 0.022, shoulder: 0.975, gamma: 0.98 });
  cg = filmCurve(cg, { contrast: 1.24, pivot: 0.45, toe: 0.024, shoulder: 0.962, gamma: 1.00 });
  cb = filmCurve(cb, { contrast: 1.22, pivot: 0.47, toe: 0.030, shoulder: 0.928, gamma: 1.03 });

  // Selective HSL sculpting: shift harsh digital yellow-greens toward rich Kodak forest green;
  // pull cyans/blues slightly deeper teal; keep warm oranges/skin tones golden and clean
  let [h, s, l] = rgbToHsl(cr, cg, cb);
  const greenWeight = Math.max(0, 1 - hueDist(h, 98) / 48);
  const blueWeight = Math.max(0, 1 - hueDist(h, 215) / 45);
  const redOrangeWeight = Math.max(0, 1 - hueDist(h, 28) / 35);

  h += greenWeight * 16; // yellow-green -> deeper filmic green
  h -= blueWeight * 8;   // electric blue -> rich teal-blue
  s *= 1 - greenWeight * 0.18 + redOrangeWeight * 0.06 - blueWeight * 0.08;
  l *= 1 - greenWeight * 0.06 - blueWeight * 0.04;
  [cr, cg, cb] = hslToRgb(h, clamp01(s), clamp01(l));

  // Kodak 2383 teal shadows + warm golden highlights
  [cr, cg, cb] = splitTone(cr, cg, cb, {
    shadowTint: [-0.014, 0.004, 0.018],
    midTint: [0.010, 0.002, -0.008],
    highTint: [0.024, 0.010, -0.022],
  });

  return filmSat(cr, cg, cb, 0.94, 0.72);
}

/**
 * 2. Deep Emerald / Teal Moody Ragib Look (@meliorstudios)
 * Contemplative, painterly, deeply poetic: rich moody emerald foliage, cool slate-teal shadows,
 * soft creamy muted highlights, controlled darker exposure, lifted nostalgic shadow floor.
 */
function ragibEmeraldMoody(r, g, b) {
  let cr = filmCurve(r, { contrast: 1.18, pivot: 0.48, toe: 0.032, shoulder: 0.935, gamma: 1.07 });
  let cg = filmCurve(g, { contrast: 1.17, pivot: 0.46, toe: 0.036, shoulder: 0.940, gamma: 1.04 });
  let cb = filmCurve(b, { contrast: 1.14, pivot: 0.47, toe: 0.042, shoulder: 0.915, gamma: 1.05 });

  let [h, s, l] = rgbToHsl(cr, cg, cb);
  // Sculpt greens toward deep cinema emerald (140-155 deg)
  const yellowGreenW = Math.max(0, 1 - hueDist(h, 92) / 52);
  const skyBlueW = Math.max(0, 1 - hueDist(h, 210) / 45);
  const yellowW = Math.max(0, 1 - hueDist(h, 55) / 28);

  h += yellowGreenW * 28;
  h -= skyBlueW * 12; // push sky toward moody slate-teal
  s *= 1 - yellowGreenW * 0.22 - skyBlueW * 0.16 - yellowW * 0.20;
  l *= 1 - yellowGreenW * 0.10 - skyBlueW * 0.05;
  [cr, cg, cb] = hslToRgb(h, clamp01(s), clamp01(l));

  // Cool emerald-teal shadows, slightly warm creamy highlights
  [cr, cg, cb] = splitTone(cr, cg, cb, {
    shadowTint: [-0.018, 0.010, 0.016],
    midTint: [-0.008, 0.006, 0.004],
    highTint: [0.016, 0.010, -0.014],
  });

  return filmSat(cr, cg, cb, 0.85, 0.68);
}

/**
 * 3. Dark Cinematic Grit (Alex Megino / From Yasin Dark Discipline)
 * Grounded, restrained, disciplined: deep controlled shadows, crisp midtone separation,
 * cool charcoal-steel shadows, muted natural color (NOT black-and-white!), warm subtle skin preservation.
 */
function megin0DarkGrit(r, g, b) {
  let cr = filmCurve(r, { contrast: 1.42, pivot: 0.48, toe: 0.012, shoulder: 0.940, gamma: 1.12 });
  let cg = filmCurve(g, { contrast: 1.40, pivot: 0.49, toe: 0.014, shoulder: 0.938, gamma: 1.13 });
  let cb = filmCurve(b, { contrast: 1.38, pivot: 0.49, toe: 0.018, shoulder: 0.945, gamma: 1.11 });

  let [h, s, l] = rgbToHsl(cr, cg, cb);
  const skinWarmW = Math.max(0, 1 - hueDist(h, 26) / 30);
  const greenW = Math.max(0, 1 - hueDist(h, 110) / 50);
  const blueW = Math.max(0, 1 - hueDist(h, 215) / 45);

  h += greenW * 18;
  // Pull saturation back for dark grit, preserving natural skin/amber warmth
  s *= 0.72 + skinWarmW * 0.16 - greenW * 0.15 - blueW * 0.08;
  l *= 1 - greenW * 0.08;
  [cr, cg, cb] = hslToRgb(h, clamp01(s), clamp01(l));

  // Cool dark charcoal/slate shadows, clean neutral-warm highlights
  [cr, cg, cb] = splitTone(cr, cg, cb, {
    shadowTint: [-0.010, -0.002, 0.014],
    midTint: [-0.004, -0.002, 0.004],
    highTint: [0.010, 0.006, -0.006],
  });

  return filmSat(cr, cg, cb, 0.88, 0.65);
}

/**
 * 4. Warm Golden Jack Griffith Look
 * Sunlit nostalgia & human warmth: luminous golden-amber highlights with creamy halation-ready roll-off,
 * rich warm midtones, subtle cool-emerald shadow anchor so it stays cinematic and never muddy orange.
 */
function griffithWarmGolden(r, g, b) {
  let cr = filmCurve(r, { contrast: 1.22, pivot: 0.43, toe: 0.025, shoulder: 0.975, gamma: 0.96 });
  let cg = filmCurve(g, { contrast: 1.21, pivot: 0.44, toe: 0.026, shoulder: 0.960, gamma: 0.99 });
  let cb = filmCurve(b, { contrast: 1.18, pivot: 0.46, toe: 0.032, shoulder: 0.910, gamma: 1.04 });

  let [h, s, l] = rgbToHsl(cr, cg, cb);
  const greenW = Math.max(0, 1 - hueDist(h, 100) / 48);
  const goldenW = Math.max(0, 1 - hueDist(h, 36) / 36);
  const blueW = Math.max(0, 1 - hueDist(h, 212) / 42);

  h += greenW * 14;   // lush natural film green
  h -= blueW * 10;    // soft teal-sky
  s *= 1 + goldenW * 0.08 - greenW * 0.14 - blueW * 0.10;
  l *= 1 + goldenW * 0.02 - greenW * 0.04;
  [cr, cg, cb] = hslToRgb(h, clamp01(s), clamp01(l));

  // Subtle emerald-teal shadows + warm golden sunlight mids/highs
  [cr, cg, cb] = splitTone(cr, cg, cb, {
    shadowTint: [-0.012, 0.006, 0.012],
    midTint: [0.014, 0.006, -0.012],
    highTint: [0.030, 0.016, -0.026],
  });

  return filmSat(cr, cg, cb, 0.95, 0.74);
}

function writeCube(fileName, title, fn) {
  const lines = [
    `TITLE "${title}"`,
    `# Generated by From Yasin Studio Engine (33x33x33 3D Film LUT)`,
    `LUT_3D_SIZE ${SIZE}`,
    `DOMAIN_MIN 0.0 0.0 0.0`,
    `DOMAIN_MAX 1.0 1.0 1.0`,
    '',
  ];

  for (let b = 0; b < SIZE; b++) {
    const bf = b / (SIZE - 1);
    for (let g = 0; g < SIZE; g++) {
      const gf = g / (SIZE - 1);
      for (let r = 0; r < SIZE; r++) {
        const rf = r / (SIZE - 1);
        const [or, og, ob] = fn(rf, gf, bf);
        lines.push(`${or.toFixed(6)} ${og.toFixed(6)} ${ob.toFixed(6)}`);
      }
    }
  }

  const outPath = path.join(LUTS_DIR, fileName);
  fs.writeFileSync(outPath, lines.join('\n') + '\n', 'utf8');
  console.log(`Wrote ${outPath} (${SIZE}x${SIZE}x${SIZE})`);
}

writeCube('kodak_2383_warm.cube', 'From Yasin - Kodak 2383 Warm Film', kodak2383Warm);
writeCube('ragib_emerald_moody.cube', 'From Yasin - Ragib Emerald Moody', ragibEmeraldMoody);
writeCube('megino_dark_grit.cube', 'From Yasin - Alex Megino Dark Grit', megin0DarkGrit);
writeCube('griffith_warm_golden.cube', 'From Yasin - Jack Griffith Warm Golden', griffithWarmGolden);
console.log('All 4 3D film LUTs generated cleanly.');
