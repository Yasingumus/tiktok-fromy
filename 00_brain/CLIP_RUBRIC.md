# From Yasin — Footage Screening & Clip Rubric (Locked)

> **Golden Rule:** Never modify or delete originals. Always work on small copies in batches of **30–50 videos max**. Never scan all 1,797 iCloud files at once.

---

## Stage 1 — Fast Technical Pre-Filter (Python + FFmpeg)

Automatically **skip or flag** before creative review:
- **Still photos** (video files only for now)
- **Duration < 3.0 seconds** (too short for calm pacing)
- **Low resolution / heavy compression** (e.g., < 720p or heavily compressed WhatsApp/social re-encodes)
- **Extreme camera shake** (FFmpeg `vidstabdetect` / motion variance check to flag jittery handheld clips)

---

## Stage 2 — Creative & Audio Screening (Watch + Listen)

Every clip that passes Stage 1 is watched and listened to in full, then scored **1–5** on three visual criteria plus a mandatory **Audio Flag**:

### Visual Scores (1–5)
1. **Stability:** Smooth, locked-off, or intentional movement (5) vs. distracting handheld jitter (1).
2. **Light & Texture:** Natural light, depth, rich contrast, golden/overcast mood (5) vs. flat, blown-out sky, or harsh fluorescent glare (1).
3. **Composition:** Clean framing, breathing room, feels like a still film frame (5) vs. cluttered, tilted, or accidental framing (1).

### Mandatory Audio Flag (Tag Every Clip)
- `CLEAN_AMBIENT` — Usable natural sound (wind, street, water, footsteps, quiet room).
- `SPEECH` — Background voices, conversation, or talking.
- `MUSIC` — Background music playing in the environment.
- `QURAN_RECITATION` — **RESTRICTED.** Flag immediately. Never cut, trim, or include in any edit without Yasin's explicit approval.

---

## Pass Threshold (Calibrated After Block 2)
- **Strong / Usable:** Average visual score >= 3.5, no single score below 3, and clean/manageable audio.
- **Talking-to-Camera Rule:** Do NOT auto-reject clips where Yasin is talking to the camera—if the setting, light, or feeling is strong, keep it as a **muted B-roll** option (`SPEECH` tag).
- **Reject:** Any visual score <= 2, dual-camera PiP overlays, harsh fluorescent indoor glare, power-line clutter, or unusable shake.
