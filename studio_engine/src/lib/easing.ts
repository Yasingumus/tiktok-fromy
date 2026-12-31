import { Easing, staticFile } from 'remotion';

/**
 * TikTok / Reels 9:16 Safe Zones (1080x1920)
 * Keeps all typography cleanly away from top status bar, right engagement icons,
 * and bottom description/audio overlay.
 */
export const SAFE_ZONE = {
  top: 230,
  bottom: 340,
  left: 72,
  right: 132, // extra clearance on right for TikTok like/comment/share rail
  centerPaddingX: 92,
} as const;

/** Cinema-grade easing curves */
export const CINEMA_EASE = {
  /** Smooth editorial deceleration (Apple/DaVinci style) */
  easeOutExpo: Easing.bezier(0.16, 1, 0.3, 1),
  /** Crisp pop settle with zero cheap bounce */
  editorialPop: Easing.bezier(0.22, 1, 0.36, 1),
  /** Slow poetic fade (Ragib) */
  poeticBreath: Easing.bezier(0.4, 0, 0.2, 1),
  /** Punchy beat-drop zoom settle (Nathan Thompson / Alex Megino) */
  beatPunch: Easing.bezier(0.12, 0.92, 0.22, 1),
} as const;

/** Editorial warm-white color palette */
export const STUDIO_COLORS = {
  ivory: '#F7F4EE',
  softCream: '#EFECE5',
  mutedSand: '#D7D0C4',
  warmGold: '#E8C58E',
  deepMatte: '#08080A',
} as const;

/**
 * Resolve any media source string cleanly:
 * - http:// or https:// -> used directly (e.g. from render.mjs local asset server)
 * - otherwise -> resolved via Remotion staticFile() relative to studio_engine/public/
 */
export function resolveMediaSrc(src: string): string {
  if (/^https?:\/\//i.test(src) || src.startsWith('data:')) {
    return src;
  }
  const clean = src.replace(/^\/+/, '');
  return staticFile(clean);
}

/**
 * Compute total duration of a ShotSpec array in seconds
 */
export function sumShotDurations(shots: Array<{ durationSec: number }>): number {
  return shots.reduce((acc, s) => acc + Math.max(0, s.durationSec), 0);
}
