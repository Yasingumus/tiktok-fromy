import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const V2 = 'C:\\Users\\aorus\\.gemini\\antigravity\\scratch\\from-yasin-studio\\02_projects\\v2_rebuild';
const POOL = 'C:\\Users\\aorus\\.gemini\\antigravity\\scratch\\from-yasin-studio\\01_footage_index\\master_pool';
const SQ = path.join(V2, 'square_master');
const OUT = path.join(V2, 'resolve_handoff');

const RAW_DIR = path.join(OUT, 'media', 'raw_clips');
const GRADED_DIR = path.join(OUT, 'media', 'graded_clean_clips');
const AUDIO_DIR = path.join(OUT, 'media', 'audio_stems');
const CAP_DIR = path.join(OUT, 'captions');

for (const d of [RAW_DIR, GRADED_DIR, AUDIO_DIR, CAP_DIR]) fs.mkdirSync(d, { recursive: true });

const toFileUri = (p) => 'file:///' + path.resolve(p).replace(/\\/g, '/').replace(/ /g, '%20');

function probe(filePath) {
  const out = execFileSync('ffprobe', [
    '-v', 'error',
    '-show_entries', 'stream=codec_type,codec_name,width,height,pix_fmt,r_frame_rate,sample_rate,channels:format=duration',
    '-of', 'json',
    filePath
  ], { encoding: 'utf8' });
  return JSON.parse(out);
}

// ---------------------------------------------------------------------------
// 1. COPY 6 FULL-RES RAW ORIGINALS (NEVER TOUCH ORIGINALS)
// ---------------------------------------------------------------------------
console.log('=== 1. Copying 6 full-res raw clips ===');
const rawSources = [
  { name: '01_MP_04_mountain_valley_grass.mov', src: path.join(POOL, 'MP_04_mountain_valley_grass.mov'), inSec: 0.20, durSec: 4.90 },
  { name: '02_MP_01_swiss_alps_golden.mov', src: path.join(POOL, 'MP_01_swiss_alps_golden.mov'), inSec: 3.20, durSec: 3.70 },
  { name: '03_MP_05_nara_park_deer.mov', src: path.join(POOL, 'MP_05_nara_park_deer.mov'), inSec: 0.30, durSec: 3.60 },
  { name: '04_IMG_6797_rome_half_face.mov', src: path.join(SQ, 'raw', 'IMG_6797.MOV'), inSec: 3.80, durSec: 4.00 },
  { name: '05_MP_18_japan_lantern_street_quiet.mov', src: path.join(POOL, 'MP_18_japan_lantern_street_quiet.mov'), inSec: 0.30, durSec: 3.60 },
  { name: '06_IMG_0189_MP_23_tokyo_hug.mov', src: path.join(POOL, 'MP_23_tokyo_farewell_hug_night.mov'), inSec: 4.45, durSec: 4.50, speed: 0.85 }
];

const rawClipsMeta = [];
for (const r of rawSources) {
  const dst = path.join(RAW_DIR, r.name);
  fs.copyFileSync(r.src, dst);
  const info = probe(dst);
  const vStream = info.streams.find((s) => s.codec_type === 'video');
  const [num, den] = vStream.r_frame_rate.split('/').map(Number);
  const fps = +(num / (den || 1)).toFixed(3);
  const totalDur = parseFloat(info.format.duration);
  rawClipsMeta.push({ ...r, dst, fps, totalDur });
  console.log(`  Copied ${r.name} (${vStream.width}x${vStream.height} @ ${fps}fps, ${totalDur.toFixed(2)}s)`);
}

