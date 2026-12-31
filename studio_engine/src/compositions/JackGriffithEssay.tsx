import React from 'react';
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { AudioMixer } from '../components/AudioMixer';
import { CaptionRenderer } from '../components/CaptionRenderer';
import { FilmOverlays, ReadabilityScrim } from '../components/FilmOverlays';
import { ShotLayer, ShotSequence } from '../components/ShotSequence';
import { CINEMA_EASE, SAFE_ZONE, STUDIO_COLORS } from '../lib/easing';
import { FONT_FAMILIES, useStudioFonts } from '../lib/fonts';
import type { JackGriffithEssaySpec, PosterWordSpec } from '../lib/types';

const POSTER_SIZE_MAP: Record<string, number> = {
  sm: 60,   // ~55% function-word scale (Jack Griffith 6fps audit)
  md: 72,
  lg: 98,
  xl: 118,  // 100% hero-noun scale
};

function resolveWordSize(size?: PosterWordSpec['size']): number {
  if (typeof size === 'number') return size;
  return POSTER_SIZE_MAP[size ?? 'lg'] ?? 88;
}

/**
 * Act 1: Jack Griffith accumulating editorial poster typography
 * Words pop onto the canvas at exact voiceover timestamps and accumulate into
 * a tight-tracked, magazine-grade composition over the dry opening hero shot.
 */
