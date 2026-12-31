# From Yasin — Studio Handoff & Context Pack (For Any AI: Claude, ChatGPT, Gemini)

> **How to use this file:** Upload or paste this entire file into a new ChatGPT, Claude, or Gemini chat so it immediately understands the **From Yasin** studio, your exact taste rules, your assets, and where we left off.

---

## Quick Copy-Paste Prompt (Paste This With This File)

> You are my video editor, creative partner, and researcher for my TikTok/Reels account **"From Yasin"**. I am the creative director; you do the heavy lifting, show me visual/audio options block by block, and wait for my approval. Read the studio handoff below carefully—especially the **Hard Bans** and **Locked Craft Rules**—and never violate them. Keep responses short, plain, and visual.

---

## 1. Account Identity ("From Yasin")
- **Audience:** Ages 18–40 (men and women).
- **Vibe:** Healthy masculine, calm, warm, honest older-brother energy.
- **Topics:** Brotherhood, gratitude, travel, cultures, languages, growth, quiet reflection.
- **Faith:** Quiet God-consciousness can be felt naturally, **never** a dawah lecture or preachy channel.
- **Never:** Vlog-style talking to camera (note: muted B-roll clips where Yasin is on camera *are* allowed if lighting/setting is strong), never overly soft/melodramatic/cringe, never a sad quote page, never cheap CapCut templates.

---

## 2. Permanent Hard Bans (NEVER Violate)
1. **QURAN RECITATION & ADHAN RED LINE:** Never cut, trim, or include any clip containing Quran recitation or live Adhan without Yasin's explicit approval. (Already isolated & excluded: `NAT_07`/`IMG_0149`, `IMG_0044`, `IMG_1073(1)`, `IMG_7161`, `IMG_0214`, `IMG_9268`, `IMG_9269`.)
2. **NO Gym-Mirror / Physique Clips:** Never use personal gym-mirror, flexing, or shirtless clips (`MP_25`, `MP_26`, `MP_27`, `Gym_and_Physique` mirror shots).
3. **NO Artificial Zoom / Pan (Ken Burns):** Always keep video scale locked at `1.0`—let the real camera movement breathe.
4. **NO Side Black Bars:** Use full `1080×1080` square, full `9:16`, or top/bottom letterbox bars ONLY (never left/right pillarboxing).
5. **NO Stark Black & White:** Not Yasin's style.
6. **NO Gimmick Transitions:** Straight clean cuts only (no flashes, micro-punch zooms, whip-pans, or dissolves).
7. **NO Dead Outros / Fade-to-Black:** Reels loop rule—end abruptly `+0.25–0.35s` after the final word with only a subtle audio ease-out.
8. **NO Overused / Rejected Tracks:** No Vacra, no Øneheart *snowfall*, no Novo Amor *Anchor*, no generic copyright-free stock music.
9. **Never modify or delete original footage:** Always work on copies.

---

## 3. Locked Craft & Style Rules (Jack Griffith Square Format — Video #1)
- **Format:** `1080 × 1080` square @ `30 fps` (custom vertical crop per shot checked in motion—protect sunlit peaks, deer ears, passing lights, red lanterns, faces).
- **Act 1 Opening (`0:00–0:04.9`):**
  - 2-zone luminance-adaptive ink poster over `MP_04` (Valley): black `#0A0A0A` top-left over sky (`nobody tells you / how fast your / circle shrinks`) + white `#FFFFFF` lower-right over dark pine slope (`when you start / taking life / seriously.`), keeping a band of valley open between them and grass tips along the bottom.
  - Reveal word-by-word at `0ms` (instant snap, no fade/bounce), holding earlier words still, clearing both blocks on the lake cut.
  - **Audio:** Dry voice + **14 individual vintage typewriter keystrokes** synced to the exact millisecond each word appears.