// ---------------------------------------------------------------------------
// 2. COPY 6 TEXT-FREE GRADED 1080x1080 @ 30fps CLIPS
// ---------------------------------------------------------------------------
console.log('=== 2. Copying 6 text-free graded 1080x1080 clips ===');
const gradedSources = [
  { name: '01_shot1_valley_1080sq.mp4', src: path.join(SQ, 'prepped', 'shot1_valley.mp4'), frames: 147 },
  { name: '02_shot2_lake_1080sq.mp4', src: path.join(SQ, 'prepped', 'shot2_lake.mp4'), frames: 111 },
  { name: '03_shot3_deer_1080sq.mp4', src: path.join(SQ, 'prepped', 'shot3_deer.mp4'), frames: 108 },
  { name: '04_shot4_img6797_1080sq.mp4', src: path.join(SQ, 'prepped', 'shot4_img6797.mp4'), frames: 120 },
  { name: '05_shot5_lantern_1080sq.mp4', src: path.join(SQ, 'prepped', 'shot5_lantern.mp4'), frames: 108 },
  { name: '06_shot6_hug_mp23_1080sq.mp4', src: path.join(SQ, 'prepped', 'shot6_hug_mp23.mp4'), frames: 135 }
];

const gradedClipsMeta = [];
for (const g of gradedSources) {
  const dst = path.join(GRADED_DIR, g.name);
  fs.copyFileSync(g.src, dst);
  gradedClipsMeta.push({ ...g, dst });
  console.log(`  Copied ${g.name} (${g.frames} frames @ 30fps)`);
}

// ---------------------------------------------------------------------------
// 3. BUILD 3 ALIGNED 48kHz STEREO WAV STEMS (24.30s = 729 frames @ 30fps)
// ---------------------------------------------------------------------------
console.log('=== 3. Building 3 aligned 48kHz WAV audio stems ===');
const a1Vo = path.join(AUDIO_DIR, 'A1_voiceover.wav');
const a2Music = path.join(AUDIO_DIR, 'A2_music_men_i_trust.wav');
const a3Type = path.join(AUDIO_DIR, 'A3_typewriter_clicks.wav');

// A1: Mastered voiceover padded/trimmed cleanly to 24.30s
execFileSync('ffmpeg', [
  '-y', '-hide_banner', '-loglevel', 'warning',
  '-i', path.join(V2, 'final_master', 'audio', 'vo_master.wav'),
  '-af', 'apad=whole_dur=24.30,atrim=0:24.30,afade=t=out:st=24.05:d=0.25',
  '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s24le',
  a1Vo
]);

// A2: Clean full-range un-ducked Men I Trust starting cleanly at 0:04.90 (so Resolve can mix/EQ freely!)
const musicSrc = path.join(V2, 'music_options', 'music_1_men_i_trust_show_me_how_inst.mp3');
const a2Filter = 'anullsrc=r=48000:cl=stereo:d=4.90[sil];[0:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=start=0.45:duration=19.40,asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.10,afade=t=out:st=19.05:d=0.35[mus];[sil][mus]concat=n=2:v=0:a=1[out]';
execFileSync('ffmpeg', [
  '-y', '-hide_banner', '-loglevel', 'warning',
  '-i', musicSrc,
  '-filter_complex', a2Filter,
  '-map', '[out]', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s24le',
  a2Music
]);

// A3: 14 word-synced typewriter clicks aligned on a 24.30s WAV stem
execFileSync('ffmpeg', [
  '-y', '-hide_banner', '-loglevel', 'warning',
  '-i', path.join(SQ, 'audio', 'typewriter_stem.wav'),
  '-af', 'apad=whole_dur=24.30,atrim=0:24.30',
  '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s24le',
  a3Type
]);
console.log('  Built A1_voiceover.wav, A2_music_men_i_trust.wav, A3_typewriter_clicks.wav (all 48kHz 24-bit stereo, 24.30s)');