const AccumulatingPoster: React.FC<{
  spec: JackGriffithEssaySpec;
}> = ({ spec }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cfg = spec.posterConfig ?? {};
  const defaultAlign = cfg.align ?? 'left';
  const paddingX = cfg.paddingX ?? 84;
  const maxWidth = cfg.maxWidth ?? 910;
  const textTransform: React.CSSProperties['textTransform'] = cfg.uppercase
    ? 'uppercase'
    : cfg.lowercase === false
      ? 'none'
      : 'lowercase';
  const animMode = cfg.animation ?? 'instant'; // 6fps verified: 0ms hard-cut snap-in (zero bounce!)
  const offsetY = cfg.offsetY ?? -45;

  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        justifyContent: 'center',
        alignItems: defaultAlign === 'center' ? 'center' : 'flex-start',
        paddingLeft: paddingX,
        paddingRight: Math.max(paddingX, SAFE_ZONE.right - 20),
        paddingTop: SAFE_ZONE.top,
        paddingBottom: SAFE_ZONE.bottom,
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth,
          transform: `translate3d(0, ${offsetY}px, 0)`,
          display: 'flex',
          flexDirection: 'column',
          gap: 4,
        }}
      >
        {spec.posterLines.map((line, li) => {
          const lineAlign = line.align ?? defaultAlign;
          const lineInk = line.ink ?? 'light';
          const justifyContent =
            lineAlign === 'center'
              ? 'center'
              : lineAlign === 'right'
                ? 'flex-end'
                : 'flex-start';

          return (
            <div
              key={li}
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'baseline',
                justifyContent,
                columnGap: 16,
                rowGap: 2,
                marginTop: line.marginTop ?? 0,
              }}
            >
              {line.words.map((word, wi) => {
                const startFrame = Math.round(word.atSec * fps);
                const localFrame = frame - startFrame;

                const fontFamily =
                  word.font === 'serif'
                    ? FONT_FAMILIES.serifBold
                    : word.font === 'instrument-serif'
                      ? FONT_FAMILIES.serifInstrument
                      : FONT_FAMILIES.sansHeavy;

                const isSans = !word.font || word.font === 'sans';
                const fontSize = resolveWordSize(word.size);
                const fontWeight =
                  word.weight ?? (word.font === 'instrument-serif' ? 400 : 900);
                const letterSpacing =
                  word.letterSpacing ?? (isSans ? '-0.07em' : '-0.02em');

                if (localFrame < 0) {
                  // Reserve exact layout space invisibly so accumulating words never shift earlier words
                  return (
                    <span
                      key={wi}
                      style={{
                        visibility: 'hidden',
                        fontSize,
                        fontWeight,
                        fontStyle: word.italic ? 'italic' : 'normal',
                        fontFamily,
                        letterSpacing,
                        lineHeight: 0.86,
                        textTransform,
                      }}
                    >
                      {word.text}
                    </span>
                  );
                }

                // 2-zone luminance-adaptive ink: #0A0A0A solid black over bright sky, #FFFFFF over dark ground
                const ink = word.ink ?? lineInk;
                const resolvedColor =
                  word.color ?? (ink === 'dark' ? '#0A0A0A' : '#FFFFFF');
                const textShadow =
                  ink === 'dark'
                    ? 'none'
                    : '0 2px 14px rgba(0, 0, 0, 0.28), 0 6px 26px rgba(0, 0, 0, 0.18)';

                let opacity = 1;
                let transform: string | undefined = undefined;

                if (animMode === 'spring') {
                  const pop = spring({
                    frame: localFrame,
                    fps,
                    config: { damping: 20, stiffness: 290, mass: 0.6 },
                  });
                  opacity = interpolate(localFrame, [0, 4], [0, 1], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  });
                  const scale = interpolate(pop, [0, 1], [0.94, 1.0]);
                  const y = interpolate(pop, [0, 1], [12, 0]);
                  transform = `translate3d(0, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
                }

                return (
                  <span
                    key={wi}
                    style={{
                      display: 'inline-block',
                      fontFamily,
                      fontSize,
                      fontWeight,
                      fontStyle: word.italic ? 'italic' : 'normal',
                      letterSpacing,
                      lineHeight: 0.86,
                      color: resolvedColor,
                      textTransform,
                      opacity,
                      transform,
                      transformOrigin: 'left bottom',
                      textShadow,
                      WebkitFontSmoothing: 'antialiased',
                      textRendering: 'optimizeLegibility',
                    }}
                  >
                    {word.text}
                  </span>
                );
              })}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const JackGriffithEssay: React.FC<JackGriffithEssaySpec> = (spec) => {
  useStudioFonts();
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const dropFrame = Math.max(1, Math.round(spec.dropSec * fps));
  const bodyDurationFrames = Math.max(1, durationInFrames - dropFrame);
  const scrimStrength = spec.posterConfig?.scrimStrength ?? 0.24;

  // Optional quiet signature over final 1.6s
  const endSigDur = Math.round(fps * 1.6);
  const endSigStart = Math.max(dropFrame, durationInFrames - endSigDur);
  const endSigOpacity =
    spec.endSignature && frame >= endSigStart
      ? interpolate(
          frame,
          [endSigStart, endSigStart + 12, durationInFrames - 8, durationInFrames],
          [0, 0.85, 0.85, 0],
          { easing: CINEMA_EASE.poeticBreath, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
        )
      : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: STUDIO_COLORS.deepMatte }}>
      {/* ACT 1: Dry Hook Hero Shot + Accumulating Editorial Poster */}
      <Sequence from={0} durationInFrames={dropFrame}>
        <ShotLayer
          shot={{
            ...spec.hookShot,
            kenBurns: spec.disableKenBurns
              ? false
              : (spec.hookShot.kenBurns ?? { fromScale: 1.0, toScale: 1.055 }),
          }}
          durationInFrames={dropFrame}
        />
        <ReadabilityScrim strength={scrimStrength} variant="full-poster" />
        <AccumulatingPoster spec={spec} />
      </Sequence>

      {/* ACT 2: Hard Cut on Music Drop -> Essay Shots + Smooth Captions */}
      <Sequence from={dropFrame} durationInFrames={bodyDurationFrames}>
        <ShotSequence
          shots={spec.bodyShots}
          startOffsetSec={0}
          defaultKenBurns={!spec.disableKenBurns}
          defaultMicroPunch={false}
        />
        <ReadabilityScrim strength={0.22} variant="center" />
      </Sequence>

      {/* Act 2 Captions (evaluated on global timeline so startSec/endSec match voiceover directly) */}
      {frame >= dropFrame && (
        <CaptionRenderer
          captions={spec.captions}
          defaultStyle={spec.captionStyle ?? 'bold-serif'}
          defaultPosition="center"
          fadeInSec={spec.captionStyle === 'jack-instant' ? 0 : 0.08}
          fadeOutSec={spec.captionStyle === 'jack-instant' ? 0 : 0.08}
        />
      )}

      {/* Optional subtle closing signature */}
      {spec.endSignature && endSigOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            justifyContent: 'flex-end',
            alignItems: 'center',
            paddingBottom: 260,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              fontFamily: FONT_FAMILIES.serifInstrument,
              fontStyle: 'italic',
              fontSize: 38,
              letterSpacing: '0.04em',
              color: STUDIO_COLORS.softCream,
              opacity: endSigOpacity,
              textShadow: '0 2px 14px rgba(0,0,0,0.65)',
            }}
          >
            {spec.endSignature}
          </div>
        </AbsoluteFill>
      )}

      {/* 35mm Film Grain, Vignette & Halation Ambience */}
      <FilmOverlays
        film={{
          grainOpacity: 0.08,
          vignetteStrength: 0.45,
          halationOverlay: 0.055,
          warmWash: 0.03,
          ...spec.film,
        }}
      />

      {/* Multi-Layer Audio (Dry Hook Foley -> Music Drop + Voiceover + Ducking) */}
      <AudioMixer audio={spec.audio} />
    </AbsoluteFill>
  );
};
