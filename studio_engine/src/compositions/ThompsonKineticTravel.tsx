import React from 'react';
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { AudioMixer } from '../components/AudioMixer';
import { FilmOverlays, ReadabilityScrim } from '../components/FilmOverlays';
import { ShotSequence } from '../components/ShotSequence';
import { CINEMA_EASE, SAFE_ZONE, STUDIO_COLORS } from '../lib/easing';
import { FONT_FAMILIES, useStudioFonts } from '../lib/fonts';
import type { ThompsonKineticTravelSpec } from '../lib/types';

/**
 * ThompsonKineticTravel (Nathan Thompson aesthetic):
 * - Act 1: Calm establishing travel shot + clean centered quoted hook
 * - Exact Beat-Drop Cut: Crisp hard cut + optional subtle optical warm impact
 * - Act 2: Zero-text rapid beat-locked montage with kinetic micro-punch zoom settle
 */
export const ThompsonKineticTravel: React.FC<ThompsonKineticTravelSpec> = (spec) => {
  useStudioFonts();
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const timeSec = frame / fps;

  const dropFrame = Math.max(1, Math.round(spec.dropSec * fps));
  const montageDurationFrames = Math.max(1, durationInFrames - dropFrame);

  // Quoted hook timing (Nathan Thompson: static from frame 0, instant 0ms hard-cut vanish on drop)
  const quoteStart = spec.hookQuote.startSec ?? 0;
  const quoteEnd = spec.hookQuote.endSec ?? spec.dropSec;
  const quoteVisible = timeSec >= quoteStart && timeSec < quoteEnd;

  let quoteOpacity = 0;
  if (quoteVisible) {
    const local = timeSec - quoteStart;
    const dur = Math.max(0.2, quoteEnd - quoteStart);
    const fadeIn =
      quoteStart <= 0.01
        ? 1
        : interpolate(local, [0, Math.min(0.2, dur * 0.25)], [0, 1], {
            easing: CINEMA_EASE.poeticBreath,
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
    // Hold razor-sharp all the way to the hard beat-drop cut (instant 0ms vanish on drop)
    const endsAtDrop = Math.abs(quoteEnd - spec.dropSec) < 0.08;
    const fadeOut = endsAtDrop
      ? 1
      : interpolate(local, [Math.max(0, dur - 0.15), dur], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
    quoteOpacity = fadeIn * fadeOut;
  }

  const quoteFontFamily =
    spec.hookQuote.font === 'playfair'
      ? FONT_FAMILIES.serifBold
      : spec.hookQuote.font === 'instrument-serif'
        ? FONT_FAMILIES.serifInstrument
        : FONT_FAMILIES.sansHeavy;

  const quoteText =
    spec.hookQuote.showQuotes === true
      ? `\u201C${spec.hookQuote.text}\u201D`
      : spec.hookQuote.text;

  // Optional quiet closing whisper
  let closingOpacity = 0;
  if (spec.closingWhisper) {
    const cw = spec.closingWhisper;
    if (timeSec >= cw.startSec && timeSec <= cw.endSec) {
      const local = timeSec - cw.startSec;
      const dur = Math.max(0.2, cw.endSec - cw.startSec);
      closingOpacity =
        interpolate(local, [0, 0.35], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        }) *
        interpolate(local, [Math.max(0, dur - 0.3), dur], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
    }
  }

  return (
    <AbsoluteFill style={{ backgroundColor: STUDIO_COLORS.deepMatte }}>
      {/* ACT 1: Calm Opening Establishing Shot(s) */}
      <Sequence from={0} durationInFrames={dropFrame}>
        <ShotSequence
          shots={spec.hookShots}
          defaultKenBurns={true}
          defaultMicroPunch={false}
        />
        <ReadabilityScrim strength={spec.hookQuote.scrimStrength ?? 0.34} variant="center" />
      </Sequence>

      {/* Clean Centered Quoted Hook (disappears cleanly on the beat drop) */}
      {quoteVisible && (
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            paddingLeft: SAFE_ZONE.centerPaddingX,
            paddingRight: SAFE_ZONE.centerPaddingX,
            paddingBottom: 60,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              maxWidth: 840,
              textAlign: 'center',
              opacity: quoteOpacity,
            }}
          >
            <div
              style={{
                fontFamily: quoteFontFamily,
                fontSize: spec.hookQuote.fontSize ?? (spec.hookQuote.font === 'playfair' ? 48 : 38),
                fontWeight:
                  spec.hookQuote.font === 'instrument-serif'
                    ? 400
                    : spec.hookQuote.font === 'playfair'
                      ? 600
                      : 500,
                fontStyle: spec.hookQuote.font === 'instrument-serif' ? 'italic' : 'normal',
                letterSpacing: spec.hookQuote.font === 'playfair' ? '-0.02em' : '-0.025em',
                lineHeight: 1.24,
                color: '#FFFFFF',
                whiteSpace: 'pre-line',
                textShadow: '0 2px 12px rgba(0, 0, 0, 0.50)',
                WebkitFontSmoothing: 'antialiased',
              }}
            >
              {quoteText}
            </div>
            {spec.hookQuote.attribution && (
              <div
                style={{
                  marginTop: 22,
                  fontFamily: FONT_FAMILIES.sansHumanist,
                  fontSize: 25,
                  fontWeight: 500,
                  letterSpacing: '0.16em',
                  textTransform: 'uppercase',
                  color: STUDIO_COLORS.mutedSand,
                  textShadow: '0 2px 12px rgba(0,0,0,0.7)',
                }}
              >
                {spec.hookQuote.attribution}
              </div>
            )}
          </div>
        </AbsoluteFill>
      )}

      {/* ACT 2: Zero-Text Rapid Beat-Locked Montage with Subtle 1.036 Micro-Punch Energy */}
      <Sequence from={dropFrame} durationInFrames={montageDurationFrames}>
        <ShotSequence
          shots={spec.montageShots}
          defaultKenBurns={false}
          defaultMicroPunch={spec.autoMicroPunch ?? true}
          defaultMicroPunchScale={1.036}
        />
      </Sequence>

      {/* Optional quiet closing line if requested */}
      {spec.closingWhisper && closingOpacity > 0.005 && (
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            paddingLeft: SAFE_ZONE.centerPaddingX,
            paddingRight: SAFE_ZONE.centerPaddingX,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              fontFamily: FONT_FAMILIES.serifBold,
              fontSize: 50,
              fontWeight: 700,
              color: STUDIO_COLORS.ivory,
              opacity: closingOpacity,
              textAlign: 'center',
              textShadow: '0 4px 24px rgba(0,0,0,0.68)',
            }}
          >
            {spec.closingWhisper.text}
          </div>
        </AbsoluteFill>
      )}

      {/* Warm Kodak 35mm Film Grain, Halation & Exact Beat-Drop Optical Flash */}
      <FilmOverlays
        film={{
          grainOpacity: 0.085,
          vignetteStrength: 0.42,
          halationOverlay: 0.07,
          warmWash: 0.035,
          ...spec.film,
        }}
        flashSec={spec.dropFlash === false ? [] : [spec.dropSec]}
      />

      {/* Music + Foley */}
      <AudioMixer audio={spec.audio} />
    </AbsoluteFill>
  );
};