// ---------------------------------------------------------------------------
// 4. RENDER TRANSPARENT ALPHA-CHANNEL ACT 1 POSTER OVERLAY (ProRes 4444, 4.90s)
// ---------------------------------------------------------------------------
console.log('=== 4. Rendering transparent alpha-channel Act 1 poster overlay (ProRes 4444) ===');
const words = JSON.parse(fs.readFileSync(path.join(V2, 'final_master', 'audio', 'words.json'), 'utf8'));
const ovDir = path.join(SQ, 'overlays');
const act1ConcatLines = [];
for (let i = 0; i < 14; i++) {
  const wStart = words[i].start;
  const nextStart = i < 13 ? words[i + 1].start : 4.90;
  const png = path.join(ovDir, `act1_${String(i + 1).padStart(2, '0')}.png`);
  act1ConcatLines.push(`file '${png.replace(/\\/g, '/')}'`);
  act1ConcatLines.push(`duration ${Math.max(0.033, nextStart - wStart).toFixed(4)}`);
}
act1ConcatLines.push(`file '${path.join(ovDir, 'act1_14.png').replace(/\\/g, '/')}'`);
const act1ConcatTxt = path.join(OUT, '_act1_alpha_concat.txt');
fs.writeFileSync(act1ConcatTxt, act1ConcatLines.join('\n') + '\n', 'utf8');

const alphaMov = path.join(OUT, 'media', 'act1_poster_alpha.mov');
execFileSync('ffmpeg', [
  '-y', '-hide_banner', '-loglevel', 'warning',
  '-f', 'concat', '-safe', '0', '-i', act1ConcatTxt,
  '-t', '4.90',
  '-vf', 'fps=30,format=yuva444p10le',
  '-c:v', 'prores_ks', '-profile:v', '4444', '-pix_fmt', 'yuva444p10le',
  '-alpha_bits', '16',
  alphaMov
]);
fs.unlinkSync(act1ConcatTxt);
console.log('  Rendered media/act1_poster_alpha.mov (ProRes 4444 yuva444p10le, 1080x1080 @ 30fps, 4.90s)');

// ---------------------------------------------------------------------------
// 5. GENERATE EXACT MILLISECOND-SYNCED ACT 2 SINGLE-WORD .SRT
// ---------------------------------------------------------------------------
console.log('=== 5. Generating captions/act2_one_word.srt ===');
function fmtSrtTime(sec) {
  const msTotal = Math.max(0, Math.round(sec * 1000));
  const h = Math.floor(msTotal / 3600000);
  const m = Math.floor((msTotal % 3600000) / 60000);
  const s = Math.floor((msTotal % 60000) / 1000);
  const ms = msTotal % 1000;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
}

const cleanWord = (w) => w.toLowerCase().replace(/[.,!?]+$/g, '');
const srtBlocks = [];
let cueNum = 1;
for (let i = 14; i < words.length; i++) {
  const start = words[i].start;
  const end = words[i].end;
  const nextStart = i < words.length - 1 ? words[i + 1].start : 24.30;
  const pauseAfter = nextStart - end;
  // Zero overlap: end strictly at nextStart (or end+0.10 on sentence pauses > 0.32s)
  const cueEnd = i === words.length - 1
    ? 24.30
    : pauseAfter > 0.32
      ? Math.min(nextStart - 0.005, end + 0.10)
      : Math.max(start + 0.033, nextStart - 0.002);

  srtBlocks.push(`${cueNum}\n${fmtSrtTime(start)} --> ${fmtSrtTime(cueEnd)}\n${cleanWord(words[i].word)}\n`);
  cueNum++;
}
const srtPath = path.join(CAP_DIR, 'act2_one_word.srt');
fs.writeFileSync(srtPath, srtBlocks.join('\n'), 'utf8');
console.log(`  Generated captions/act2_one_word.srt (${cueNum - 1} cues, 0:05.200 -> 0:24.300)`);

// ---------------------------------------------------------------------------
// 6. BUILD TWO VALID NATIVE OTIO TIMELINES (Timeline.1 / Clip.2 / ExternalReference.1)
// ---------------------------------------------------------------------------
const rt = (value, rate = 30.0) => ({ OTIO_SCHEMA: 'RationalTime.1', rate, value });
const tr = (start, dur, rate = 30.0) => ({
  OTIO_SCHEMA: 'TimeRange.1',
  duration: rt(dur, rate),
  start_time: rt(start, rate)
});

