#!/usr/bin/env node
/**
 * prep_clip.mjs — From Yasin Studio Film Preparation & Color Pipeline
 *
 * Prepares any full-res source clip (iPhone 1080p/4K MOV/MP4, HDR or SDR) into
 * a Remotion-ready, 30fps CFR, fast-seeking, film-graded 1080x1920 (or 4:3) master clip:
 *   1. Dynamic per-clip luma analysis (auto exposure/gamma protection so no clip gets crushed or blown out)
 *   2. SDR tone-map safeguard for iPhone Dolby Vision / HLG / PQ HDR clips (zscale/tonemap if needed)
 *   3. 33x33x33 3D .cube Film LUT (tetrahedral interpolation) with adjustable blend strength
 *   4. True optical film halation (warm red-orange glow extracted from bright highlights & blurred)
 *   5. Subtle organic 35mm film grain (temporal + uniform)
 *   6. Aspect framing: 9:16 (1080x1920), 4:3 (1440x1080), or 4:3-in-9:16 (framed cinema window in 1080x1920)
 *   7. Optional smooth slow-motion (--speed 0.75) and audio handling (--mute or keep natural foley)
 *
 * Usage:
 *   node scripts/prep_clip.mjs --in input.mov --out public/clips/shot01.mp4 \
 *     --start 2.5 --duration 4.5 --lut griffith_warm_golden --lut-strength 0.85 \
 *     --halation 0.22 --grain 0.15 --aspect 9:16 --speed 1.0
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LUTS_DIR = path.resolve(__dirname, '../luts');

const LUT_PRESETS = {
  kodak_2383_warm: path.join(LUTS_DIR, 'kodak_2383_warm.cube'),
  ragib_emerald_moody: path.join(LUTS_DIR, 'ragib_emerald_moody.cube'),
  megino_dark_grit: path.join(LUTS_DIR, 'megino_dark_grit.cube'),
  griffith_warm_golden: path.join(LUTS_DIR, 'griffith_warm_golden.cube'),
};

function escapeFilterPath(filePath) {
  // FFmpeg filtergraph escaping on Windows: forward slashes + escaped drive colon
  return path.resolve(filePath).replace(/\\/g, '/').replace(/:/g, '\\:');
}

function probeClip(inputPath) {
  const raw = execFileSync(
    'ffprobe',
    [
      '-v', 'error',
      '-show_streams',
      '-show_format',
      '-of', 'json',
      inputPath,
    ],
    { encoding: 'utf8' }
  );
  const info = JSON.parse(raw);
  const vStream = (info.streams || []).find((s) => s.codec_type === 'video');
  const aStream = (info.streams || []).find((s) => s.codec_type === 'audio');
  if (!vStream) throw new Error(`No video stream found in ${inputPath}`);

  const colorTransfer = (vStream.color_transfer || '').toLowerCase();
  const isPqHdr = colorTransfer.includes('smpte2084'); // PQ HDR10 needs tone mapping
  const isHlgHdr = colorTransfer.includes('arib-std-b67'); // iPhone HLG is natively SDR-compatible

  return {
    width: vStream.width,
    height: vStream.height,
    duration: parseFloat(info.format?.duration || vStream.duration || '0'),
    hasAudio: Boolean(aStream),
    colorTransfer,
    isPqHdr,
    isHlgHdr,
  };
}

/**
 * Measure average luma (YAVG, 0..255) and 90th percentile brightness (YHIGH) on a short sample
 * so we dynamically adapt exposure & gamma per clip instead of slapping a blind filter on it.
 */
function measureClipLuma(inputPath, start = 0, duration = 2, isPqHdr = false) {
  try {
    const sampleDur = Math.min(duration || 2, 1.5);
    const vf = isPqHdr
      ? 'fps=2,scale=240:-2,zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=0.2,zscale=t=bt709:m=bt709:r=tv,format=yuv420p,signalstats,metadata=mode=print:file=-'
      : 'fps=2,scale=240:-2,format=yuv420p,signalstats,metadata=mode=print:file=-';
    const out = execFileSync(
      'ffmpeg',
      [
        '-v', 'info',
        '-ss', String(start),
        '-t', String(sampleDur),
        '-i', inputPath,
        '-vf', vf,
        '-f', 'null',
        '-',
      ],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }
    );

    const yavgs = [...out.matchAll(/lavfi\.signalstats\.YAVG=([0-9.]+)/g)].map((m) =>
      parseFloat(m[1])
    );
    const yhighs = [...out.matchAll(/lavfi\.signalstats\.YHIGH=([0-9.]+)/g)].map((m) =>
      parseFloat(m[1])
    );
    if (yavgs.length === 0) return { yavg: 115, yhigh: 210 };

    const avg = (arr) => arr.reduce((a, b) => a + b, 0) / arr.length;
    return {
      yavg: avg(yavgs),
      yhigh: yhighs.length ? avg(yhighs) : 210,
    };
  } catch {
    return { yavg: 115, yhigh: 210 };
  }
}

