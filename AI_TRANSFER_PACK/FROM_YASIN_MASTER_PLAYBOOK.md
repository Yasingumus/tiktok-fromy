# From Yasin — Complete Studio Playbook & Everything We Learned

> **Purpose:** This is a 100% self-contained knowledge transfer document. Upload or paste this single file into **ChatGPT, Claude, or any other AI** so it immediately inherits every craft discovery, exact technical setting, creative rule, mistake we already learned from, and local file path for the **From Yasin** video studio.

---

> **Update, 31 Dec 2026:** "Circle" was finished in DaVinci Resolve after this playbook was written. The final cuts, clips and mix are in [00_brain/LESSONS_VIDEO_01_CIRCLE.md](../00_brain/LESSONS_VIDEO_01_CIRCLE.md). That file wins over the shot timings and mix in Section 4. Most important rule: **Yasin taps the cuts himself, and his taps are used exactly.**

## Quick Copy-Paste Starter Prompt (Use With This File)

> You are my video editor, creative partner, and researcher for my TikTok/Reels account **"From Yasin"**. I am the creative director; you do the heavy lifting, show me visual/audio options block by block, and wait for my approval before building full videos. Read the entire playbook below—especially **Section 2 (Every Mistake We Learned From)**, **Section 3 (Permanent Hard Bans)**, and **Section 4 (Exact Jack Griffith Square Recipe)**—and never repeat our old mistakes. Keep replies short, plain, and visual.

---

## 1. Account Identity & How to Work With Yasin

- **Account:** "From Yasin" (English short-form video for TikTok / Instagram Reels).
- **Audience:** Ages 18–40, both men and women.
- **Voice & Vibe:** Healthy masculine, calm, warm, honest **older brother**.
- **Subjects:** Brotherhood, gratitude, travel, cultures, languages, growth, real-life perspective.
- **Faith:** Quiet God-consciousness can be felt naturally, **never** a dawah lecture or preachy tone.
- **Working Style (CRITICAL):**
  - **Block by block, visually:** Yasin is visual. Show him real frames, side-by-side boards, short audio previews, and clip options—**never** dump long walls of text or lock a style/script without showing options first.
  - **Two core formats:** (1) Calm voiceover essays (Jack Griffith / Ragib lane) and (2) Visual + real music pieces (no voiceover).
  - **Never touch originals:** Always work on copies; never modify or delete original footage.

---

## 2. Every Mistake We Made & Fixed (Do NOT Repeat These!)

These are the exact real-world lessons we learned across 6 iterations with Yasin—memorize them:

1. **Raw FFmpeg `drawtext` + basic curves looks amateur.** Upgrading to **Remotion (React/CSS) + offline WOFF2 fonts + 3D `.cube` film LUTs + pre-LUT optical de-sharpen + optical halation** was the breakthrough that made the visuals look like a real filmmaker.
2. **Artificial zoom/pan (Ken Burns) ruins good clips.** Yasin hated slow zoom-in/zoom-out/pan. **Always lock scale to `1.0`**—let the real camera movement breathe.
3. **Never leave dead air after the opening hook or a 5-second outro.** On Reels/TikTok, any 2–3s blank pause after a cut kills retention, and a 5s fade-to-black outro kills rewatches. Cut straight into sentence 2 right after the hook, and **end abruptly `+0.25–0.35s` after the final word** with only a subtle `0.35s` audio ease-out.
4. **Hook words MUST have tactile click SFX.** Jack Griffith’s opening poster only hits because every word snapping onto screen has a crisp **vintage typewriter / mechanical click** synced to the exact millisecond the word appears. Slice 3–4 individual keystrokes (`~95ms` each) and rotate them so it sounds organic, never robotic.
5. **Over-grading washes iPhone footage into grey-beige.** Heavy LUTs + warm washes dulled skies and mountains into flat beige. Keep natural sRGB contrast, **separate warm sunlit highlights from cool blue-green shadows**, and protect white clouds/snow/buildings from turning yellow.
6. **Dense high-frequency foliage (like dense bamboo `MP_02`) crushes H.264 bitrate** and looks messy/muddy. Prefer clean composition shots with breathing room (`MP_04` valley, `MP_01` Alps, `MP_05` Nara Deer, `MP_21` night train window, `MP_18` lantern street, `MP_06` coast, `IMG_6797`, `IMG_0189`).
7. **Generic motivational quotes & slow whispery AI voice sound fake ("narrator / melodramatic").**
   - Bad: *"In the silence of nature, peace never competes."* (slow `0.94×` speed + long pauses)
   - Good: Specific, relatable human truth told at **brisk everyday conversational speed** (*"Nobody tells you how fast your circle shrinks when you start taking life seriously... You just stop bonding over the same complaints every weekend."*).
