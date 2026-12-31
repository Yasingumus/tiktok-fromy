#!/usr/bin/env node
/**
 * prep_audio.mjs — From Yasin Studio Audio Mastering & Vocal Pocket EQ Pipeline
 *
 * Implements Herman Huang (tzfzkTAQsnE) & Ragib / Koray22 sound design craft:
 *   - music-pocket: Carves vocal pocket EQ (1.8kHz -4.5dB Q=0.9, 3.2kHz -2.5dB Q=1.4)
 *                   on music stems so Yasin's voice slices cleanly through WITHOUT killing bass/warmth.
 *   - voiceover:    Intimate older-brother close-mic VO chain (highpass 85Hz, warm 220Hz +1.8dB,
 *                   clarity 3.2kHz +1.5dB, gentle 2.8:1 compression, -14 LUFS loudnorm).
 *   - foley:        Stereo-pans ambient foley (±15-20% around centered VO) with smooth J/L-cut fades.
 *
 * Usage:
 *   node scripts/prep_audio.mjs --mode music-pocket --in music.mp3 --out music_pocket.wav
 *   node scripts/prep_audio.mjs --mode voiceover --in raw_vo.mp3 --out vo_master.wav
 *   node scripts/prep_audio.mjs --mode foley --in wind.mp3 --out wind_wide.wav --pan -0.18 --fade-in 0.35 --fade-out 0.45
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export function prepAudio(options) {
  const {
    mode,
    input,
    output,
    pan = 0, // -0.25 (left) .. +0.25 (right)
    fadeInSec = 0,
    fadeOutSec = 0,
    durationSec = null,
    startSec = 0,
  } = options;

  if (!input || !output || !mode) {
    throw new Error('prepAudio requires `mode`, `input`, and `output`.');
  }
  if (!fs.existsSync(input)) {
    throw new Error(`Input audio not found: ${input}`);
  }
  fs.mkdirSync(path.dirname(path.resolve(output)), { recursive: true });

  const filters = [];

  if (mode === 'music-pocket') {
    // Herman Huang vocal pocket carving: preserves sub-bass (<180Hz) & sparkle (>6kHz)
    filters.push(
      'equalizer=f=1800:width_type=q:width=0.9:g=-4.5',
      'equalizer=f=3200:width_type=q:width=1.4:g=-2.5'
    );
  } else if (mode === 'voiceover') {
    // Intimate older-brother close-mic presence
    filters.push(
      'highpass=f=85',
      'equalizer=f=220:width_type=q:width=1.2:g=1.8',
      'equalizer=f=3200:width_type=q:width=1.1:g=1.5',
      'acompressor=threshold=-18dB:ratio=2.8:attack=12:release=140:makeup=2',
      'loudnorm=I=-14:TP=-1.5:LRA=7'
    );
  } else if (mode === 'foley') {
    // Subtle stereo panning so foley wraps wide around centered mono voiceover
    const clampedPan = Math.max(-0.35, Math.min(0.35, pan));
    const leftGain = (1 - clampedPan).toFixed(3);
    const rightGain = (1 + clampedPan).toFixed(3);
    filters.push(`pan=stereo|c0=${leftGain}*c0|c1=${rightGain}*c1`);
  } else {
    throw new Error(`Unknown mode "${mode}". Use music-pocket, voiceover, or foley.`);
  }

  if (fadeInSec > 0.01) {
    filters.push(`afade=t=in:st=0:d=${fadeInSec}`);
  }
  if (fadeOutSec > 0.01 && durationSec && durationSec > fadeOutSec) {
    filters.push(`afade=t=out:st=${(durationSec - fadeOutSec).toFixed(3)}:d=${fadeOutSec}`);
  }

  const args = ['-y', '-hide_banner', '-loglevel', 'warning'];
  if (startSec > 0) args.push('-ss', String(startSec));
  args.push('-i', input);
  if (durationSec && durationSec > 0) args.push('-t', String(durationSec));
  args.push('-af', filters.join(','), '-ar', '48000', '-ac', '2', output);

  execFileSync('ffmpeg', args, { stdio: 'inherit' });
  return path.resolve(output);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const argv = process.argv.slice(2);
  const get = (f, fb = null) => {
    const i = argv.indexOf(f);
    return i !== -1 && i + 1 < argv.length ? argv[i + 1] : fb;
  };
  if (argv.includes('--help') || argv.length === 0) {
    console.log(`
From Yasin Studio — prep_audio.mjs
Usage:
  node scripts/prep_audio.mjs --mode <music-pocket|voiceover|foley> --in <src> --out <dst> [options]

Options:
  --pan <-0.35..0.35>   Stereo pan for foley (e.g. -0.18 left, +0.18 right)
  --start <sec>         Trim start seconds
  --duration <sec>      Trim duration seconds
  --fade-in <sec>       Smooth J-cut fade-in duration
  --fade-out <sec>      Smooth L-cut fade-out duration
`);
    process.exit(0);
  }

  const out = prepAudio({
    mode: get('--mode'),
    input: get('--in'),
    output: get('--out'),
    pan: parseFloat(get('--pan', '0')),
    startSec: parseFloat(get('--start', '0')),
    durationSec: get('--duration') ? parseFloat(get('--duration')) : null,
    fadeInSec: parseFloat(get('--fade-in', '0')),
    fadeOutSec: parseFloat(get('--fade-out', '0')),
  });
  console.log('Mastered audio:', out);
}
