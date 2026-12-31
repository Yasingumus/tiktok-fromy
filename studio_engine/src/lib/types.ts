/**
 * From Yasin Studio Engine — Data-Driven JSON Specification Schemas
 * All 4 Remotion compositions are driven purely by JSON specs so video editors
 * can craft distinct films without touching engine internals.
 */

export type AspectFrameMode =
  | 'full-9:16'
  | '4:3-window'
  | '4:5-window'
  | 'cinematic-letterbox';

export interface KenBurnsSpec {
  fromScale?: number;
  toScale?: number;
  fromX?: number; // px offset
  toX?: number;
  fromY?: number;
  toY?: number;
}

export interface ShotSpec {
  /** Path relative to public/ (e.g. "clips/shot01.mp4") OR absolute path (auto-served by render.mjs) OR http(s) URL */
  src: string;
  /** Duration this shot plays on the timeline (seconds) */
  durationSec: number;
  /** Offset into the source clip (seconds, default 0) */
  startFromSec?: number;
  /** Playback rate (e.g. 0.85 for subtle slow-mo, default 1.0) */
  playbackRate?: number;
  /** Native clip audio volume (0 = muted, default 0 for clean B-roll) */
  volume?: number;
  /** Subtle Ken Burns zoom/pan over the shot's duration (pass false to strictly lock scale = 1.0) */
  kenBurns?: KenBurnsSpec | false;
  /** Micro-punch zoom on cut entry (1.06 -> 1.00 fast ease-out, ideal for beat-locked cuts) */
  microPunch?: boolean;
  /** Micro-punch initial scale override (default 1.065) */
  microPunchScale?: number;
  /** CSS object-position (default "center center") */
  objectPosition?: string;
  /** Optional subtle CSS color finish tweak on top of prepped LUT clip */
  cssFilter?: string;
  /** Rhythmic grounded charcoal-olive contrast cut (sat=0.48, honoring Yasin's Hard No on stark B&W) */
  mutedCharcoalOlive?: boolean;
  /** Optional brief warm optical flash / light leak on cut entry (0..1, default 0) */
  cutFlash?: number;
}

export interface DuckWindow {
  startSec: number;
  endSec: number;
  /** Target multiplier during ducking (e.g. 0.25 means duck to 25% of track volume) */
  duckTo: number;
  /** Fade ramp duration in seconds (default 0.28) */
  rampSec?: number;
}

export interface AudioTrackSpec {
  /** Path relative to public/ OR absolute local path (auto-served by render.mjs) */
  src: string;
  /** When this audio enters the composition timeline (seconds, default 0) */
  startSec?: number;
  /** Trim offset inside the audio file (seconds, default 0) */
  trimStartSec?: number;
  /** Optional duration limit on timeline (seconds; defaults to end of composition) */
  durationSec?: number;
  /** Base volume (0..1.5, default 1.0) */
  volume?: number;
  /** Fade-in duration in seconds (default 0) */
  fadeInSec?: number;
  /** Fade-out duration in seconds (default 0) */
  fadeOutSec?: number;
  /** Apply Herman Huang vocal pocket EQ carving (1.8kHz -4.5dB, 3.2kHz -2.5dB) automatically in render.mjs */
  vocalPocketEq?: boolean;
  /** Optional stereo pan (-0.25..0.25) for J/L-cut foley layers (processed automatically in render.mjs) */
  pan?: number;
  /** Smooth volume ducking windows (e.g. duck music while voiceover speaks) */
  duckWindows?: DuckWindow[];
}

export interface AudioMixSpec {
  music?: AudioTrackSpec;
  voiceover?: AudioTrackSpec | AudioTrackSpec[];
  foley?: AudioTrackSpec[];
}

export interface FilmFinishSpec {
  /** Animated celluloid grain opacity (0..0.25, default 0.085) */
  grainOpacity?: number;
  /** Optical radial vignette strength (0..1, default 0.48) */
  vignetteStrength?: number;
  /** Subtle warm highlight bloom / halation haze overlay (0..0.3, default 0.06) */
  halationOverlay?: number;
  /** Subtle warm film print tint wash (0..0.15, default 0.03) */
  warmWash?: number;
  /** Optional subtle edge light-leak glow on major cuts */
  lightLeakOpacity?: number;
}

