import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { AudioMixer } from '../components/AudioMixer';
import { CaptionRenderer } from '../components/CaptionRenderer';
import { FilmOverlays, ReadabilityScrim } from '../components/FilmOverlays';
import { ShotSequence } from '../components/ShotSequence';
import { CINEMA_EASE, STUDIO_COLORS } from '../lib/easing';
import { FONT_FAMILIES, useStudioFonts } from '../lib/fonts';
import type { RagibPoeticFilmSpec } from '../lib/types';

/**
 * RagibPoeticFilm (@meliorstudios aesthetic):
 * - Unhurried 3-4.5s breathing shots with whisper-slow drift
 * - Optional framed 4:3 or 4:5 cinema window OR full 9:16 with soft letterbox
 * - Subtle, small bottom subtitles with slow poetic fade-in/out
 * - Layered natural foley bridging across cuts + calm voiceover + atmospheric swell
 */
export const RagibPoeticFilm: React.FC<RagibPoeticFilmSpec> = (spec) => {
  useStudioFonts();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = frame / fps;

  const frameMode = spec.frameMode ?? 'full-9:16';
  const matteColor = spec.matteColor ?? STUDIO_COLORS.deepMatte;

  const subCfg = spec.subtitleStyle ?? {};
  const subFontMap = {
    'dm-sans': 'humanist-sans' as const,
    inter: 'humanist-sans' as const,
    playfair: 'bold-serif' as const,
    cormorant: 'italic-serif' as const,
  };
  const subStyle = subFontMap[subCfg.font ?? 'dm-sans'];
  const subSize = subCfg.fontSize ?? 32; // Ragib restrained cinema subtitle scale (30-34px)
  const subFade = subCfg.fadeSec ?? 0.18; // Crisp 180ms calm opacity fade, zero vertical jump
  // When using 4:3 window, nestle subtitles calmly below the cinema frame
  const subBottomOffset =
    subCfg.bottomOffsetPx ?? (frameMode === '4:3-window' ? 420 : 320);
  const skyNdStrength = spec.skyNdStrength ?? (frameMode === 'full-9:16' ? 0.18 : 0.14);

  // Optional poetic title card evaluation
  let titleOpacity = 0;
  let titleY = 0;
  if (spec.titleCard) {
    const tc = spec.titleCard;
    if (timeSec >= tc.startSec && timeSec <= tc.endSec) {
      const local = timeSec - tc.startSec;
      const dur = Math.max(0.2, tc.endSec - tc.startSec);
      const fadeIn = interpolate(local, [0, Math.min(0.65, dur * 0.35)], [0, 1], {
        easing: CINEMA_EASE.poeticBreath,
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      const fadeOut = interpolate(local, [Math.max(0, dur - 0.55), dur], [1, 0], {
        easing: CINEMA_EASE.poeticBreath,
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      titleOpacity = fadeIn * fadeOut;
      titleY = interpolate(local, [0, 0.8], [8, 0], {
        easing: CINEMA_EASE.easeOutExpo,
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
    }
  }

  const titleFontFamily =
    spec.titleCard?.font === 'cormorant'
      ? FONT_FAMILIES.serifCormorant
      : spec.titleCard?.font === 'playfair'
        ? FONT_FAMILIES.serifBold
        : FONT_FAMILIES.serifInstrument;

  const isWindowed = frameMode === '4:3-window' || frameMode === '4:5-window' || frameMode === 'cinematic-letterbox';
  const filmOverlayEl = (
    <>
      {/* Ragib top-35% graduated sky ND recovery (prevents overcast/daylight sky washout) */}
      {skyNdStrength > 0.005 && (
        <AbsoluteFill
          style={{
            pointerEvents: 'none',
            background: `linear-gradient(180deg, rgba(10, 24, 32, ${skyNdStrength.toFixed(3)}) 0%, rgba(10, 24, 32, 0) 36%)`,
          }}
        />
      )}
      <FilmOverlays
        film={{
          grainOpacity: 0.09,
          vignetteStrength: isWindowed ? 0.34 : 0.48,
          halationOverlay: 0.04,
          warmWash: 0.015,
          ...spec.film,
        }}
      />
    </>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: matteColor }}>
      {/* Slow, unhurried breathing shots (overlays clipped cleanly inside cinema window when framed) */}
      <ShotSequence
        shots={spec.shots}
        defaultKenBurns={!spec.disableKenBurns}
        defaultMicroPunch={false}
        frameMode={frameMode}
        matteColor={matteColor}
        windowOverlay={isWindowed ? filmOverlayEl : undefined}
      />

      {/* Soft bottom readability scrim only on full 9:16 so subtitles float effortlessly */}
      {frameMode === 'full-9:16' && <ReadabilityScrim strength={0.34} variant="bottom" />}

      {/* Optional poetic opening/chapter title card */}
      {spec.titleCard && titleOpacity > 0.005 && (
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            paddingLeft: 100,
            paddingRight: 100,
            paddingBottom: frameMode === '4:3-window' ? 60 : 80,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              textAlign: 'center',
              opacity: titleOpacity,
              transform: `translate3d(0, ${titleY.toFixed(2)}px, 0)`,
            }}
          >
            <div
              style={{
                fontFamily: titleFontFamily,
                fontSize: 72,
                fontWeight: 400,
                fontStyle: spec.titleCard.font === 'playfair' ? 'normal' : 'italic',
                letterSpacing: '0.01em',
                lineHeight: 1.12,
                color: STUDIO_COLORS.ivory,
                textShadow: '0 4px 24px rgba(0,0,0,0.6), 0 12px 42px rgba(0,0,0,0.4)',
              }}
            >
              {spec.titleCard.text}
            </div>
            {spec.titleCard.subtitle && (
              <div
                style={{
                  marginTop: 18,
                  fontFamily: FONT_FAMILIES.sansHumanist,
                  fontSize: 24,
                  fontWeight: 400,
                  letterSpacing: '0.22em',
                  textTransform: 'uppercase',
                  color: STUDIO_COLORS.mutedSand,
                  textShadow: '0 2px 12px rgba(0,0,0,0.7)',
                }}
              >
                {spec.titleCard.subtitle}
              </div>
            )}
          </div>
        </AbsoluteFill>
      )}

      {/* Subtle, understated bottom subtitles */}
      <CaptionRenderer
        captions={spec.subtitles}
        defaultStyle={subStyle}
        defaultPosition="bottom-safe"
        fadeInSec={subFade}
        fadeOutSec={subFade}
        customFontSize={subSize}
        customColor={subCfg.color ?? STUDIO_COLORS.softCream}
        bottomOffsetPx={subBottomOffset}
      />

      {/* Organic 35mm grain & quiet moody vignette (full-frame mode only; windowed modes clip inside frame) */}
      {!isWindowed && filmOverlayEl}

      {/* Layered Natural Foley + Voiceover + Atmospheric Swell */}
      <AudioMixer audio={spec.audio} />
    </AbsoluteFill>
  );
};