function makeAudioTrack(trackName, wavPath, durFrames = 729) {
  return {
    OTIO_SCHEMA: 'Track.1',
    metadata: {},
    name: trackName,
    source_range: null,
    effects: [],
    markers: [],
    enabled: true,
    kind: 'Audio',
    children: [
      {
        OTIO_SCHEMA: 'Clip.2',
        metadata: {},
        name: path.basename(wavPath),
        source_range: tr(0, durFrames, 30.0),
        effects: [],
        markers: [],
        enabled: true,
        media_references: {
          DEFAULT_MEDIA: {
            OTIO_SCHEMA: 'ExternalReference.1',
            metadata: {},
            name: path.basename(wavPath),
            available_range: tr(0, durFrames, 30.0),
            available_image_bounds: null,
            target_url: toFileUri(wavPath)
          }
        },
        active_media_reference_key: 'DEFAULT_MEDIA'
      }
    ]
  };
}

// Timeline A: GRADED_CLEAN (V1 = 6 graded 1080x1080 clips + V2 = act1_poster_alpha.mov + A1/A2/A3)
const gradedOtio = {
  OTIO_SCHEMA: 'Timeline.1',
  metadata: {
    Resolve_OTIO: {
      'Resolve OTIO Meta Version': '1.0'
    }
  },
  name: 'From_Yasin_Circle_1080sq_GRADED_CLEAN',
  global_start_time: rt(0, 30.0),
  tracks: {
    OTIO_SCHEMA: 'Stack.1',
    metadata: {},
    name: 'tracks',
    source_range: null,
    effects: [],
    markers: [],
    enabled: true,
    children: [
      {
        OTIO_SCHEMA: 'Track.1',
        metadata: {},
        name: 'V1_Graded_1080sq',
        source_range: null,
        effects: [],
        markers: [],
        enabled: true,
        kind: 'Video',
        children: gradedClipsMeta.map((g) => ({
          OTIO_SCHEMA: 'Clip.2',
          metadata: {},
          name: g.name,
          source_range: tr(0, g.frames, 30.0),
          effects: [],
          markers: [],
          enabled: true,
          media_references: {
            DEFAULT_MEDIA: {
              OTIO_SCHEMA: 'ExternalReference.1',
              metadata: {},
              name: g.name,
              available_range: tr(0, g.frames, 30.0),
              available_image_bounds: null,
              target_url: toFileUri(g.dst)
            }
          },
          active_media_reference_key: 'DEFAULT_MEDIA'
        }))
      },
      {
        OTIO_SCHEMA: 'Track.1',
        metadata: {},
        name: 'V2_Act1_Poster_Alpha',
        source_range: null,
        effects: [],
        markers: [],
        enabled: true,
        kind: 'Video',
        children: [
          {
            OTIO_SCHEMA: 'Clip.2',
            metadata: {},
            name: 'act1_poster_alpha.mov',
            source_range: tr(0, 147, 30.0),
            effects: [],
            markers: [],
            enabled: true,
            media_references: {
              DEFAULT_MEDIA: {
                OTIO_SCHEMA: 'ExternalReference.1',
                metadata: {},
                name: 'act1_poster_alpha.mov',
                available_range: tr(0, 147, 30.0),
                available_image_bounds: null,
                target_url: toFileUri(alphaMov)
              }
            },
            active_media_reference_key: 'DEFAULT_MEDIA'
          }
        ]
      },
      makeAudioTrack('A1_Voiceover', a1Vo, 729),
      makeAudioTrack('A2_Music_Men_I_Trust', a2Music, 729),
      makeAudioTrack('A3_Typewriter_Clicks', a3Type, 729)
    ]
  }
};

const gradedOtioPath = path.join(OUT, 'from_yasin_circle_GRADED_CLEAN.otio');
fs.writeFileSync(gradedOtioPath, JSON.stringify(gradedOtio, null, 2), 'utf8');