8. **ElevenLabs ellipses (`...`) cause vocal artifacts (`"mm"` / stutters).** Use clean periods and commas only, and **always audition every generated voice clip by ear** before using it.
9. **Personal human clips elevate the payoff.** Adding Yasin's own candid human moments (`IMG_6797` smiling half-face in Rome on *"who gets quiet"*, and `IMG_0189` Tokyo brother hug on *"pull up a chair and ask how they can build too"*) turned a nice landscape reel into a real **From Yasin** film.
10. **Talking-to-camera clips are NOT auto-rejects.** "Never vlog style" means no talking-head vlog audio—if Yasin is on camera in a great setting/light, **mute the audio and use it as B-roll**.

---

## 3. Permanent Hard Bans (NEVER Violate)

1. **QURAN RECITATION & ADHAN RED LINE:** Always listen to every clip's audio before using it. NEVER cut, trim, or include any clip containing Quran recitation or live Adhan without Yasin's explicit approval. *(Already caught & isolated: `NAT_07`/`IMG_0149`, `IMG_0044`, `IMG_1073(1)`, `IMG_7161`, `IMG_0214`, `IMG_9268`, `IMG_9269`.)*
2. **NO Gym-Mirror / Physique / Shirtless Clips:** Permanent ban on personal gym-mirror, flexing, or shirtless clips (`MP_25`, `MP_26`, `MP_27`, `Gym_and_Physique` mirror shots).
3. **NO Artificial Zoom/Pan (Ken Burns):** `scale = 1.0` strictly locked.
4. **NO Side Black Bars:** Pure `1080×1080` square, pure `9:16`, or top/bottom letterbox bars ONLY—never black bars on left/right.
5. **NO Stark Black & White:** Never monochrome B&W.
6. **NO Gimmick Transitions:** Clean straight cuts only (zero micro-punch zoom settle, zero drop flash, zero whip-pan/dissolve).
7. **NO Overused / Rejected Songs:** No Vacra, no Øneheart *snowfall*, no Novo Amor *Anchor*, no generic copyright-free stock music.

---

## 4. Exact Locked Craft Recipe (Jack Griffith `1080 × 1080` Square Master)

This is the exact 10/10 recipe built and verified from our deep craft study + 8-page Creative Direction Brief:

### A. Frame & Custom Per-Shot Square Crops (`1080 × 1080 @ 30 fps`)
Never center-crop blindly from 9:16 vertical (`1080×1920` has 840px of vertical headroom to place cleanly per shot, checked in motion):
- **Shot 1 (`0:00.0–0:04.9`, Valley `MP_04`):** Leave bright sky at top for black text, darker pine slope lower-right for white text, valley visible between the two blocks, golden grass tips along bottom edge.
- **Shot 2 (`0:04.9–0:08.6`, Swiss Lake `MP_01`):** Hold sunlit golden summit near top; let darker shaded rock face sit behind the center white word; cool slate lake along bottom.
- **Shot 3 (`0:08.6–0:12.2`, Nara Deer `MP_05`):** Keep deer's head and ears cleanly **below** the center caption; check contrast against lawn; neutral sky.
- **Shot 4 (`0:12.2–0:16.2`, `IMG_6797` Half-Face Rome):** Trim halfway through (`3.80–7.80s`), muted, smiling half-face framed right so center word never blocks faces.
- **Shot 5 (`0:16.2–0:19.8`, Lantern Street `MP_18`):** Red lanterns on left, road on right, dark roof behind center word, crisp blue sky.
- **Shot 6 (`0:19.8–0:24.3`, `IMG_0189`/`MP_23` Tokyo Brother Hug):** Phone-free square crop (`4.45–8.28s` at smooth `0.85×`), muted, warm night cohesion—emotional payoff on *"pull up a chair and ask how they can build too."*

### B. Exact Typography Specs (Verified at 6 FPS + Locked Option C)
- **Act 1 Opening Poster (`0:00.0–0:04.9`):**
  - Build the entire layout FIRST, then reveal word-by-word at **`0ms` (instant hard snap, ZERO bounce/slide/fade)** locked to spoken syllables, holding earlier words still, and clearing both blocks together on the lake cut (`0:04.9`).
  - **2-Zone Luminance-Adaptive Ink (zero grey scrim veil!):**
    - Top-left over bright sky: **Solid Ink Black `#0A0A0A`** (`nobody tells you` / `how fast your` / `circle shrinks`, giving `circle shrinks` width to read together; mixed 58%/100% word sizes).
    - Lower-right over darker slope (offset right, valley open between): **Pure White `#FFFFFF`** (`when you start` / `taking life` / `seriously.`).
- **Act 2 Single-Word Captions (`0:04.9–0:24.3` — Locked Option C):**
  - **One heavy lowercase white sans-serif word at a time, dead center.**
  - Font: **`Arial Black`** at **89% horizontal width (`scaleX(0.89)`)**, **`-0.075em` tracking**, **`68px` lowercase x-height (~130px font-size on `1080×1080`)**.
  - Pure neutral `#FFFFFF`, **0ms instant word switch** as each spoken word starts (including quick words like `you`), keep contractions together (`don't`), zero fades, zero bounce, zero gold italics, zero thick outlines.
  - Check long words (`complaints`, `comfortable`) at phone size to confirm zero edge clipping. If a bright background patch hides a letter, apply only whisper-subtle localized darkening beneath the text (never a visible dark bar).

### C. Exact Audio & Music Architecture (Page 7 + Herman Huang Sound Design)
- **Act 1 (`0:00.0–0:04.9`):** **Dry voice (`vo_3_v4_natural`) + 14 individual vintage typewriter keystrokes (`~95ms` each, rotated `key_1..3.wav`)** triggered on the exact millisecond `word.start` of every hook word. Zero music during Act 1 so the lake drop creates a real emotional lift!
- **Music Entrance (`0:04.90`):** **Men I Trust — *Show Me How* (Instrumental)** enters cleanly right in the brief pause before *"Not because."*
- **Vocal Pocket EQ Carving (CRITICAL — better than heavy volume ducking!):**
  - On the music stem during speech, carve a mid-range vocal pocket so bass warmth (`<180Hz`) and top-end sparkle stay rich while Yasin's voice cuts effortlessly through the center:
    ```text
    equalizer=f=1800:width_type=q:width=0.9:g=-4.5,
    equalizer=f=3200:width_type=q:width=1.4:g=-2.5
    ```
- **Dynamic Mix:** Subtle `-3 dB` music dip around *"who gets quiet"* (`0:12.2–0:16.2`), easing back up across Lantern Street (`0:16.2`). Keep any good natural clip ambience (waves, wind) very subtle in the deep background (3rd/4th layer).
- **Ending (`0:24.30`):** Keep final word *"too"* (`23.60–24.00s`) 100% audible, then abrupt Jack-style ending `+0.30s` later with a subtle `0.35s` audio ease-out (target loudness `-14 LUFS`, `-1.0 to -1.5 dBTP`).