export function resolveLutPath(lutArg) {
  if (!lutArg || lutArg === 'none') return null;
  if (LUT_PRESETS[lutArg]) return LUT_PRESETS[lutArg];
  const resolved = path.resolve(lutArg);
  if (!fs.existsSync(resolved)) {
    throw new Error(
      `LUT not found: "${lutArg}". Available presets: ${Object.keys(LUT_PRESETS).join(', ')}`
    );
  }
  return resolved;
}

export function prepClip(options) {
  const {
    input,
    output,
    start = 0,
    duration = null,
    lut = 'kodak_2383_warm',
    lutStrength = 0.85,
    autoExposure = true,
    exposure = 0,
    contrast = 1.0,
    saturation = 1.0,
    halation = 0.24,
    grain = 0.12,
    desharpen = true,
    charcoalOlive = false,
    aspect = '9:16',
    speed = 1.0,
    fps = 30,
    mute = false,
    crf = 16,
  } = options;

  if (!input || !output) {
    throw new Error('prepClip requires `input` and `output` paths.');
  }
  if (!fs.existsSync(input)) {
    throw new Error(`Input clip not found: ${input}`);
  }

  fs.mkdirSync(path.dirname(path.resolve(output)), { recursive: true });

  const meta = probeClip(input);
  const lutPath = resolveLutPath(lut);

  // 1. Dynamic per-clip exposure & gamma calculation
  let autoBrightness = 0;
  let autoGamma = 1.0;
  let lumaReport = null;

  if (autoExposure) {
    lumaReport = measureClipLuma(input, start, duration || 3, meta.isPqHdr);
    // Ideal cinematic target YAVG around 98..120 (grounded, moody, never washed out or crushed)
    if (lumaReport.yavg > 158) {
      // Very bright shot (snow, midday sky) -> gently pull exposure & gamma down to deepen shadows & protect highlights
      autoBrightness = -0.025;
      autoGamma = 0.92;
    } else if (lumaReport.yavg > 136) {
      autoBrightness = -0.015;
      autoGamma = 0.96;
    } else if (lumaReport.yavg < 62) {
      // Very dark night/indoor shot -> protect shadows so LUT doesn't crush them to mud
      autoBrightness = 0.03;
      autoGamma = 1.12;
    } else if (lumaReport.yavg < 82) {
      autoBrightness = 0.015;
      autoGamma = 1.05;
    }
  }

  const finalBrightness = +(autoBrightness + exposure).toFixed(4);
  const finalGamma = +autoGamma.toFixed(4);

  // 2. Build FFmpeg filter_complex graph
  const graph = [];
  const baseChain = [];

  // Speed adjustment (e.g. 0.75x smooth slow-motion)
  if (Math.abs(speed - 1.0) > 0.001) {
    baseChain.push(`setpts=PTS/${speed}`);
  }

  // Constant frame rate for frame-accurate Remotion rendering
  baseChain.push(`fps=${fps}`);

  // Aspect scaling & framing (high-quality Lanczos)
  if (aspect === '9:16') {
    baseChain.push(
      'scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos',
      'crop=1080:1920:(iw-1080)/2:(ih-1920)/2'
    );
  } else if (aspect === '4:3') {
    baseChain.push(
      'scale=1440:1080:force_original_aspect_ratio=increase:flags=lanczos',
      'crop=1440:1080:(iw-1440)/2:(ih-1080)/2'
    );
  } else if (aspect === '4:3-in-9:16') {
    // 4:3 cinema window (1008x756) centered inside 1080x1920 deep matte frame
    baseChain.push(
      'scale=1008:756:force_original_aspect_ratio=increase:flags=lanczos',
      'crop=1008:756:(iw-1008)/2:(ih-756)/2',
      'pad=1080:1920:(ow-iw)/2:(oh-ih)/2:color=#08080a'
    );
  } else if (aspect === '4:5-in-9:16') {
    baseChain.push(
      'scale=1008:1260:force_original_aspect_ratio=increase:flags=lanczos',
      'crop=1008:1260:(iw-1008)/2:(ih-1260)/2',
      'pad=1080:1920:(ow-iw)/2:(oh-ih)/2:color=#08080a'
    );
  } else {
    throw new Error(`Unsupported aspect "${aspect}". Use 9:16, 4:3, 4:3-in-9:16, or 4:5-in-9:16.`);
  }

  // PQ HDR10 -> SDR tone mapping (note: iPhone HLG arib-std-b67 is natively SDR-compatible and preserves richer color without Hable washout)
  if (meta.isPqHdr) {
    baseChain.push(
      'zscale=t=linear:npl=100',
      'format=gbrpf32le',
      'zscale=p=bt709',
      'tonemap=tonemap=hable:desat=0.15',
      'zscale=t=bt709:m=bt709:r=tv',
      'format=rgb24'
    );
  } else {
    baseChain.push('format=rgb24');
  }

  // Pre-LUT iPhone optical de-sharpen (Ragib CeQgNMoP-uY: kills crunchy smartphone edge sharpening BEFORE color grade)
  if (desharpen) {
    baseChain.push('gblur=sigma=0.45:steps=1');
  }

  // Dynamic per-clip exposure / gamma / contrast / saturation normalization
  const effectiveSat = charcoalOlive ? Math.min(saturation, 0.48) : saturation;
  if (
    Math.abs(finalBrightness) > 0.001 ||
    Math.abs(finalGamma - 1.0) > 0.001 ||
    Math.abs(contrast - 1.0) > 0.001 ||
    Math.abs(effectiveSat - 1.0) > 0.001
  ) {
    baseChain.push(
      `eq=brightness=${finalBrightness}:gamma=${finalGamma}:contrast=${contrast}:saturation=${effectiveSat}`
    );
  }

  graph.push(`[0:v]${baseChain.join(',')}[vbase]`);
  let currentLabel = 'vbase';

  // 3. 3D .cube LUT with adjustable blend strength (0..1)
  if (lutPath && lutStrength > 0.01) {
    const escapedLut = escapeFilterPath(lutPath);
    if (lutStrength >= 0.99) {
      graph.push(`[${currentLabel}]lut3d=file='${escapedLut}':interp=tetrahedral[vlut]`);
    } else {
      const s = Math.max(0, Math.min(1, lutStrength)).toFixed(3);
      const inv = (1 - Math.max(0, Math.min(1, lutStrength))).toFixed(3);
      graph.push(
        `[${currentLabel}]split=2[vlut_orig][vlut_in]`,
        `[vlut_in]lut3d=file='${escapedLut}':interp=tetrahedral[vlut_graded]`,
        `[vlut_graded][vlut_orig]mix=inputs=2:weights='${s} ${inv}'[vlut]`
      );
    }
    currentLabel = 'vlut';
  }

  // 4. Optical 35mm Film Halation (Alex Ray 61a6gv_VhuM: highlights >0.72 -> pure red-orange R=1.0 G=0.18 B=0 -> soft blur -> screen)
  if (halation > 0.01) {
    const halOp = Math.min(0.40, Math.max(0.12, halation)).toFixed(3);
    graph.push(
      `[${currentLabel}]split=2[vhal_base][vhal_src]`,
      `[vhal_src]scale=iw/2:ih/2:flags=bilinear,curves=all='0/0 0.72/0 0.88/0.55 1/1',colorchannelmixer=rr=1.0:rg=0:rb=0:gr=0.18:gg=0:gb=0:br=0:bg=0:bb=0,gblur=sigma=8:steps=2,scale=iw*2:ih*2:flags=bilinear[vhal_glow]`,
      `[vhal_base][vhal_glow]blend=all_mode=screen:all_opacity=${halOp}[vhal]`
    );
    currentLabel = 'vhal';
  }

  // 5. Organic 35mm film grain + final yuv420p conversion
  const tailFilters = [];
  if (grain > 0.01) {
    // Subtle organic luma-heavy film grain (alls 2..14)
    const noiseStrength = Math.max(1, Math.round(grain * 24));
    tailFilters.push(`noise=c0s=${noiseStrength}:c1s=${Math.max(1, Math.round(noiseStrength * 0.35))}:c2s=${Math.max(1, Math.round(noiseStrength * 0.35))}:allf=t+u`);
  }
  tailFilters.push('format=yuv420p', 'setsar=1');
  graph.push(`[${currentLabel}]${tailFilters.join(',')}[vout]`);

  // Build ffmpeg args
  const args = ['-y', '-hide_banner', '-loglevel', 'warning'];
  if (start > 0) {
    args.push('-ss', String(start));
  }
  args.push('-i', input);
  if (duration !== null && duration > 0) {
    // If slow-mo, output duration = source duration / speed, so -t applies to output after filter
    args.push('-t', String(duration));
  }

  args.push('-filter_complex', graph.join(';'), '-map', '[vout]');

  // Audio handling
  const keepAudio = !mute && meta.hasAudio;
  if (keepAudio) {
    args.push('-map', '0:a:0');
    if (Math.abs(speed - 1.0) > 0.001 && speed >= 0.5 && speed <= 2.0) {
      args.push('-af', `atempo=${speed}`);
    }
    args.push('-c:a', 'aac', '-ac', '2', '-b:a', '192k', '-ar', '48000');
  } else {
    args.push('-an');
  }

  // Fast-seeking Remotion-optimized H.264 output
  args.push(
    '-c:v', 'libx264',
    '-preset', 'medium',
    '-crf', String(crf),
    '-g', '15',
    '-keyint_min', '15',
    '-pix_fmt', 'yuv420p',
    '-color_primaries', 'bt709',
    '-color_trc', 'bt709',
    '-colorspace', 'bt709',
    '-movflags', '+faststart',
    output
  );

  execFileSync('ffmpeg', args, { stdio: 'inherit' });

  return {
    output: path.resolve(output),
    meta,
    lumaReport,
    appliedExposure: { brightness: finalBrightness, gamma: finalGamma },
    lut: lutPath ? path.basename(lutPath) : 'none',
    lutStrength,
    halation,
    grain,
    desharpen,
    charcoalOlive,
    aspect,
  };
}