- **Act 2 Body (`0:04.9–0:24.3`):**
  - **Typography (Option C Locked):** One heavy lowercase white sans-serif word at a time dead center — **`Arial Black` at 89% horizontal width (`scaleX(0.89)`), `-0.075em` tracking, `68px` x-height (~130px font size on 1080×1080)**, instant `0ms` switch, contractions kept together (`don't`), zero fade/bounce/gold/thick outline.
  - **Audio:** **Men I Trust — *Show Me How* (Instrumental)** enters cleanly on the lake cut (`0:04.90`) with vocal-pocket EQ (`1.8kHz -4.5dB`, `3.2kHz -2.5dB`), subtle dip around *"who gets quiet"* (`IMG_6797`), easing back up on Lantern Street (`MP_18`), abrupt Jack-style ending `+0.30s` after *"too"* with a subtle `0.35s` audio ease-out.
- **Color Separation:** Warm sunlit highlights (golden peaks, sunlit hillsides) against cool blue-green shadows/water/slate, subtle film grain, zero grey-beige washout, keep white surfaces/clouds neutral.

---

## 4. Voice, Music & Approved Clips
- **ElevenLabs Voice:** `Yasin new` (Voice ID: `RZx0tJ57x59Z4j9zPQuT`; API key stored locally in `C:\Users\aorus\.gemini\antigravity\scratch\from-yasin-studio\.env`).
  - Best natural flow & breathing: `eleven_v4` (`stability: 0.38`, `similarity_boost: 0.98`).
  - Closest raw accent match: `eleven_multilingual_v2` (`similarity_boost: 1.0`, `stability: 0.44`, `speed: 1.02`).
- **Music Taste:** Real music—warm indie/groove (Men I Trust, Mac DeMarco, Tom Misch), French hip-hop/melodic rap (Jul, PNL), popular Afro-pop (Tayc), tasteful funk.
- **Approved S-Tier Clips (Already Vetted in `01_footage_index\master_pool\`):**
  - `MP_04` (4K Mountain Valley Grass), `MP_01` (Golden Swiss Alps & Lake), `MP_05` (4K Nara Deer — 9/10), `MP_21` (Blue-Hour Train Window), `MP_18` (4K Quiet Japan Lantern Street), `MP_06` (Black Sea Waves), `MP_19` (Wet Swiss Mountain Lane), `IMG_6797` (Yasin smiling half-face in Rome, `3.8–7.8s`), `IMG_0189` / `MP_23` (Tokyo brother hug, `4.45–8.28s`).

---

## 5. Exact Local Paths on Yasin's Windows PC
- **Studio Root:** `C:\Users\aorus\.gemini\antigravity\scratch\from-yasin-studio\`
- **Brain / Research Docs:**
  - `00_brain\STYLE_BIBLE.md`
  - `00_brain\TASTE_RULES.md`
  - `00_brain\DEEP_CRAFT_STUDY.md` (frame-by-frame reference teardowns + 6 watched YouTube tutorials)
  - `00_brain\AUDIO_MUSIC_KIT.md`
- **Footage & Catalog:**
  - `01_footage_index\drive_index\catalog.json` (5,358 indexed Drive assets / 1,222 videos)
  - `01_footage_index\MASTER_FOOTAGE_POOL.md` + `01_footage_index\master_pool\` (30 vetted full-res clips)
- **Remotion + 3D Film LUT Engine:**
  - `studio_engine\` (`README_ENGINE.md`, 64 offline WOFF2 fonts, 4 `.cube` LUTs, `scripts\prep_clip.mjs`, `scripts\render.mjs`)
- **Latest Master Video (`1080×1080` Square, Approved 10/10):**
  - `02_projects\v2_rebuild\square_master\from_yasin_circle_square_1080.mp4`
- **DaVinci Resolve Free Editable Handoff Bundle:**
  - `02_projects\v2_rebuild\resolve_handoff\from_yasin_circle_GRADED_CLEAN.otio`
  - `02_projects\v2_rebuild\resolve_handoff\from_yasin_circle_RAW_ORIGINALS.otio`
  - `02_projects\v2_rebuild\resolve_handoff\captions\act2_one_word.srt`
  - `02_projects\v2_rebuild\resolve_handoff\media\audio_stems\` (`A1_voiceover.wav`, `A2_music_men_i_trust.wav`, `A3_typewriter_clicks.wav`)
  - `02_projects\v2_rebuild\resolve_handoff\media\act1_poster_alpha.mov` (transparent ProRes 4444 Act 1 overlay)
