import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { AudioMixer } from '../components/AudioMixer';
import { FilmOverlays, ReadabilityScrim } from '../components/FilmOverlays';
import { ShotSequence } from '../components/ShotSequence';
import { CINEMA_EASE, SAFE_ZONE, STUDIO_COLORS } from '../lib/easing';
import { FONT_FAMILIES, useStudioFonts } from '../lib/fonts';
import type { DarkDisciplineReelSpec } from '../lib/types';

/**
 * DarkDisciplineReel (Alex Megino / From Yasin Healthy Masculinity aesthetic):
 * - High-contrast dark cinematic grade + rhythmic percussion-synced cuts
 * - Subtle bass-hit luminance & micro-scale pulse on specified beatHitsSec
 * - Ultra-restrained, minimal bold editorial typography
 * - Organic 35mm film grain, deep vignette & delicate warm edge light-leaks
 */
export const DarkDisciplineReel: React.FC<DarkDisciplineReelSpec> = (spec) => {
  useStudioFonts();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = frame / fps;

  // Subtle bass/percussion hit impact (micro scale + crisp contrast breathe)
  let beatPulse = 0;
  for (const hit of spec.beatHitsSec ?? []) {
    const dt = timeSec - hit;
    if (dt >= 0 && dt <= 0.22) {
      const env = interpolate(dt, [0, 0.22], [1, 0], {
        easing: CINEMA_EASE.beatPunch,
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      beatPulse = Math.max(beatPulse, env);
    }
  }

  const pulseScale = 1 + beatPulse * 0.018;
  const pulseBrightness = 1 + beatPulse * 0.07;

  // Find active minimal editorial title cue
  const activeTitle = (spec.titles ?? []).find(
    (t) => timeSec >= t.startSec && timeSec <= t.endSec
  );

  let titleEl: React.ReactNode = null;
  if (activeTitle) {
    const local = timeSec - activeTitle.startSec;
    const dur = Math.max(0.15, activeTitle.endSec - activeTitle.startSec);

    const fadeIn = interpolate(local, [0, Math.min(0.22, dur * 0.3)], [0, 1], {
      easing: CINEMA_EASE.easeOutExpo,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const fadeOut = interpolate(local, [Math.max(0, dur - 0.18), dur], [1, 0], {
      easing: CINEMA_EASE.poeticBreath,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const opacity = fadeIn * fadeOut;
    const translateY = interpolate(local, [0, 0.28], [16, 0], {
      easing: CINEMA_EASE.easeOutExpo,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

    const variant = activeTitle.variant ?? 'editorial-bold';
    const pos = activeTitle.position ?? 'center';

    let fontFamily: string = FONT_FAMILIES.sansHeavy;
    let fontWeight = 500;
    let fontSize = activeTitle.fontSize ?? 36;
    let letterSpacing = '-0.02em';
    let textTransform: React.CSSProperties['textTransform'] = 'none';

    if (variant === 'bold-serif') {
      fontFamily = FONT_FAMILIES.serifBold;
      fontWeight = 700;
      fontSize = activeTitle.fontSize ?? 56;
      letterSpacing = '-0.02em';
    } else if (variant === 'koray-hook') {
      fontFamily = FONT_FAMILIES.sansOswald;
      fontWeight = 700;
      fontSize = activeTitle.fontSize ?? 42;
      letterSpacing = '-0.02em';
      textTransform = 'lowercase';
    } else if (variant === 'koray-serif') {
      fontFamily = FONT_FAMILIES.serifCormorant;
      fontWeight = 500;
      fontSize = activeTitle.fontSize ?? 78;
      letterSpacing = '-0.01em';
    } else if (variant === 'minimal-micro') {
      fontFamily = FONT_FAMILIES.sansHeavy;
      fontWeight = 600;
      fontSize = activeTitle.fontSize ?? 28;
      letterSpacing = '0.26em';
      textTransform = 'uppercase';
    }

    const justifyContent =
      pos === 'upper-center'
        ? 'flex-start'
        : pos === 'lower-center'
          ? 'flex-end'
          : 'center';

    titleEl = (
      <AbsoluteFill
        style={{
          justifyContent,
          alignItems: 'center',
          paddingLeft: SAFE_ZONE.centerPaddingX,
          paddingRight: SAFE_ZONE.centerPaddingX,
          paddingTop: pos === 'upper-center' ? 420 : 0,
          paddingBottom: pos === 'lower-center' ? 440 : 60,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            maxWidth: 880,
            textAlign: 'center',
            opacity,
            transform: `translate3d(0, ${translateY.toFixed(2)}px, 0)`,
          }}
        >
          <div
            style={{
              fontFamily,
              fontWeight,
              fontSize,
              letterSpacing,
              textTransform,
              lineHeight: 1.08,
              color: STUDIO_COLORS.ivory,
              whiteSpace: 'pre-line',
              textShadow: '0 4px 24px rgba(0,0,0,0.72), 0 12px 44px rgba(0,0,0,0.45)',
              WebkitFontSmoothing: 'antialiased',
            }}
          >
            {activeTitle.text}
          </div>
          {activeTitle.subtext && (
            <div
              style={{
                marginTop: 18,
                fontFamily: FONT_FAMILIES.sansHumanist,
                fontSize: 24,
                fontWeight: 500,
                letterSpacing: '0.20em',
                textTransform: 'uppercase',
                color: STUDIO_COLORS.mutedSand,
                opacity: 0.9,
                textShadow: '0 2px 12px rgba(0,0,0,0.8)',
              }}
            >
              {activeTitle.subtext}
            </div>
          )}
        </div>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: STUDIO_COLORS.deepMatte }}>
      {/* Rhythmic Dark Cinematic Footage Layer with Beat-Hit Micro Pulse */}
      <AbsoluteFill
        style={{
          transform: `scale(${pulseScale.toFixed(4)})`,
          filter: beatPulse > 0.01 ? `brightness(${pulseBrightness.toFixed(3)})` : undefined,
        }}
      >
        <ShotSequence
          shots={spec.shots}
          defaultKenBurns={false}
          defaultMicroPunch={spec.subtleCutPunch ?? true}
          defaultMicroPunchScale={1.045}
        />
      </AbsoluteFill>

      {/* Subtle readability center scrim only while minimal title is visible */}
      {activeTitle && <ReadabilityScrim strength={0.32} variant="center" />}
      {titleEl}

      {/* Deep moody vignette, organic grain & delicate warm amber edge light-leaks */}
      <FilmOverlays
        film={{
          grainOpacity: 0.1,
          vignetteStrength: 0.62,
          halationOverlay: 0.04,
          warmWash: 0.01,
          lightLeakOpacity: 0.3,
          ...spec.film,
        }}
        lightLeakSec={spec.lightLeakSec ?? []}
      />

      {/* Heavy Dark Groove / Percussion + Foley */}
      <AudioMixer audio={spec.audio} />
    </AbsoluteFill>
  );
};
