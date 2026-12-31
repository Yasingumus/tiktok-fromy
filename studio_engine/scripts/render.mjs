#!/usr/bin/env node
/**
 * render.mjs — From Yasin Studio JSON-Driven Remotion Renderer
 *
 * Renders any of the 4 studio compositions directly from a JSON spec file:
 *   - JackGriffithEssay
 *   - RagibPoeticFilm
 *   - ThompsonKineticTravel
 *   - DarkDisciplineReel
 *
 * Automatically serves any absolute or spec-relative local media files (videos,
 * music, voiceovers, foley) via an ephemeral localhost HTTP Range server so
 * editors can reference files anywhere in the workspace without copying them.
 *
 * Usage:
 *   node scripts/render.mjs --spec path/to/spec.json --out path/to/output.mp4 [--composition JackGriffithEssay] [--crf 16] [--concurrency 4]
 *   node scripts/render.mjs --spec path/to/spec.json --still-frame 65 --still-out frame.png
 */
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import { prepAudio } from './prep_audio.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENGINE_ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ENGINE_ROOT, 'public');
const ENTRY_POINT = path.join(ENGINE_ROOT, 'src', 'index.ts');

const MIME_TYPES = {
  '.mp4': 'video/mp4',
  '.mov': 'video/quicktime',
  '.webm': 'video/webm',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.m4a': 'audio/mp4',
  '.aac': 'audio/aac',
  '.ogg': 'audio/ogg',
  '.flac': 'audio/flac',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
};

/**
 * Starts a local HTTP server with full byte-range support (206 Partial Content)
 * for any external local media files referenced by the JSON spec.
 */
async function startMediaServer(fileMap) {
  const server = http.createServer((req, res) => {
    const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
    const match = reqUrl.pathname.match(/^\/media\/(\d+)\//);
    if (!match) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const id = match[1];
    const filePath = fileMap.get(id);
    if (!filePath || !fs.existsSync(filePath)) {
      res.writeHead(404);
      res.end('Media not found');
      return;
    }

    const stat = fs.statSync(filePath);
    const total = stat.size;
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Content-Type', contentType);

    const range = req.headers.range;
    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : total - 1;
      if (Number.isNaN(start) || start >= total || end >= total) {
        res.writeHead(416, { 'Content-Range': `bytes */${total}` });
        res.end();
        return;
      }
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${total}`,
        'Content-Length': end - start + 1,
      });
      fs.createReadStream(filePath, { start, end }).pipe(res);
    } else {
      res.writeHead(200, { 'Content-Length': total });
      fs.createReadStream(filePath).pipe(res);
    }
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  return { server, port: addr.port };
}

/**
 * Recursively traverses a spec object and registers any external local file paths
 * in `src` fields so they are served cleanly over localhost.
 */
function collectAndRewriteMedia(obj, specDir, fileMap, port, tempDir) {
  if (Array.isArray(obj)) {
    return obj.map((item) => collectAndRewriteMedia(item, specDir, fileMap, port, tempDir));
  }
  if (obj && typeof obj === 'object') {
    const out = {};
    // Detect audio track options that request automatic FFmpeg vocal pocket EQ or stereo foley pan
    const needsPocketEq = obj.vocalPocketEq === true;
    const needsPan = typeof obj.pan === 'number' && Math.abs(obj.pan) > 0.005;

    for (const [k, v] of Object.entries(obj)) {
      if (k === 'src' && typeof v === 'string' && !/^https?:\/\//i.test(v) && !v.startsWith('data:')) {
        const inPublic = path.join(PUBLIC_DIR, v.replace(/^\/+/, ''));
        let resolved = fs.existsSync(inPublic)
          ? inPublic
          : path.isAbsolute(v)
            ? v
            : path.resolve(specDir, v);

        if (!fs.existsSync(resolved)) {
          throw new Error(`Media file referenced in spec not found: "${v}" (resolved: ${resolved})`);
        }

        // Automatically run Herman Huang vocal pocket EQ or stereo foley panning into a temp WAV!
        if (needsPocketEq || needsPan) {
          const procPath = path.join(tempDir, `audio_${fileMap.size}.wav`);
          prepAudio({
            mode: needsPocketEq ? 'music-pocket' : 'foley',
            input: resolved,
            output: procPath,
            pan: needsPan ? obj.pan : 0,
          });
          resolved = procPath;
          const id = String(fileMap.size);
          fileMap.set(id, resolved);
          out[k] = `http://127.0.0.1:${port}/media/${id}/${encodeURIComponent(path.basename(resolved))}`;
        } else if (fs.existsSync(inPublic)) {
          out[k] = v;
        } else {
          const id = String(fileMap.size);
          fileMap.set(id, resolved);
          const safeName = encodeURIComponent(path.basename(resolved));
          out[k] = `http://127.0.0.1:${port}/media/${id}/${safeName}`;
        }
      } else {
        out[k] = collectAndRewriteMedia(v, specDir, fileMap, port, tempDir);
      }
    }
    return out;
  }
  return obj;
}

