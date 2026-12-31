# From Yasin — Studio Audio & Music Kit (`AUDIO_MUSIC_KIT.md`)

> **Status:** Verified by direct ear audition (`read_file` audio playback) + FFmpeg ITU-R BS.1770 LUFS / True Peak / 100ms RMS transient analysis.
> **Brand Guardrails Honored:** Zero Vacra. Zero cheesy stock/corporate music. Zero profanity or producer tags. Zero vocal clashing under narration.
> **Tooling Installed:** `yt-dlp.exe` (`2026.12.12`) verified at `C:\Users\aorus\.gemini\antigravity\scratch\from-yasin-studio\tools\yt-dlp.exe` (with `ffmpeg` on system `PATH`).

---

## 1. Reference Pack Audio Architecture Study

Direct audio audition of all 12 videos in the studio reference pack revealed **4 distinct, repeatable sound-design grammars** that directly map to `studio_engine`'s 4 compositions:

| Style Family | Reference Benchmarks Heard | Opening (0–7s) | Drop / Entry Mechanics | Foley & SFX Role | Voiceover vs Music Balance |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Editorial Essay** | `02-jackgriffith-chapters` (VO dry `0:00–0:07.3`), `10-jackgriffith-friendship` (VO dry `0:00–0:05.0`) | **100% Dry Hook.** Zero music for the first 5–7s — intimate close-mic voiceover delivers the opening thesis alone. | Warm nostalgic indie guitar/strings enters right in the breath after the thesis (`5.0–7.3s`). | Minimal or absent during Act 1; subtle ambient air on outdoor B-roll only. | Music sits **-14 to -18 dB** below VO (`-26 to -30 LUFS` bed); zero competing lead vocals; gentle **+3–4 dB** swell in the final 3s after the last spoken word. |
| **2. Quiet Faith & Reflection** | `12-iragib-faroe`, `04-koray22-dunya-travel-faith` | **Ambient + Foley from 0:00.** Airy wind/waves/birdsong + warm beatless drone fade in immediately under slow, unhurried narration. | No "beat drop" — uses harmonic swell + **subtle deep sub-boom pivots** (`0:16`, `0:21` in `12-iragib-faroe`) on philosophical turns. | **Co-lead element.** Layered mountain wind, ocean waves, or birdsong at `-24 to -28 LUFS` makes frames feel physically lived-in. | Zero drums, zero hype, zero vocals. Music breathes slowly at `-22 to -26 LUFS` under `-14 LUFS` VO; rises to `-18 LUFS` in 2–3s silent contemplation gaps. |
| **3. Kinetic Travel & Brotherhood** | `01-nathanthmp`, `11-nathanthmp` (3.0s tick intro -> drop), `08-ethanjcoyne` (2.8s drop), `07-yaroslav` (French rap) | **Short 2–6s Rhythmic Hook.** Crisp percussive/synth buildup or short spoken/text intro before energy releases. | **Unmistakable Beat Drop** locked to the primary hero cut (cut on exact transient ±1 frame at 30fps). | Optional light riser (`-16 dB`) into the drop; brief location ambience during the 2–4s intro before music takes full control. | **Music-driven (`-14 LUFS` target).** If using a vocal track (`Tayc`), keep VO strictly in the intro/hook or silent; if full-length VO is needed, use `PNL - 91's (Instrumental)`. |
| **4. Dark Discipline / Fitness** | `06-alexmegino-discipline` (2.4s pad -> heavy dark drop), `09-cruxalp` (6.8s build -> drop), `03-alexfromiceland` (6.2s drop) | **Moody Minimal Tension (2.5–6.5s).** Sparse dark guitar/pad or low-pass filtered loop builds pressure. | **Heavy Clean Sub/808 Drop** — punchy kick/snare, cavernous space, zero noisy phonk/EDM clutter. | Optional `sfx_cinematic_riser_impact` tucked `-12 dB` into the drop; crisp natural breath/footstep/gym foley in intro. | Instrumental-first so voiceover can sit cleanly over the intro (`0:00–0:06`) and drop out—or stay calm & sparse (`-14 LUFS` VO over `-24 LUFS` ducked groove). |

