# From Yasin — Studio Rendering Engine (`studio_engine`)

A deterministic, JSON-driven **Remotion + FFmpeg 3D LUT Film Pipeline** engineered for **From Yasin**. Video producers build Jack Griffith essays, Ragib poetic films, Nathan Thompson kinetic travel edits, and Alex Megino dark discipline reels purely from clean JSON specs—without editing engine code.

---

## 1. Directory Map

```text
studio_engine/
├── luts/                               # 4 cinema 33×33×33 3D .cube film LUTs
│   ├── kodak_2383_warm.cube            # Kodak 2383 warm 35mm print film (Nathan Thompson / travel)
│   ├── ragib_emerald_moody.cube        # Deep emerald & cool slate-teal (Ragib @meliorstudios)
│   ├── megino_dark_grit.cube           # High-contrast dark cinematic grit (Alex Megino)
│   └── griffith_warm_golden.cube       # Warm golden highlights + emerald depth (Jack Griffith)
├── public/
│   ├── fonts/                          # 64 local WOFF2 faces + manifest.json (100% offline-safe)
│   └── clips/                          # Optional local prepped clips (absolute paths also work!)
├── scripts/
│   ├── prep_clip.mjs                   # Full-res clip de-sharpen/LUT/red-orange halation/grain prepper
│   ├── prep_audio.mjs                  # Herman Huang vocal pocket EQ, VO mastering & stereo foley pan
│   ├── render.mjs                      # Unified JSON-spec Remotion renderer + auto audio EQ/pan + media server
│   ├── generate_luts.mjs               # Reproducible 3D .cube LUT generator
│   └── download_fonts.mjs              # Local Google Fonts WOFF2 bundler
├── specs/                              # Ready-to-clone example JSON specs for all 4 archetypes
│   ├── smoke_test_jack.json
│   ├── example_ragib_poetic.json
│   ├── example_thompson_travel.json
│   └── example_dark_discipline.json
├── src/
│   ├── compositions/
│   │   ├── JackGriffithEssay.tsx
│   │   ├── RagibPoeticFilm.tsx
│   │   ├── ThompsonKineticTravel.tsx
│   │   └── DarkDisciplineReel.tsx
│   ├── components/                     # ShotSequence, CaptionRenderer, FilmOverlays, AudioMixer
│   └── lib/                            # types.ts, fonts.ts, easing.ts
└── out/                                # Smoke-test render + verification stills
```

---

## 2. Bundled Offline Typography (`public/fonts/`)

All 64 WOFF2 font faces (Latin + Latin-Ext for French/English punctuation & accents) are loaded deterministically via `FontFace` + `delayRender()` before frame 0 renders—zero network dependency and zero FOUT:

- **Heavy Tight-Tracked Grotesque Sans** (Jack Griffith & bold headlines): `Inter` (400–900), `Plus Jakarta Sans` (500/700/800), `Syne` (700/800), `Oswald` (500/600/700)
- **Editorial Timeless Serif** (Yasin's locked Bold Serif + Koray22): `Playfair Display` (500–800 + italics), `Instrument Serif` (regular + italic), `Cormorant Garamond` (500–700 + italics)
- **Clean Humanist Sans** (Ragib minimal subtitles): `DM Sans` (400/500/700), `Inter` (400/500)

---

## 3. Two-Step Producer Workflow

### Step A — Prep Each Full-Res Source Clip (`prep_clip.mjs`)

Always prep from **full-res originals** (1080p/4K), never 480p proxies. `prep_clip.mjs` implements the verified `DEEP_CRAFT_STUDY.md` film pipeline:
- **Pre-LUT iPhone optical de-sharpen** (`gblur=sigma=0.45:steps=1`, enabled by default; disable with `--no-desharpen`) to eliminate harsh smartphone edge crunch before grading
- **Dynamic per-clip exposure & gamma protection** (analyzes post-tonemap 8-bit luma automatically; native iPhone HLG Dolby Vision preserves rich color without washout; PQ HDR10 runs Hable tone-mapping)
- **33×33×33 3D `.cube` LUT** (`tetrahedral` interpolation) with configurable `--lut-strength`
- **True red-orange optical 35mm film halation** (Alex Ray math: highlights `>0.72` -> `R=1.0, G=0.18, B=0` -> soft blur -> `screen` blend)
- **Optional muted charcoal-olive contrast** (`--charcoal-olive`, `sat=0.48`, honoring Yasin's Hard No on stark B&W)
- **Organic 35mm grain** + **30fps CFR fast-seeking H.264** (`-g 15`, stereo 48kHz AAC downmix for iPhone Spatial Audio)

```powershell
Set-Location "C:\Users\aorus\.gemini\antigravity\scratch\from-yasin-studio\studio_engine"

node scripts/prep_clip.mjs `
  --in "C:\Users\aorus\.gemini\antigravity\scratch\from-yasin-studio\01_footage_index\master_pool\CLIP.mov" `
  --out "C:\Users\aorus\.gemini\antigravity\scratch\from-yasin-studio\02_projects\my_video\prepped\shot01.mp4" `
  --start 2.5 `
  --duration 5.0 `
  --lut griffith_warm_golden `
  --lut-strength 0.85 `
  --halation 0.22 `
  --grain 0.12 `
  --aspect 9:16
```

**Available `--lut` presets:**
| Preset | Visual Character | Best Paired With |
| :--- | :--- | :--- |
| `griffith_warm_golden` | Luminous warm golden highlights, lush greens, subtle emerald shadow anchor | `JackGriffithEssay` |
| `ragib_emerald_moody` | Deep painterly emerald foliage, cool slate-teal shadows, lifted matte floor | `RagibPoeticFilm` |
| `kodak_2383_warm` | Classic 35mm Kodak 2383 print stock (warm amber mids, rich teal shadows) | `ThompsonKineticTravel` |
| `megino_dark_grit` | High-contrast grounded dark cinematic grit, cool charcoal shadows, natural skin | `DarkDisciplineReel` |
| `none` | Skip LUT (exposure + halation + grain only) | Custom tweaks |

**Key Optional Flags:**
- `--aspect 9:16 | 4:3 | 4:3-in-9:16 | 4:5-in-9:16` (note: for `RagibPoeticFilm`, you can prep `4:3` or `9:16` and let Remotion's `frameMode: "4:3-window"` render the crisp cinema window with matte & border!)
- `--speed 0.75` (smooth slow-motion)
- `--exposure -0.03 --contrast 1.05 --saturation 0.95` (manual per-clip overrides on top of auto-exposure; pass `--no-auto-exposure` to disable auto-analysis)
- `--mute` (strip source clip audio when clip contains unwanted speech/music)

---

### Step B — Write a JSON Spec & Render (`render.mjs`)

Any `src` field in your JSON spec (video shots, music, voiceover, foley) can be:
- An **absolute Windows path** anywhere in the workspace (e.g. `C:/Users/.../track.mp3` — `render.mjs` automatically serves local files via an ephemeral zero-copy localhost HTTP Range server!)
- A **path relative to the JSON spec file** (e.g. `./prepped/shot01.mp4`)
- A **path relative to `studio_engine/public/`** (e.g. `clips/smoke_ch05.mp4`)

#### Render Full Video (1080×1920 @ 30fps H.264 + 256kbps AAC)
```powershell
Set-Location "C:\Users\aorus\.gemini\antigravity\scratch\from-yasin-studio\studio_engine"

node scripts/render.mjs `
  --spec "C:\Users\aorus\.gemini\antigravity\scratch\from-yasin-studio\02_projects\my_video\spec.json" `
  --out "C:\Users\aorus\.gemini\antigravity\scratch\from-yasin-studio\02_projects\my_video\final_1080p.mp4" `
  --crf 16
```

#### Render a Quick Verification Frame (Takes ~3s)
```powershell
node scripts/render.mjs `
  --spec "path/to/spec.json" `
  --still-frame 75 `
  --still-out "path/to/check_frame.png"
```
*(You can pass both `--out` and `--still-frame`/`--still-out` in a single command.)*

---

## 4. The 4 Reusable Compositions

Set `"composition"` in the root of your JSON spec (or pass `--composition <id>`). Full TypeScript schemas live in `src/lib/types.ts`, and ready-to-clone templates live in `specs/`.

### 1) `JackGriffithEssay`
- **Act 1 (Dry Hook, `0 .. dropSec`)**: Single hero `hookShot` with slow zoom + natural foley + **0ms instant hard-cut accumulating editorial poster** (`animation: "instant"` default — zero bounce!, `Inter 900`, lowercase, tight `-0.07em` tracking, `0.86` leading, mixed 58%/100% scale, **2-zone luminance-adaptive ink** `ink: "dark"` `#0A0A0A` over bright sky / `ink: "light"` `#FFFFFF` over dark ground).
- **Hard Cut at `dropSec`**: Poster clears cleanly on the exact frame the music enters.
- **Act 2 (`dropSec .. end`)**: `bodyShots` with alternating slow Ken Burns drift + phrase-level centered `captions` (`captionStyle: "bold-serif"` for Yasin's locked Bold Serif, `"jack-instant"` for pure Jack 0ms lowercase, or `"editorial-sans"`).

### 2) `RagibPoeticFilm`
- Unhurried 3–4.5s breathing `shots` with slow gentle drift.
- `frameMode`: `"full-9:16"` | `"4:3-window"` | `"4:5-window"` | `"cinematic-letterbox"` — `FilmOverlays` & subtle top-35% graduated sky ND (`skyNdStrength: 0.16`) clip strictly inside the cinema window so outer letterbox matte stays pure velvety black `#08080A`.
- Optional quiet `titleCard` (`Instrument Serif` / `Cormorant Garamond` / `Playfair Display`).
- Small, restrained bottom-safe `subtitles` (`DM Sans` 400/500, `32px`, `180ms` calm opacity fade, zero vertical jump).

### 3) `ThompsonKineticTravel`
- **Act 1 (`0 .. dropSec`)**: Calm `hookShots` + static understated centered lowercase hook (`Inter 500`, `38px`, `-0.025em`, or `Playfair Display`, 0ms instant vanish on beat drop).
- **Exact Beat-Drop Cut at `dropSec`**: Optional 4-frame subtle warm optical flash (`dropFlash: true`).
- **Act 2 (`dropSec .. end`)**: Zero-text rapid beat-locked `montageShots` (group into color-coherent micro-chapters!) with subtle `1.036 -> 1.00` (`140ms` ease-out) micro-punch zoom energy.

### 4) `DarkDisciplineReel`
- Rhythmic high-contrast `shots` with subtle cut micro-punch (`subtleCutPunch: true`) and optional `mutedCharcoalOlive: true` per shot (`sat=0.48`, never stark B&W!).
- `beatHitsSec`: Array of bass/percussion timestamps triggering a subtle micro-scale & brightness pulse.
- `lightLeakSec`: Array of timestamps triggering delicate warm amber edge light-leaks.
- Ultra-restrained `titles` (`variant: "editorial-bold" | "bold-serif" | "koray-hook" | "koray-serif" | "minimal-micro"`).

---

## 5. Multi-Layer Audio Mixing, Vocal Pocket EQ & J/L-Cut Foley

Every composition accepts an `audio` object supporting simultaneous `music`, `voiceover` (single or array), and `foley` (array bridging across visual cuts).
- Set `"vocalPocketEq": true` on `audio.music` and `render.mjs` automatically carves Herman Huang's vocal pocket (`1.8kHz -4.5dB Q=0.9`, `3.2kHz -2.5dB Q=1.4`) so Yasin's voice cuts cleanly through WITHOUT killing music bass/warmth!
- Set `"pan": -0.18` (or `+0.18`) on `audio.foley` entries and `render.mjs` automatically stereo-pans environmental audio around centered mono VO!
- For standalone voiceover mastering (`highpass 85Hz`, `+1.8dB @ 220Hz`, `+1.5dB @ 3.2kHz`, `2.8:1` comp, `-14 LUFS`), run:
  `node scripts/prep_audio.mjs --mode voiceover --in raw_vo.mp3 --out vo_master.wav`

```json
"audio": {
  "music": {
    "src": "C:/Users/.../music_and_sfx/track.mp3",
    "startSec": 5.4,
    "trimStartSec": 12.0,
    "volume": 0.48,
    "vocalPocketEq": true,
    "fadeInSec": 0.05,
    "fadeOutSec": 1.8,
    "duckWindows": [
      { "startSec": 5.8, "endSec": 14.2, "duckTo": 0.65, "rampSec": 0.25 }
    ]
  },
  "voiceover": {
    "src": "C:/Users/.../vo_master.wav",
    "startSec": 0.2,
    "volume": 1.0
  },
  "foley": [
    {
      "src": "C:/Users/.../sfx/alpine_wind.mp3",
      "startSec": 0,
      "durationSec": 6.0,
      "volume": 0.28,
      "pan": -0.18,
      "fadeInSec": 0.35,
      "fadeOutSec": 0.45
    }
  ]
}
```

---

## 6. Safe Zones & Craft Notes

- All text components enforce **TikTok / Reels 9:16 safe zones** (`top: 230px`, `bottom: 340px`, `right: 132px` clearance for engagement rail).
- Film grain animates at an authentic **15fps celluloid cadence** (updating every 2 frames at 30fps) via SVG `feTurbulence` blended in `overlay` mode.
- Remember on Windows PowerShell 5.1: run `npm.cmd` / `npx.cmd` instead of `npm` / `npx`, or invoke `node scripts/prep_clip.mjs` and `node scripts/render.mjs` directly!