function parseArgs(argv) {
  const get = (flag, fallback = null) => {
    const i = argv.indexOf(flag);
    return i !== -1 && i + 1 < argv.length ? argv[i + 1] : fallback;
  };
  return {
    spec: get('--spec'),
    composition: get('--composition'),
    out: get('--out'),
    stillFrame: get('--still-frame') !== null ? parseInt(get('--still-frame'), 10) : null,
    stillOut: get('--still-out'),
    crf: parseInt(get('--crf', '16'), 10),
    concurrency: parseInt(get('--concurrency', String(Math.min(4, Math.max(2, os.cpus().length - 1)))), 10),
    help: argv.includes('--help') || argv.length === 0,
  };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || !args.spec) {
    console.log(`
From Yasin Studio — render.mjs
Usage:
  node scripts/render.mjs --spec <spec.json> --out <output.mp4> [--composition <id>] [--crf 16] [--concurrency 4]
  node scripts/render.mjs --spec <spec.json> --still-frame <frameNum> --still-out <frame.png> [--composition <id>]

Compositions:
  JackGriffithEssay | RagibPoeticFilm | ThompsonKineticTravel | DarkDisciplineReel
`);
    process.exit(args.help ? 0 : 1);
  }

  const specPath = path.resolve(args.spec);
  if (!fs.existsSync(specPath)) {
    throw new Error(`Spec file not found: ${specPath}`);
  }
  const rawSpec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
  const compositionId = args.composition || rawSpec.composition;
  if (!compositionId) {
    throw new Error('Specify --composition <id> or set "composition" in the spec JSON.');
  }

  const fileMap = new Map();
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'from-yasin-render-'));
  const { server, port } = await startMediaServer(fileMap);

  try {
    const inputProps = collectAndRewriteMedia(rawSpec, path.dirname(specPath), fileMap, port, tempDir);
    delete inputProps.composition;

    console.log(`[render] Bundling studio_engine (${compositionId})...`);
    const serveUrl = await bundle({
      entryPoint: ENTRY_POINT,
      publicDir: PUBLIC_DIR,
    });

    const composition = await selectComposition({
      serveUrl,
      id: compositionId,
      inputProps,
    });

    console.log(
      `[render] Composition "${composition.id}": ${composition.width}x${composition.height} @ ${composition.fps}fps, ${composition.durationInFrames} frames (${(
        composition.durationInFrames / composition.fps
      ).toFixed(2)}s)`
    );

    if (args.stillFrame !== null && args.stillOut) {
      const stillPath = path.resolve(args.stillOut);
      fs.mkdirSync(path.dirname(stillPath), { recursive: true });
      await renderStill({
        composition,
        serveUrl,
        output: stillPath,
        frame: args.stillFrame,
        inputProps,
        imageFormat: 'png',
      });
      console.log(`[render] Saved still frame ${args.stillFrame} -> ${stillPath}`);
    }

    if (args.out) {
      const outPath = path.resolve(args.out);
      fs.mkdirSync(path.dirname(outPath), { recursive: true });

      let lastPct = -1;
      await renderMedia({
        composition,
        serveUrl,
        codec: 'h264',
        pixelFormat: 'yuv420p',
        crf: args.crf,
        audioBitrate: '256k',
        concurrency: args.concurrency,
        outputLocation: outPath,
        inputProps,
        onProgress: ({ progress }) => {
          const pct = Math.floor(progress * 100);
          if (pct >= lastPct + 10 || pct === 100) {
            lastPct = pct;
            console.log(`[render] Progress: ${pct}%`);
          }
        },
      });
      console.log(`[render] Done! Output: ${outPath}`);
    }
  } finally {
    server.close();
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error('[render] Error:', err);
  process.exit(1);
});