export interface CaptionCue {
  /** 1-2 line phrase (2-6 words ideal; use \n for deliberate line break) */
  text: string;
  startSec: number;
  endSec: number;
  /** Optional words inside text to render italic or accented */
  emphasisWords?: string[];
  /** Override caption style for this cue */
  fontStyle?: 'bold-serif' | 'editorial-sans' | 'jack-instant' | 'humanist-sans' | 'italic-serif';
  /** Optional font size override in px */
  fontSize?: number;
  /** Optional vertical position override */
  position?: 'center' | 'lower-center' | 'bottom-safe' | 'upper-center';
}

/* ============================================================================
 * 1. JackGriffithEssay
 * Dry opening hero shot with accumulating editorial poster typography ->
 * hard cut on music drop -> beat/phrase-synced captions + slow Ken Burns
 * ============================================================================ */

export interface PosterWordSpec {
  text: string;
  /** Exact second when this word pops onto the poster */
  atSec: number;
  /** Typographic scale preset or exact px */
  size?: 'sm' | 'md' | 'lg' | 'xl' | number;
  /** Font family choice: tight grotesque sans (default) or italic editorial serif accent */
  font?: 'sans' | 'serif' | 'instrument-serif';
  weight?: number;
  italic?: boolean;
  /** Optional custom hex color (overrides ink preset) */
  color?: string;
  /** 2-zone luminance-adaptive ink (Jack Griffith): "dark" (#0A0A0A over bright sky) or "light" (#FFFFFF over dark ground) */
  ink?: 'light' | 'dark';
  /** Optional letter-spacing override (default -0.07em for Jack grotesque) */
  letterSpacing?: string;
}

export interface PosterLineSpec {
  words: PosterWordSpec[];
  align?: 'left' | 'center' | 'right';
  /** Default 2-zone ink for all words on this line ("dark" over bright sky, "light" over dark foreground) */
  ink?: 'light' | 'dark';
  /** Extra vertical margin above this line (px) */
  marginTop?: number;
}

export interface JackGriffithEssaySpec extends Record<string, unknown> {
  fps?: number;
  width?: number;
  height?: number;
  /** Total video duration (if omitted, computed from hook + body shots) */
  durationSec?: number;
  /** Exact second of the music drop / transition from dry hook to essay body */
  dropSec: number;
  /** Hero shot playing during Act 1 dry hook (0 .. dropSec) */
  hookShot: ShotSpec;
  /** Word-by-word accumulating editorial poster layout during the dry hook */
  posterLines: PosterLineSpec[];
  /** Overall poster alignment & horizontal padding */
  posterConfig?: {
    align?: 'left' | 'center';
    paddingX?: number;
    maxWidth?: number;
    /** Subtle dark readability scrim behind light ink zone (default 0 when using 2-zone dark/light ink, or 0.22) */
    scrimStrength?: number;
    /** Case transform: Jack Griffith signature is strictly lowercase (default true) */
    lowercase?: boolean;
    uppercase?: boolean;
    /** Word entrance animation: "instant" (0ms authentic Jack Griffith hard-cut snap, default) or "spring" */
    animation?: 'instant' | 'spring';
    /** Subtle vertical anchor offset in px (default -40 so it sits cleanly above TikTok bottom UI) */
    offsetY?: number;
  };
  /** Act 2 essay shots starting right at dropSec */
  bodyShots: ShotSpec[];
  /** Phrase-level captions during Act 2 (supports Yasin's Bold Serif or Jack's instant grotesque) */
  captions: CaptionCue[];
  /** Default caption style for Act 2 ("bold-serif" = Yasin locked style, "jack-instant" = pure Jack 0ms lowercase, "editorial-sans") */
  captionStyle?: 'bold-serif' | 'jack-instant' | 'editorial-sans';
  /** Disable all automatic Ken Burns zoom/pan across Act 1 & Act 2 (locks scale = 1.0) */
  disableKenBurns?: boolean;
  /** Optional subtle end-card whisper (last 1.5s) */
  endSignature?: string;
  audio?: AudioMixSpec;
  film?: FilmFinishSpec;
}

/* ============================================================================
 * 2. RagibPoeticFilm
 * Slow, breathing 3-4s shots, optional framed 4:3 cinema window or full 9:16,
 * subtle small bottom subtitles with smooth fade-in/out, layered foley + VO + swell
 * ============================================================================ */

export interface RagibTitleCardSpec {
  text: string;
  subtitle?: string;
  startSec: number;
  endSec: number;
  font?: 'instrument-serif' | 'cormorant' | 'playfair';
}

