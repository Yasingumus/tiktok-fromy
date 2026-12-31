#!/usr/bin/env node
/**
 * Downloads high-craft local WOFF2 fonts from Google Fonts into public/fonts/
 * and writes public/fonts/manifest.json so Remotion loads them 100% offline
 * and deterministically via FontFace + staticFile().
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FONTS_DIR = path.resolve(__dirname, '../public/fonts');

fs.mkdirSync(FONTS_DIR, { recursive: true });

// Modern Chrome UA so Google Fonts CSS2 returns crisp Latin woff2 subsets
const CHROME_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const FONT_REQUESTS = [
  // Heavy tight-tracked grotesque sans (Jack Griffith & modern editorial)
  {
    family: 'Inter',
    cssUrl:
      'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap',
  },
  {
    family: 'Plus Jakarta Sans',
    cssUrl:
      'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;700;800&display=swap',
  },
  {
    family: 'Syne',
    cssUrl:
      'https://fonts.googleapis.com/css2?family=Syne:wght@700;800&display=swap',
  },
  {
    family: 'Oswald',
    cssUrl:
      'https://fonts.googleapis.com/css2?family=Oswald:wght@500;600;700&display=swap',
  },
  // Editorial timeless serif (Yasin's favorite Bold Serif + Koray22)
  {
    family: 'Playfair Display',
    cssUrl:
      'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;0,700;0,800;1,400;1,600;1,700&display=swap',
  },
  {
    family: 'Instrument Serif',
    cssUrl:
      'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap',
  },
  {
    family: 'Cormorant Garamond',
    cssUrl:
      'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&display=swap',
  },
  // Clean humanist sans (Ragib minimal subtitles)
  {
    family: 'DM Sans',
    cssUrl:
      'https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,700;1,9..40,400&display=swap',
  },
];

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

async function fetchText(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': CHROME_UA },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching ${url}`);
  }
  return res.text();
}

async function downloadBinary(url, outPath) {
  const res = await fetch(url, {
    headers: { 'User-Agent': CHROME_UA },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} downloading ${url}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(outPath, buf);
  return buf.length;
}

/**
 * Parse Google Fonts CSS2 @font-face blocks and extract latin (and latin-ext) faces.
 */
function parseFontFaces(css) {
  const blocks = [];
  const regex = /(\/\*\s*([^*]+?)\s*\*\/\s*)?@font-face\s*\{([^}]+)\}/g;
  let match;
  while ((match = regex.exec(css)) !== null) {
    const subset = (match[2] || '').trim().toLowerCase();
    const body = match[3];
    const familyMatch = body.match(/font-family:\s*['"]?([^;'"]+)['"]?;/);
    const styleMatch = body.match(/font-style:\s*([^;]+);/);
    const weightMatch = body.match(/font-weight:\s*([^;]+);/);
    const urlMatch = body.match(/url\(([^)]+\.woff2)\)/);
    const unicodeRangeMatch = body.match(/unicode-range:\s*([^;]+);/);

    if (!familyMatch || !urlMatch) continue;
    // Keep only latin and latin-ext (covers English, French accents, punctuation)
    if (subset && subset !== 'latin' && subset !== 'latin-ext') continue;

    blocks.push({
      subset: subset || 'latin',
      family: familyMatch[1].trim(),
      style: (styleMatch ? styleMatch[1].trim() : 'normal'),
      weight: (weightMatch ? weightMatch[1].trim() : '400'),
      url: urlMatch[1].replace(/['"]/g, '').trim(),
      unicodeRange: unicodeRangeMatch ? unicodeRangeMatch[1].trim() : undefined,
    });
  }
  return blocks;
}

async function main() {
  const manifest = [];
  let totalBytes = 0;

  for (const req of FONT_REQUESTS) {
    console.log(`Fetching CSS for ${req.family}...`);
    const css = await fetchText(req.cssUrl);
    const faces = parseFontFaces(css);
    if (faces.length === 0) {
      throw new Error(`No latin/latin-ext woff2 faces found for ${req.family}`);
    }

    for (const face of faces) {
      const weightSlug = face.weight.replace(/\s+/g, '-');
      const fileName = `${slugify(face.family)}-${weightSlug}-${face.style}-${face.subset}.woff2`;
      const outPath = path.join(FONTS_DIR, fileName);
      const bytes = await downloadBinary(face.url, outPath);
      totalBytes += bytes;
      manifest.push({
        family: face.family,
        weight: face.weight,
        style: face.style,
        subset: face.subset,
        file: `fonts/${fileName}`,
        unicodeRange: face.unicodeRange,
      });
    }
    console.log(`  -> Downloaded ${faces.length} faces for ${req.family}`);
  }

  const manifestPath = path.join(FONTS_DIR, 'manifest.json');
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  console.log(
    `\nDone! Downloaded ${manifest.length} font files (${(totalBytes / 1024).toFixed(1)} KB) to ${FONTS_DIR}`
  );
}

main().catch((err) => {
  console.error('Font download failed:', err);
  process.exit(1);
});