---

## 2. Curated Music Library (`01_footage_index\music_and_sfx\`)

All 6 tracks were sourced via `yt-dlp` from official or clean studio uploads, **auditioned end-to-end by ear**, and measured for exact BPM, integrated loudness (LUFS), true peak (dBTP), and 100ms RMS transient lifts.

> **Quality Audit Notes:** During auditioning, two initial candidates were rejected and deleted: `PNL - 91's` (vocal version contained drug/profanity lyrics unsuitable for Yasin's healthy-masculine/faith ethos -> replaced with the clean studio instrumental) and a fan `Damso - Macarena` instrumental remake (contained a vulgar producer tag at `0:02.0` -> deleted). Every remaining file below is **100% clean, studio-grade, and ready to cut**.

### Quick-Reference Master Table

| # | Style Target | File Name | Artist & Title | Dur | BPM | Measured LUFS / TP | Vocals? | Primary Drop / Lift Timestamp(s) | Recommended 15–45s Edit Window |
| :-: | :--- | :--- | :--- | :-: | :-: | :-: | :-: | :--- | :--- |
| **1** | **Jack Griffith Essay** | `01_essay_novo_amor_anchor_instrumental.mp3` | **Novo Amor** — *Anchor (Official Instrumental)* | 254.5s | **58.5** *(117 double)* | `-11.81` / `+0.80` | **None** | `0:46.8` (bass/cello lift), `1:23.4` (strings swell), `3:02.0` (full drum+guitar climax) | **Gentle Essay:** `0:00.5–0:45.0` or `0:41.0–1:26.0`<br>**Big 6s-Hook Lift:** `2:56.0–3:41.0` (climax hits at `+6.0s`) |
| **2a** | **Ragib Reflection (Ambient Synth)** | `02a_reflection_oneheart_reidenshi_snowfall.mp3` | **Øneheart × reidenshi** — *snowfall* | 123.2s | **~87** *(beatless)* | `-12.65` / `-0.03` | **None** | `0:19.3` (deep sub-bass & pad bloom, peak `0:19.7`), `0:29.5` (full chord bloom) | **15–45s Reflection:** `0:13.3–0:58.0` (swell blooms at `+6.0s`) or `0:00.0–0:45.0` |
| **2b** | **Ragib Reflection (Cinematic Cello)** | `02b_reflection_max_richter_on_the_nature_of_daylight.mp3` | **Max Richter** — *On the Nature of Daylight* | 374.9s | **~78** *(beatless)* | `-20.14` / `-5.44` | **None** | `0:35.0` (viola entry), `1:42.0` (soaring solo violin crescendo) | **Intimate:** `0:00.0–0:45.0`<br>**Emotional Climax:** `1:28.0–2:13.0` (violin enters at `+14.0s`) |
| **3a** | **Nathan Thompson Kinetic (French Synth-Funk)** | `03a_kinetic_pnl_91s_instrumental.mp3` | **PNL** — *91's (Instrumental)* | 213.3s | **130** *(0.462s/beat)* | `-10.09` / `+2.05` | **None** *(distant chopped hook textures only)* | `0:02.1` (Drop #1), `0:39.4` (Drop #2), `1:25.1` (Drop #3 after breakdown) | **Instant Kinetic (2s intro):** `0:00.0–0:37.5`<br>**Filtered 5s Build -> Drop:** `1:20.0–1:55.0` (drop at `+5.1s`) |
| **3b** | **Nathan Thompson Kinetic (French Afro-Pop)** | `03b_kinetic_tayc_le_temps.mp3` | **Tayc** — *Le Temps* | 191.6s | **102** *(0.588s/beat)* | `-10.50` / `+1.43` | **Clean French** *(positive growth lyrics)* | `0:09.5` (Afro percussion lift), `0:19.0` (Full chorus drop), `0:38.5` (Verse groove drop) | **Music-Only Travel Montage:** `0:14.0–0:48.0` (chorus drops at `+5.0s`) or `0:00.0–0:37.5` |
| **4a** | **Alex Megino Dark Discipline** | `04a_discipline_pnl_au_dd_instrumental.mp3` | **PNL** — *Au DD (Instrumental)* | 246.1s | **80** *(160 trap hats; 3.00s/bar)* | `-15.92` / `-0.60` | **None** | `0:08.3` (shaker/pulse lift), **`0:40.0`** (Heavy 808 Drop #1), **`1:28.0`** (Heavy 808 Drop #2 after LPF break) | **6s Tense Intro -> Heavy Drop:** `0:34.0–1:11.0` (drop at `+6.0s`)<br>**Underwater Build -> Drop:** `1:22.0–1:58.0` (drop at `+6.0s`) |

---

### Detailed Per-Track Cue Sheets

#### Track 1 — `01_essay_novo_amor_anchor_instrumental.mp3`
- **Absolute Path:** `C:\Users\aorus\.gemini\antigravity\scratch\from-yasin-studio\01_footage_index\music_and_sfx\01_essay_novo_amor_anchor_instrumental.mp3`
- **Artist / Title:** Novo Amor — *Anchor (Official Instrumental)* (`44.1 kHz`, stereo, `192 kbps` CBR)
- **BPM / Grid:** `58.5 BPM` (feels like `117 BPM` warm acoustic eighth-note arpeggio; `1.026s` per half-bar).
- **Audio Architecture (Heard & Verified):**
  - `0:00.0–0:46.7`: Intimate solo fingerpicked acoustic guitar. Ultra-clean, warm, zero distraction under narration.
  - `0:46.8`: Deep warm cello/bass swells in beneath the guitar (`RMS 1819 -> 6152`).
  - `1:23.4`: Expansive warm atmospheric strings + soft distant pad bloom (`RMS 5820 -> 9975`).
  - `2:46.0–3:01.9`: Stripped-back quiet acoustic breathing space (perfect under a dramatic spoken pause!).
  - `3:02.0–3:45.0`: **Full cinematic emotional lift** — warm tom drums, full strumming acoustic guitars, lush ambient swell (`RMS 1519 -> 6991`).
  - `3:46.0–4:14.5`: Serene acoustic guitar outro (ideal natural ending without hard fade).
- **Best Edit Recipes (`JackGriffithEssay`):**
  - *Classic Griffith Dry Hook -> Intimate Entry:* Keep `0:00–0:06.0` **100% dry VO**, then start track at `0:46.8` (fade in 0.4s) or `0:00.5` right as Act 2 begins.
  - *High-Emotion Climax Essay (30–45s):* Start track at `2:56.0` softly underneath the final 6 seconds of Act 1, then hit the **`3:02.0` drum/guitar lift** right on the Act 2 visual reveal!
- **Mixing & Gain:** Measured `-11.81 LUFS` (hot master with `+0.80 dBTP` — apply gentle `-1.5 dB` limiter headroom). Under `-14 LUFS` voiceover, pull track down to **`-15 dB` gain** (`~ -27 LUFS`), ducking to **`-18 dB`** during dense sentences and swelling up to **`-9 dB`** during the final 3-second visual hold.

#### Track 2a — `02a_reflection_oneheart_reidenshi_snowfall.mp3`
- **Absolute Path:** `C:\Users\aorus\.gemini\antigravity\scratch\from-yasin-studio\01_footage_index\music_and_sfx\02a_reflection_oneheart_reidenshi_snowfall.mp3`
- **Artist / Title:** Øneheart × reidenshi — *snowfall* (`48 kHz`, stereo, `210 kbps`)
- **BPM / Grid:** Beatless ambient (~`87 BPM` gentle harmonic pulse, zero drums).
- **Audio Architecture (Heard & Verified):**
  - `0:00.0–0:19.2`: Delicate soft synth-bell motif alone — airy, quiet, sacred.
  - `0:19.3–0:19.7`: **Deep warm sub-bass & dark-ambient synth swell enters** (`RMS 2276 -> 8889`). Literally identical sonic DNA to `12-iragib-faroe`.
  - `0:29.5–1:49.0`: Continuous hypnotic breathing ambient chords, zero abrupt transients, 100% voiceover-safe.
  - `1:50.0–2:03.2`: Natural serene fade to silence.
- **Best Edit Recipes (`RagibPoeticFilm`):**
  - Start track at `0:13.3` alongside `sfx_ocean_waves.mp3` or `sfx_mountain_wind.mp3`: 6 seconds of delicate bell intro -> deep warm pad blooms at **`+6.0s`** right as the 4:3 cinema frame settles on the first wide landscape!
  - Layer `sfx_sub_boom_hit.mp3` at `-14 dB` on 1–2 philosophical turning points (just like Ragib at `0:16` and `0:21`).
- **Mixing & Gain:** Measured `-12.65 LUFS`. Under `-14 LUFS` voiceover, set base gain to **`-12 dB`** (`~ -24.5 LUFS`), with gentle `-3 dB` VO ducking (`-15 dB` while speaking, `-10 dB` during 2–3s contemplation pauses).

#### Track 2b — `02b_reflection_max_richter_on_the_nature_of_daylight.mp3`
- **Absolute Path:** `C:\Users\aorus\.gemini\antigravity\scratch\from-yasin-studio\01_footage_index\music_and_sfx\02b_reflection_max_richter_on_the_nature_of_daylight.mp3`
- **Artist / Title:** Max Richter — *On the Nature of Daylight* (`48 kHz`, stereo, `243 kbps`)
- **BPM / Grid:** Beatless classical adagio (~`78 BPM` slow cello pulse).
- **Audio Architecture (Heard & Verified):**
  - `0:00.0–0:34.9`: Deep, warm solo cello & low strings — meditative, timeless, unhurried.
  - `0:35.0–1:41.9`: Mid-register viola weaves in with subtle emotional tension.
  - `1:42.0–2:30.0`: **Soaring solo violin emotional crescendo** — cinema-grade tearjerker lift without a single drum or synth.
- **Best Edit Recipes (`RagibPoeticFilm` / Quiet Faith):**
  - Use `0:00.0–0:45.0` for hushed prayer/dawn/mountain gratitude reflections paired with `sfx_forest_birdsong.mp3`.
  - Use `1:28.0–2:13.0` for a deep 45-second storytelling arc where the solo violin enters at `+14.0s` right on the core emotional revelation.
- **Mixing & Gain:** Very dynamic classical master (`-20.14 LUFS`, `-5.44 dBTP` — noticeably quieter than modern pop!). Under `-14 LUFS` voiceover, set base gain to **`-4 to -6 dB`** (`~ -25 LUFS`), ducking gently to **`-8 dB`** during speech and lifting to **`0 dB`** during quiet closing shots.

#### Track 3a — `03a_kinetic_pnl_91s_instrumental.mp3`
- **Absolute Path:** `C:\Users\aorus\.gemini\antigravity\scratch\from-yasin-studio\01_footage_index\music_and_sfx\03a_kinetic_pnl_91s_instrumental.mp3`
- **Artist / Title:** PNL — *91's (Instrumental)* (`48 kHz`, stereo, `265 kbps`)
- **BPM / Grid:** `130 BPM` (`0.462s` per beat, `1.846s` per 4-beat bar, `7.385s` per 4-bar phrase). Cut kinetic travel/brotherhood montage every 2 beats (`0.92s`) or 4 beats (`1.85s`)!
- **Audio Architecture (Heard & Verified):**
  - `0:00.0–0:02.0`: Iconic retro synth-sweep riser + pickup hit at `0:01.2`.
  - **`0:02.1`**: **Instant unmistakable 80s synth-funk French hip-hop beat drop** (`RMS 3899 -> 15011`). Crisp slap-groove bass, warm nostalgic synths, pure sunlight & brotherhood confidence.
  - `0:20.0–0:38.2`: Uplifting chord-stabs chorus progression.
  - **`0:39.4`**: **Beat Drop #2** after crisp riser (`RMS 3938 -> 15576`).
  - `1:15.5–1:25.0`: Filtered atmospheric breakdown (great for a short mid-reel slowdown or hook!).
  - **`1:25.1`**: **Beat Drop #3** (`RMS 2613 -> 10844`).
- **Best Edit Recipes (`ThompsonKineticTravel`):**
  - *Instant Kinetic Open (15–35s):* Start at `0:00.0`; hold establishing shot/title card for `2.1s` during the synth sweep -> smash-cut on **`0:02.1`** into rapid 2-beat (`0.92s`) travel/brotherhood cuts!
  - *5-Second Spoken/Text Hook -> Drop (20–40s):* Start track at `1:20.0` (filtered breakdown builds tension for `5.1s`) -> smash-cut on **`1:25.1`** full drop!
- **Mixing & Gain:** Loud master (`-10.09 LUFS`, `+2.05 dBTP`). For music-only kinetic reels, attenuate **`-4.0 dB`** (hits TikTok's `-14 LUFS` ceiling cleanly without platform limiting distortion!). If placing sparse voiceover over it, duck to **`-14 dB`** (`~ -24 LUFS`) during speech and snap back to **`-4.0 dB`** on the drop.

#### Track 3b — `03b_kinetic_tayc_le_temps.mp3`
- **Absolute Path:** `C:\Users\aorus\.gemini\antigravity\scratch\from-yasin-studio\01_footage_index\music_and_sfx\03b_kinetic_tayc_le_temps.mp3`
- **Artist / Title:** Tayc — *Le Temps* (`48 kHz`, stereo, `244 kbps`)
- **BPM / Grid:** `102 BPM` (`0.588s` per beat, `2.353s` per bar, `9.412s` per 4-bar phrase). Every section change falls cleanly on the `9.41s` phrase grid!
- **Audio Architecture (Heard & Verified):**
  - `0:00.0–0:09.4`: Silky acoustic guitar + warm vocal hums & light shaker build.
  - **`0:09.5`**: Afro-pop percussion & rhythmic vocal chant groove kicks in (`RMS 1649 -> 5441`).
  - **`0:19.0`**: **Full Afro-pop Chorus Beat Drop** — *"Oh le temps, le temps m'a réparé... le vent a bien tourné"* (clean, uplifting, healthy growth lyrics in French!).
  - **`0:38.5`**: Crisp drum-fill transition into bouncy verse groove (`RMS 6401 -> 14840`).
- **Best Edit Recipes (`ThompsonKineticTravel` — Music-Only / Text-Overlay):**
  - **IMPORTANT VOCAL RULE:** Because Tayc sings lead vocals from `0:19.0` onward, **DO NOT layer continuous narration over `0:19.0+`**. Use this track for **music-driven kinetic travel, summer brotherhood, or minimalist on-screen typography reels** (exactly like `01-nathanthmp` and `11-nathanthmp`).
  - *Best 30s Window:* `0:14.0–0:44.0` — 5.0s rhythmic Afro chant build (`0:14–0:19`) -> **unmistakable chorus drop at `+5.0s` (`0:19.0`)**!
  - *Alternative 37s Full Arc:* `0:00.0–0:37.5` (acoustic intro -> `0:09.5` percussion -> `0:19.0` full chorus -> clean exit before verse).
- **Mixing & Gain:** Hot master (`-10.50 LUFS`, `+1.43 dBTP`). Set gain to **`-3.5 dB`** for music-only TikTok playback (`-14 LUFS`, `-1.0 dBTP` safe). If placing a 3–5s spoken hook at the start, place it cleanly over `0:00–0:04.5` (or `0:00–0:09.0` ducked `-12 dB`) and stop speaking BEFORE `0:19.0`!

#### Track 4a — `04a_discipline_pnl_au_dd_instrumental.mp3`
- **Absolute Path:** `C:\Users\aorus\.gemini\antigravity\scratch\from-yasin-studio\01_footage_index\music_and_sfx\04a_discipline_pnl_au_dd_instrumental.mp3`
- **Artist / Title:** PNL — *Au DD (Instrumental)* (`48 kHz`, stereo, `237 kbps`)
- **BPM / Grid:** `80.0 BPM` (`0.750s` per beat, `3.000s` per bar, `12.000s` per 4-bar phrase; double-time trap hi-hats at `160 BPM`). Locked cleanly to whole seconds (`8.0s`, `40.0s`, `72.0s`, `88.0s`)!
- **Audio Architecture (Heard & Verified):**
  - `0:00.0–0:08.2`: Moody, hypnotic nylon-string acoustic guitar arpeggio alone — quiet nocturnal focus.
  - `0:08.3–0:39.9`: Crisp shaker/rim + warm bass pulse builds controlled discipline tension (`RMS 851 -> 2234`).
  - **`0:40.0–0:40.1`**: **MASSIVE, ULTRA-CLEAN DARK 808 BEAT DROP #1** (`RMS 3039 -> 11965`). Heavy sub-bass, razor-sharp snare, spacious dark atmosphere — zero cheesy phonk, zero vocals, zero clutter!
  - `1:12.0–1:27.9`: Moody low-pass "underwater" breakdown (feels like stepping into the gym or pre-dawn silence).
  - **`1:28.0–1:28.1`**: **MASSIVE DARK 808 BEAT DROP #2** (`RMS 1024 -> 12424`) — arguably the hardest clean drop in the entire kit!
- **Best Edit Recipes (`DarkDisciplineReel` / Alex Megino Style):**
  - *Recipe A — 6s Moody Guitar Intro -> Heavy Drop (30–40s):* Start track at **`0:34.0`**, build tension for 6.0s (optional calm low-register voiceover or silent dark-grit B-roll) -> smash-cut on **`0:40.0` (`+6.0s`)**!
  - *Recipe B — 4–6s Filtered Underwater Intro -> Massive Drop (20–38s):* Start track at **`1:22.0`** (6.0s muffled build) or **`1:24.0`** (4.0s muffled build) -> explode into clarity on **`1:28.0`**! Pairs effortlessly with `sfx_cinematic_riser_impact.mp3` aligned so its peak (`0:04.8`) lands at `1:28.0`.
- **Mixing & Gain:** Balanced master (`-15.92 LUFS`, `-0.60 dBTP`). For music-only dark discipline edits, lift gently by **`+1.5 dB`** (to `-14.4 LUFS`). Under calm masculine voiceover, pull to **`-10 dB`** (`~ -26 LUFS`) during speech and lift to **`+0.5 dB`** at the drop!

---

## 3. Natural Foley & Cinematic SFX Library (`01_footage_index\music_and_sfx\sfx\`)

All 6 clips were verified by ear for realism, zero AI/metallic hiss, and clean frequency separation.

| File Name | Absolute Path | Dur | Measured LUFS / TP | Sonic Character (Auditioned) | Best Studio Use & Recommended Mix Level |
| :--- | :--- | :-: | :-: | :--- | :--- |
| `sfx_mountain_wind.mp3` | `...\music_and_sfx\sfx\sfx_mountain_wind.mp3` | `35.0s` | `-39.57` / `-7.73` | Spacious, gentle high-altitude alpine breeze; zero clipping, zero music. | **Ragib / Alps / Mountain Essay beds.** Already quiet — mix at **`+4 to +8 dB`** (target `-32 LUFS`) under VO, or `+12 dB` in silent establishing shots. |
| `sfx_forest_birdsong.mp3` | `...\music_and_sfx\sfx\sfx_forest_birdsong.mp3` | `35.0s` | `-23.04` / `-5.08` | Crisp, vivid morning woodland birdsong with wide stereo depth. | **Quiet Faith / Dawn / Koray22 reflection beds.** Mix at **`-8 to -12 dB`** (target `-32 to -35 LUFS`) with gentle high-shelf `-2 dB @ 6 kHz` if competing with VO sibilance. |
| `sfx_city_street_hum.mp3` | `...\music_and_sfx\sfx\sfx_city_street_hum.mp3` | `28.5s` | `-18.22` / `-2.09` | Authentic European urban street ambience (soft distant French chatter, passing scooter, city hum). | **Paris/Urban essay beds & travel transitions.** Mix low at **`-14 to -18 dB`** under VO (add mild `lowpass=2500` so background voices never compete with Yasin's VO), or `-6 dB` for 2s establishing B-roll. |
| `sfx_ocean_waves.mp3` | `...\music_and_sfx\sfx\sfx_ocean_waves.mp3` | `61.1s` | `-29.51` / `-12.71` | Natural rolling shore waves (real field recording, zero artificial white-noise loop). | **Ragib Faroe / Coastline / Contemplation beds.** Mix at **`-2 to -6 dB`** (target `-32 to -35 LUFS`) under VO; gently swell to `0 dB` during silent horizon holds. |
| `sfx_cinematic_riser_impact.mp3` | `...\music_and_sfx\sfx\sfx_cinematic_riser_impact.mp3` | `5.7s` | `-29.21` / `-13.25` | Smooth dark tension riser (`0:00.0–0:04.7`) hitting a clean whoosh-impact peak at **`0:04.8–0:05.3`**. | **Hook-to-drop transitions (`DarkDisciplineReel`, `ThompsonKineticTravel`, Act 1 -> Act 2 essay pivots).** Align `0:04.8` to `dropSec`; set gain **`+8 to +12 dB`** (peak `-6 to -10 dBFS` so it feels felt, never cheap). |
| `sfx_sub_boom_hit.mp3` | `...\music_and_sfx\sfx\sfx_sub_boom_hit.mp3` | `4.3s` | `-10.88` / `-0.11` | Instant, clean deep sub-bass boom (`0:00.1`) with smooth `3.5s` cinematic decay. | **Ragib emotional/philosophical pivots** (like `12-iragib-faroe` at `0:16` & `0:21`) or dark title reveals. Attenuate **`-12 to -16 dB`** so it lands like a subtle chest thump rather than a movie trailer cliché. |

---

## 4. Studio Mixing, Loudness & Ducking Standards (TikTok / Reels Delivery)

### Master Export Targets
- **Format:** `48 kHz`, Stereo, `192–256 kbps` AAC (`-ar 48000 -ac 2 -b:a 192k`).
- **Integrated Loudness:** **`-14.0 LUFS` (±0.5 LU)** — matches TikTok & Instagram Reels normalization so the platform never crushes your dynamics.
- **True Peak Ceiling:** **`-1.0 dBTP`** (hard limit at `-1.0 dB` to prevent AAC encoding distortion on phone speakers).

### Voiceover-Led Mix Architecture (`JackGriffithEssay` & `RagibPoeticFilm`)
1. **Voiceover Bus (Hero — Anchor at `-14 LUFS`):**
   - High-pass filter at `80 Hz` (removes mic rumble/handling noise).
   - Gentle warmth presence: subtle `-2 dB` cut around `250–320 Hz` if boomy, `+1.5 dB` air shelf at `10 kHz`, light compression (`3:1`, attack `10ms`, release `80ms`, `3–4 dB` GR).
2. **Music Bed Bus (Support — `-25 to -29 LUFS` under speech):**
   - **Dry Hook Rule (`JackGriffithEssay`):** Keep music muted (`0.0` gain) for the first `5.0–7.0s` while Yasin delivers the thesis hook. Enter cleanly on the breath after the hook (`0.3–0.5s` fade-in).
   - **Smooth Automatic Ducking (`studio_engine` `AudioMixer`):**
     - Attack (duck down before speech): `150–250ms` (starts dipping ~`100ms` before VO onset).
     - Hold: `200ms` (prevents pumping between words!).
     - Release (swell back up during pauses/outro): `600–900ms` (silky, cinematic breathing).
     - Duck depth: **`-6 to -9 dB`** below resting bed (so music sits `12–16 dB` below VO while speaking, then blooms gracefully in 2–3s silent landscape holds and the final 3s closing shot!).
   - **Midrange Clarity Carve (`studio_engine` `vocalPocketEq: true`):** Carve the exact Herman Huang vocal pocket (`1.8 kHz -4.5 dB Q=0.9`, `3.2 kHz -2.5 dB Q=1.4`) on the music bus whenever voiceover is active (already automated in `studio_engine/scripts/prep_audio.mjs` via `vocalPocketEq: true`) — lets Yasin's calm voice stay effortlessly intelligible on tiny phone speakers without over-ducking bass warmth.
3. **Natural Foley Bed Bus (`-31 to -35 LUFS`):**
   - Always subtly present in `RagibPoeticFilm`, optional on outdoor B-roll in `JackGriffithEssay`. Use subtle stereo panning (`pan: -0.18 / +0.18` in `studio_engine`) and `0.35–0.55s` J/L-cut bridges across shots.
   - Roll off below `100 Hz` (prevents wind/waves muddying the music sub-bass) and gentle `-2 dB` dip at `2.5 kHz` under speech.

### Music-Only / Kinetic Mix Architecture (`ThompsonKineticTravel` & `DarkDisciplineReel`)
1. **Music Bus (Hero — Anchor at `-14.0 LUFS`):**
   - Apply per-track gain normalization from Section 2 (`-4.0 dB` on `PNL - 91's`, `-3.5 dB` on `Tayc - Le Temps`, `+1.5 dB` on `PNL - Au DD`) so every export hits `-14 LUFS` cleanly.
   - **Cut-on-Drop Tolerance:** Lock the primary visual smash-cut within **`±1 frame (±33ms at 30fps)`** of the exact drop timestamps documented above (`0:02.1`, `0:19.0`, `0:40.0`, `1:28.0`).
   - **Optional 0.2s Pre-Drop Silence Trick:** For extra impact on `DarkDisciplineReel` or `ThompsonKineticTravel`, dipping the intro audio `-6 dB` (or cutting foley dead) for the final `150–200ms` right before the drop makes the bass hit feel twice as loud on phone speakers.
2. **Short Intro Hook + Music Takeover Hybrid:**
   - If Yasin speaks a 3–5s opening line over a kinetic/discipline reel, keep music ducked to `-24 LUFS` during `0:00–0:05`, finish the last syllable `0.3s` BEFORE the drop, and snap music cleanly up to `-14 LUFS` right on the drop transient!

### Ready-to-Use FFmpeg Loudness & EQ Snippet (Reference for `studio_engine` / Post-Master)
```bash
# Example: Carve 2.2kHz voice pocket on music bed + smooth fade-in/out before final -14 LUFS loudnorm
ffmpeg -i music.mp3 -af "equalizer=f=2200:t=q:w=1.2:g=-3,afade=t=in:st=0:d=0.4" -ar 48000 -ac 2 music_vo_ready.wav

# Final broadcast loudness pass on rendered video audio (-14 LUFS, -1.0 dBTP)
ffmpeg -i render_raw.mp4 -c:v copy -af "loudnorm=I=-14:TP=-1.0:LRA=9" -c:a aac -b:a 192k -ar 48000 render_master.mp4
```

---

## 5. Folder Inventory Checklist

- `C:\Users\aorus\.gemini\antigravity\scratch\from-yasin-studio\tools\yt-dlp.exe` (`v2026.12.12`)
- `C:\Users\aorus\.gemini\antigravity\scratch\from-yasin-studio\00_brain\AUDIO_MUSIC_KIT.md` (this doc)
- `C:\Users\aorus\.gemini\antigravity\scratch\from-yasin-studio\01_footage_index\music_and_sfx\`
  - `01_essay_novo_amor_anchor_instrumental.mp3`
  - `02a_reflection_oneheart_reidenshi_snowfall.mp3`
  - `02b_reflection_max_richter_on_the_nature_of_daylight.mp3`
  - `03a_kinetic_pnl_91s_instrumental.mp3`
  - `03b_kinetic_tayc_le_temps.mp3`
  - `04a_discipline_pnl_au_dd_instrumental.mp3`
  - `sfx\sfx_mountain_wind.mp3`
  - `sfx\sfx_forest_birdsong.mp3`
  - `sfx\sfx_city_street_hum.mp3`
  - `sfx\sfx_ocean_waves.mp3`
  - `sfx\sfx_cinematic_riser_impact.mp3`
  - `sfx\sfx_sub_boom_hit.mp3`
