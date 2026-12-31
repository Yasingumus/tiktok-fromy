import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import type { FilmFinishSpec } from '../lib/types';

interface FilmOverlaysProps {
  film?: FilmFinishSpec;
  /** Optional timestamps (sec) where a subtle warm amber film edge light-leak blooms */
  lightLeakSec?: number[];
  /** Optional timestamps (sec) where a brief 3-frame warm optical flash lands (e.g. beat drop) */
  flashSec?: number[];
}

/**
 * Real-time procedural 35mm cinema craft overlays:
 *  - Organic animated celluloid grain (updates at authentic 15fps cadence)
 *  - Smooth multi-stop optical lens vignette
 *  - Subtle warm film print highlight haze / halation ambience
 *  - Optional subtle edge light-leaks & beat-drop optical flash
 */
export const FilmOverlays: React.FC<FilmOverlaysProps> = ({
  film,
  lightLeakSec = [],
  flashSec = [],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = frame / fps;

  const grainOpacity = film?.grainOpacity ?? 0.08;
  const vignetteStrength = film?.vignetteStrength ?? 0.45;
  const halationOverlay = film?.halationOverlay ?? 0.05;
  const warmWash = film?.warmWash ?? 0.025;
  const lightLeakMax = film?.lightLeakOpacity ?? 0.28;

  // Authentic celluloid grain cadence: step every 2 frames (~15fps grain refresh)
  const grainSeed = (Math.floor(frame / 2) * 37) % 997;

  // Compute subtle warm amber edge light-leak intensity near any trigger timestamp
  let leakIntensity = 0;
  for (const t of lightLeakSec) {
    const dt = timeSec - t;
    if (dt >= -0.15 && dt <= 0.65) {
      const env =
        dt < 0
          ? interpolate(dt, [-0.15, 0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
          : interpolate(dt, [0, 0.65], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
      leakIntensity = Math.max(leakIntensity, env * env);
    }
  }

  // Compute crisp 4-frame optical warm flash on beat-drop impacts
  let flashIntensity = 0;
  for (const t of flashSec) {
    const dt = timeSec - t;
    if (dt >= 0 && dt <= 0.16) {
      const env = interpolate(dt, [0, 0.03, 0.16], [0.9, 1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      flashIntensity = Math.max(flashIntensity, env);
    }
  }

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {/* 1. Subtle warm film print wash */}
      {warmWash > 0.001 && (
        <AbsoluteFill
          style={{
            background:
              'linear-gradient(180deg, rgba(255, 214, 165, 0.25) 0%, rgba(18, 28, 32, 0.12) 100%)',
            opacity: warmWash,
            mixBlendMode: 'soft-light',
          }}
        />
      )}

      {/* 2. Subtle atmospheric halation bloom ambience */}
      {halationOverlay > 0.001 && (
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(ellipse 85% 65% at 50% 35%, rgba(255, 198, 145, 0.24) 0%, rgba(255, 130, 80, 0.08) 45%, rgba(0, 0, 0, 0) 78%)',
            opacity: halationOverlay,
            mixBlendMode: 'screen',
          }}
        />
      )}

      {/* 3. Optical lens vignette (soft multi-stop falloff, never harsh black oval) */}
      {vignetteStrength > 0.001 && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse 92% 86% at 50% 48%, rgba(0,0,0,0) 46%, rgba(6,6,10,${(
              vignetteStrength * 0.42
            ).toFixed(3)}) 78%, rgba(4,4,8,${(vignetteStrength * 0.88).toFixed(3)}) 100%)`,
          }}
        />
      )}

      {/* 4. Optional delicate warm amber edge light-leak */}
      {leakIntensity > 0.005 && (
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(circle at 92% 24%, rgba(255, 140, 56, 0.72) 0%, rgba(255, 84, 34, 0.34) 28%, rgba(255, 200, 120, 0.12) 52%, rgba(0,0,0,0) 72%)',
            opacity: leakIntensity * lightLeakMax,
            mixBlendMode: 'screen',
          }}
        />
      )}

      {/* 5. Optional crisp optical beat-drop warm flash */}
      {flashIntensity > 0.005 && (
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(255, 232, 198, 0.42) 0%, rgba(255, 165, 95, 0.18) 65%, rgba(0,0,0,0) 100%)',
            opacity: flashIntensity * 0.38,
            mixBlendMode: 'screen',
          }}
        />
      )}

      {/* 6. Organic animated 35mm celluloid film grain */}
      {grainOpacity > 0.001 && (
        <AbsoluteFill
          style={{
            opacity: grainOpacity,
            mixBlendMode: 'overlay',
          }}
        >
          <svg
            width="100%"
            height="100%"
            xmlns="http://www.w3.org/2000/svg"
            style={{ display: 'block', width: '100%', height: '100%' }}
          >
            <filter id={`yasin-grain-${grainSeed}`}>
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.72"
                numOctaves="3"
                seed={grainSeed}
                stitchTiles="stitch"
              />
              <feColorMatrix type="saturate" values="0.18" />
            </filter>
            <rect
              width="100%"
              height="100%"
              filter={`url(#yasin-grain-${grainSeed})`}
            />
          </svg>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/**
 * Clean, invisible-feeling readability scrim behind editorial typography
 * so white text stays razor-crisp over sunlit snow or bright skies without ugly boxes.
 */
export const ReadabilityScrim: React.FC<{
  strength?: number;
  variant?: 'center' | 'bottom' | 'full-poster';
}> = ({ strength = 0.4, variant = 'center' }) => {
  if (strength <= 0.001) return null;

  let background: string;
  if (variant === 'bottom') {
    background = `linear-gradient(180deg, rgba(0,0,0,0) 52%, rgba(5,6,9,${(
      strength * 0.65
    ).toFixed(3)}) 78%, rgba(4,5,8,${(strength * 0.95).toFixed(3)}) 100%)`;
  } else if (variant === 'full-poster') {
    background = `radial-gradient(ellipse 76% 48% at 44% 48%, rgba(5,6,9,${(
      strength * 0.85
    ).toFixed(3)}) 0%, rgba(5,6,9,${(strength * 0.36).toFixed(3)}) 46%, rgba(0,0,0,0) 78%)`;
  } else {
    background = `radial-gradient(ellipse 88% 42% at 50% 50%, rgba(5,6,9,${(
      strength * 0.72
    ).toFixed(3)}) 0%, rgba(5,6,9,${(strength * 0.25).toFixed(3)}) 55%, rgba(0,0,0,0) 85%)`;
  }

  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        background,
      }}
    />
  );
};