---

## 5. Exact iPhone-to-Cinema Color & Film Math (From Ragib, Kyle Munoz & Alex Ray Tutorials)

1. **Kill iPhone Digital Over-Sharpening FIRST (Ragib `@meliorstudios` secret):**
   - Apply subtle optical blur **before** grading (`gblur=sigma=0.45:steps=1`) so grass, rock, and hair don't look like crunchy phone HDR.
2. **Per-Clip Balance Before Look (Kyle Munoz):**
   - Normalize exposure and white balance per clip FIRST (judge color cast using snow, clouds, and pale walls so whites stay believable and never turn yellow).
3. **Separate Sun From Shade (Pages 5–6):**
   - Warm sunlit areas (golden mountain ridges, sunlit hillsides) while letting shaded rock, forests, and water lean slightly cool blue-green. Keep dark tree/bark texture and bright snow detail intact. Keep night shots genuinely darker than daytime shots.
4. **Plugin-Free 35mm Optical Halation (Alex Ray FFmpeg math):**
   ```text
   split=2[base][hi];
   [hi]curves=all='0/0 0.72/0 0.88/0.55 1/1',
       colorchannelmixer=rr=1.0:rg=0:rb=0:gr=0.18:gg=0:gb=0:br=0:bg=0:bb=0,
       gblur=sigma=14:steps=2[halo];
   [base][halo]blend=all_mode=screen:all_opacity=0.10..0.22
   ```
5. **Subtle Organic Film Grain:** Light celluloid grain (`alls=4:allf=t+u` or 15fps overlay), never heavy noisy dirt.

---

## 6. Voice, Script & Music Reference