export interface RagibPoeticFilmSpec extends Record<string, unknown> {
  fps?: number;
  width?: number;
  height?: number;
  durationSec?: number;
  /** Full 9:16 or framed 4:3 / 4:5 cinema window */
  frameMode?: AspectFrameMode;
  /** Matte background hex when using 4:3 or 4:5 frameMode (default #08080A) */
  matteColor?: string;
  /** Subtle Ragib top-35% graduated sky ND recovery overlay (0..0.4, default 0.16) */
  skyNdStrength?: number;
  /** Slow breathing shots (typically 3.0 - 4.5s each) */
  shots: ShotSpec[];
  /** Disable all automatic Ken Burns zoom/pan (locks scale = 1.0) */
  disableKenBurns?: boolean;
  /** Optional quiet centered poetic title/chapter cue */
  titleCard?: RagibTitleCardSpec;
  /** Subtle small bottom subtitles (fade-in/out, calm humanist sans or quiet serif) */
  subtitles: CaptionCue[];
  subtitleStyle?: {
    font?: 'dm-sans' | 'inter' | 'playfair' | 'cormorant';
    fontSize?: number; // default 36
    color?: string;    // default #F4F1EA
    bottomOffsetPx?: number; // default 300 (above TikTok caption zone)
    fadeSec?: number;  // default 0.35
  };
  audio?: AudioMixSpec;
  film?: FilmFinishSpec;
}

/* ============================================================================
 * 3. ThompsonKineticTravel
 * Calm opening shot with clean centered quoted hook -> exact beat-drop cut ->
 * zero-text rapid beat-locked montage with subtle micro-punch zoom/motion energy
 * ============================================================================ */

export interface ThompsonKineticTravelSpec extends Record<string, unknown> {
  fps?: number;
  width?: number;
  height?: number;
  durationSec?: number;
  /** Exact beat-drop second where montage begins */
  dropSec: number;
  /** Calm opening shot(s) before beat drop */
  hookShots: ShotSpec[];
  /** Centered quoted hook displayed calmly during Act 1 */
  hookQuote: {
    text: string;
    attribution?: string;
    startSec?: number; // default 0.25
    endSec?: number;   // default dropSec
    font?: 'playfair' | 'inter' | 'instrument-serif';
    fontSize?: number; // default 58
    showQuotes?: boolean; // default true
    scrimStrength?: number; // default 0.34
  };
  /** Rapid beat-locked shots starting at dropSec (zero text clutter!) */
  montageShots: ShotSpec[];
  /** Enable automatic micro-punch zoom on every montage cut (default true) */
  autoMicroPunch?: boolean;
  /** Subtle warm optical cut flash on the exact beat drop (default true) */
  dropFlash?: boolean;
  /** Optional quiet closing line over final shot only (keep omitted for pure zero-text montage) */
  closingWhisper?: {
    text: string;
    startSec: number;
    endSec: number;
  };
  audio?: AudioMixSpec;
  film?: FilmFinishSpec;
}

/* ============================================================================
 * 4. DarkDisciplineReel
 * High-contrast dark cinematic aesthetic (Alex Megino / From Yasin feel),
 * rhythmic cuts synced to bass/percussion, minimal bold editorial typography,
 * subtle film grain & light leaks/vignette
 * ============================================================================ */

export interface DisciplineTitleCue {
  text: string;
  subtext?: string;
  startSec: number;
  endSec: number;
  /** "editorial-bold" (Inter 500/800), "bold-serif" (Playfair 700), "koray-hook" (condensed Oswald 700), "koray-serif" (classic 76px Serif reveal), or "minimal-micro" */
  variant?: 'editorial-bold' | 'bold-serif' | 'koray-hook' | 'koray-serif' | 'minimal-micro';
  position?: 'center' | 'lower-center' | 'upper-center';
  fontSize?: number;
}

export interface DarkDisciplineReelSpec extends Record<string, unknown> {
  fps?: number;
  width?: number;
  height?: number;
  durationSec?: number;
  /** Rhythmic shots synced to percussion/bass */
  shots: ShotSpec[];
  /** Minimal bold editorial typography cues (restraint is key) */
  titles: DisciplineTitleCue[];
  /** Timestamps (in seconds) of heavy bass/percussion hits for subtle luminance pulse / micro-impact */
  beatHitsSec?: number[];
  /** Timestamps (in seconds) for subtle warm amber film edge light-leaks */
  lightLeakSec?: number[];
  /** Default micro-punch on cuts (default true, subtle 1.045 -> 1.0) */
  subtleCutPunch?: boolean;
  audio?: AudioMixSpec;
  film?: FilmFinishSpec;
}