// Timeline B: RAW_ORIGINALS (V1 = 6 ungraded originals with exact source_range in/out trim points + A1/A2/A3)
const rawOtio = {
  OTIO_SCHEMA: 'Timeline.1',
  metadata: {
    Resolve_OTIO: {
      'Resolve OTIO Meta Version': '1.0'
    }
  },
  name: 'From_Yasin_Circle_1080sq_RAW_ORIGINALS',
  global_start_time: rt(0, 30.0),
  tracks: {
    OTIO_SCHEMA: 'Stack.1',
    metadata: {},
    name: 'tracks',
    source_range: null,
    effects: [],
    markers: [],
    enabled: true,
    children: [
      {
        OTIO_SCHEMA: 'Track.1',
        metadata: {},
        name: 'V1_Raw_Originals',
        source_range: null,
        effects: [],
        markers: [],
        enabled: true,
        kind: 'Video',
        children: rawClipsMeta.map((r) => {
          const inFrames30 = Math.round(r.inSec * 30.0);
          const durFrames30 = Math.round(r.durSec * 30.0);
          const availFrames30 = Math.round(r.totalDur * 30.0);
          const effects = r.speed
            ? [{ OTIO_SCHEMA: 'LinearTimeWarp.1', metadata: {}, name: 'SmoothSlowMo', effect_name: 'LinearTimeWarp', time_scalar: r.speed }]
            : [];
          return {
            OTIO_SCHEMA: 'Clip.2',
            metadata: {},
            name: r.name,
            source_range: tr(inFrames30, durFrames30, 30.0),
            effects,
            markers: [],
            enabled: true,
            media_references: {
              DEFAULT_MEDIA: {
                OTIO_SCHEMA: 'ExternalReference.1',
                metadata: {},
                name: r.name,
                available_range: tr(0, availFrames30, 30.0),
                available_image_bounds: null,
                target_url: toFileUri(r.dst)
              }
            },
            active_media_reference_key: 'DEFAULT_MEDIA'
          };
        })
      },
      makeAudioTrack('A1_Voiceover', a1Vo, 729),
      makeAudioTrack('A2_Music_Men_I_Trust', a2Music, 729),
      makeAudioTrack('A3_Typewriter_Clicks', a3Type, 729)
    ]
  }
};

const rawOtioPath = path.join(OUT, 'from_yasin_circle_RAW_ORIGINALS.otio');
fs.writeFileSync(rawOtioPath, JSON.stringify(rawOtio, null, 2), 'utf8');

// ---------------------------------------------------------------------------
// 7. AUTOMATED VALIDATION OF ALL OTIO TARGETS, WAV STEMS, ALPHA MOV & SRT
// ---------------------------------------------------------------------------
console.log('=== 6. Running Automated Bundle Verification ===');
for (const p of [gradedOtioPath, rawOtioPath]) {
  const doc = JSON.parse(fs.readFileSync(p, 'utf8'));
  if (doc.OTIO_SCHEMA !== 'Timeline.1') throw new Error(`Invalid schema in ${p}`);
  let refs = 0;
  for (const track of doc.tracks.children) {
    for (const clip of track.children) {
      const url = clip.media_references.DEFAULT_MEDIA.target_url;
      const localPath = decodeURIComponent(url.replace(/^file:\/\/\//, ''));
      if (!fs.existsSync(localPath) || fs.statSync(localPath).size === 0) {
        throw new Error(`Missing or empty target_url in ${path.basename(p)}: ${localPath}`);
      }
      refs++;
    }
  }
  console.log(`  VALID OTIO: ${path.basename(p)} (${doc.tracks.children.length} tracks, ${refs} verified media refs)`);
}

const alphaInfo = probe(alphaMov);
const aStream = alphaInfo.streams.find((s) => s.codec_type === 'video');
console.log(`  ALPHA OVERLAY: ${aStream.codec_name}, ${aStream.pix_fmt}, ${aStream.width}x${aStream.height} @ ${aStream.r_frame_rate}, dur=${parseFloat(alphaInfo.format.duration).toFixed(2)}s`);

for (const w of [a1Vo, a2Music, a3Type]) {
  const wi = probe(w);
  const s = wi.streams[0];
  console.log(`  WAV STEM: ${path.basename(w)} (${s.codec_name}, ${s.sample_rate}Hz, ${s.channels}ch, dur=${parseFloat(wi.format.duration).toFixed(2)}s)`);
}

console.log('RESOLVE_HANDOFF_BUNDLE_COMPLETE');