// CLI entrypoint
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const argv = process.argv.slice(2);
  const getArg = (flag, fallback = null) => {
    const idx = argv.indexOf(flag);
    if (idx === -1 || idx + 1 >= argv.length) return fallback;
    return argv[idx + 1];
  };
  const hasFlag = (flag) => argv.includes(flag);

  if (hasFlag('--help') || argv.length === 0) {
    console.log(`
From Yasin Studio — prep_clip.mjs
Usage:
  node scripts/prep_clip.mjs --in <src> --out <dst> [options]

Options:
  --start <sec>          Trim start seconds (default: 0)
  --duration <sec>       Output clip duration in seconds
  --lut <preset|path>    kodak_2383_warm | ragib_emerald_moody | meginx/megino_dark_grit | griffith_warm_golden | none
  --lut-strength <0..1>  LUT blend strength (default: 0.85)
  --no-auto-exposure     Disable dynamic per-clip luma analysis
  --exposure <float>     Manual brightness nudge (-0.2..0.2, default: 0)
  --contrast <float>     Manual contrast multiplier (default: 1.0)
  --saturation <float>   Manual saturation multiplier (default: 1.0)
  --halation <0..1>      35mm red-orange highlight halation opacity (default: 0.24)
  --grain <0..1>         Organic film grain strength (default: 0.12)
  --no-desharpen         Disable pre-LUT iPhone optical de-sharpen (sigma=0.45)
  --charcoal-olive       Grounded muted charcoal-olive contrast (sat=0.48, never stark B&W)
  --aspect <mode>        9:16 | 4:3 | 4:3-in-9:16 | 4:5-in-9:16 (default: 9:16)
  --speed <float>        Playback speed e.g. 0.75 for slow-mo (default: 1.0)
  --fps <int>            Output CFR fps (default: 30)
  --mute                 Strip audio track
  --crf <int>            H.264 quality CRF (default: 16)
`);
    process.exit(0);
  }

  const res = prepClip({
    input: getArg('--in'),
    output: getArg('--out'),
    start: parseFloat(getArg('--start', '0')),
    duration: getArg('--duration') ? parseFloat(getArg('--duration')) : null,
    lut: getArg('--lut', 'kodak_2383_warm'),
    lutStrength: parseFloat(getArg('--lut-strength', '0.85')),
    autoExposure: !hasFlag('--no-auto-exposure'),
    exposure: parseFloat(getArg('--exposure', '0')),
    contrast: parseFloat(getArg('--contrast', '1.0')),
    saturation: parseFloat(getArg('--saturation', '1.0')),
    halation: parseFloat(getArg('--halation', '0.24')),
    grain: parseFloat(getArg('--grain', '0.12')),
    desharpen: !hasFlag('--no-desharpen'),
    charcoalOlive: hasFlag('--charcoal-olive'),
    aspect: getArg('--aspect', '9:16'),
    speed: parseFloat(getArg('--speed', '1.0')),
    fps: parseInt(getArg('--fps', '30'), 10),
    mute: hasFlag('--mute'),
    crf: parseInt(getArg('--crf', '16'), 10),
  });

  console.log('Prepared clip:', JSON.stringify(res, null, 2));
}