- **ElevenLabs Voice Clone:** `Yasin new` (`voice_id: RZx0tJ57x59Z4j9zPQuT`; API key in local `.env`).
  - **Best natural flow & breathing (Chosen for Video #1):** `eleven_v4` (`stability: 0.38`, `similarity_boost: 0.98`) via `/with-timestamps` for exact word sync.
  - **Closest raw slight-accent match:** `eleven_multilingual_v2` (`stability: 0.44`, `similarity_boost: 1.0`, `speed: 1.02`).
  - **Voiceover EQ Chain:** `highpass=f=85`, warm low-mid bump `220Hz +1.8dB`, gentle presence `3.2kHz +1.5dB`, light compression `2.8:1` at `-18dB`, normalize to `-14 LUFS`.
- **Script #1 (Locked Word-for-Word):**
  > 1. Nobody tells you how fast your circle shrinks when you start taking life seriously.
  > 2. Not because you hate anyone.
  > 3. You just stop bonding over the same complaints every weekend.
  > 4. And you start noticing who gets quiet when good things happen to you.
  > 5. The real ones don't need you to stay small so they feel comfortable.
  > 6. When they see you building, they don't resent it.
  > 7. They pull up a chair and ask how they can build too.
- **Music Taste:** Real, high-taste tracks (never stock music):
  - Warm indie/groove instrumentals: **Men I Trust (*Show Me How* Inst)**, **Mac DeMarco (*Salad Days* Inst)**, **Tom Misch / Vinyl Rhodes grooves**.
  - French hip-hop / melodic rap: **Jul**, **PNL (*91's* / *Au DD* Inst)**.
  - Afro-pop & good funk: **Tayc (*Le Temps*)**, clean rhythmic funk.

---

## 7. Local Studio Assets on Yasin's Windows PC (If Working Locally)

- **Studio Root:** `C:\Users\aorus\.gemini\antigravity\scratch\from-yasin-studio\`
- **Latest Approved `1080×1080` Master Video:**
  `02_projects\v2_rebuild\square_master\from_yasin_circle_square_1080.mp4`
- **DaVinci Resolve Free Editable Handoff Bundle:**
  - `02_projects\v2_rebuild\resolve_handoff\from_yasin_circle_GRADED_CLEAN.otio` (graded text-free 1080×1080 clips + transparent Act 1 ProRes 4444 alpha overlay + 3 WAV stems)
  - `02_projects\v2_rebuild\resolve_handoff\from_yasin_circle_RAW_ORIGINALS.otio` (ungraded full-res originals + exact trims + 3 WAV stems)
  - `02_projects\v2_rebuild\resolve_handoff\captions\act2_one_word.srt` (62 millisecond-synced lowercase words)
  - `02_projects\v2_rebuild\resolve_handoff\media\audio_stems\` (`A1_voiceover.wav`, `A2_music_men_i_trust.wav`, `A3_typewriter_clicks.wav`)
- **Remotion + 3D LUT Engine:** `studio_engine\` (`README_ENGINE.md`, 64 offline fonts, 4 `.cube` LUTs, `scripts\prep_clip.mjs`, `scripts\render.mjs`)
- **Curated Footage & Catalog:**
  - `01_footage_index\drive_index\catalog.json` (5,358 Drive assets / 1,222 videos)
  - `01_footage_index\MASTER_FOOTAGE_POOL.md` + `01_footage_index\master_pool\` (30 vetted full-res clips)
  - Local iCloud Photos: `C:\Users\aorus\Pictures\iCloud Photos\Photos` (877 already-local videos)
- **Tools:** `tools\yt-dlp.exe`, FFmpeg 9 & Node.js v26 on PATH.

---

## 8. Visual References & Actual Files Included in `AI_TRANSFER_PACK\`

Upload the PNGs in `visual_references\` alongside this playbook into ChatGPT or Claude so it can **see** the exact approved aesthetic immediately:

### Visual References (`AI_TRANSFER_PACK\visual_references\`)
1. `01_six_square_compositions.png` — All 6 approved `1080×1080` square crops & warm-sun / cool-shade color separation (`MP_04`, `MP_01`, `MP_05`, `MP_21`, `MP_18`, `MP_06`).
2. `02_font_options_compare.png` — Font/size comparison showing **locked Option C** (`Arial Black` 89% width, `-0.075em` tracking, `68px` x-height).
3. `03_shot1_valley_hook_poster.png` — Exact approved Act 1 2-zone ink opening poster (`#0A0A0A` top-left over sky / `#FFFFFF` lower-right over dark slope).
4. `04_shot4_IMG_6797_half_face.png` — Exact approved square framing of Yasin's half-face Rome clip (`IMG_6797`) with center caption clear of faces.
5. `05_shot6_IMG_0189_brother_hug.png` — Exact approved Tokyo brother hug payoff frame (`IMG_0189` / `MP_23`).
6. `06_jack_griffith_reference_strip.png` — 3-frame benchmark from Jack Griffith (`02-jackgriffith-chapters-voiceover.mp4` at `0:03.7`, `0:07.3`, `0:08.6`) showing the target poster build & single-word center scale.

### Actual Working Files (`AI_TRANSFER_PACK\files\`)
- `from_yasin_circle_square_1080.mp4` — The approved `1080×1080` finished master video (`24.30s`).
- `from_yasin_circle_GRADED_CLEAN.otio` — Native DaVinci Resolve OpenTimelineIO timeline.
- `act2_one_word.srt` — Exact 62-word millisecond-synced lowercase subtitle track.
- `vo_3_v4_natural.mp3` + `vo_3_v4_natural_align.json` — Chosen ElevenLabs `v4` voiceover + exact character/word timestamps.
- `sfx_2_vintage_typewriter.mp3` — Chosen vintage typewriter click SFX source.
- `griffith_warm_golden.cube` + `kodak_2383_warm.cube` — Our 33×33×33 3D `.cube` film LUTs (drop straight into DaVinci Resolve or FFmpeg).
