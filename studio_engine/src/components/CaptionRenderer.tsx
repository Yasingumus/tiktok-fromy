import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { CINEMA_EASE, SAFE_ZONE, STUDIO_COLORS } from '../lib/easing';
import { FONT_FAMILIES } from '../lib/fonts';
import type { CaptionCue } from '../lib/types';

interface CaptionRendererProps {
  captions: CaptionCue[];
  defaultStyle?: 'bold-serif' | 'editorial-sans' | 'jack-instant' | 'humanist-sans' | 'italic-serif';
  defaultPosition?: 'center' | 'lower-center' | 'bottom-safe' | 'upper-center';
  fadeInSec?: number;
  fadeOutSec?: number;
  customFontSize?: number;
  customColor?: string;
  bottomOffsetPx?: number;
}

/**
 * Renders phrase-level captions with studio-grade typography, emphasis styling,
 * smooth cinema fade/rise transitions, and TikTok UI safe-zone protection.
 */
export const CaptionRenderer: React.FC<CaptionRendererProps> = ({
  captions,
  defaultStyle = 'bold-serif',
  defaultPosition = 'center',
  fadeInSec = 0.16,
  fadeOutSec = 0.14,
  customFontSize,
  customColor,
  bottomOffsetPx = SAFE_ZONE.bottom,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = frame / fps;

  // Find active caption cue
  const active = captions.find((c) => timeSec >= c.startSec && timeSec <= c.endSec);
  if (!active) return null;

  const localSec = timeSec - active.startSec;
  const durSec = Math.max(0.1, active.endSec - active.startSec);

  const styleKind = active.fontStyle ?? defaultStyle;
  const pos = active.position ?? defaultPosition;

  const isInstant = styleKind === 'jack-instant';
  const isHumanist = styleKind === 'humanist-sans';

  const inT = isInstant ? 0 : Math.min(fadeInSec, durSec * 0.35);
  const outT = isInstant ? 0 : Math.min(fadeOutSec, durSec * 0.3);

  const opacityIn =
    inT <= 0.001
      ? 1
      : interpolate(localSec, [0, inT], [0, 1], {
          easing: CINEMA_EASE.poeticBreath,
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
  const opacityOut =
    outT <= 0.001
      ? 1
      : interpolate(localSec, [Math.max(0, durSec - outT), durSec], [1, 0], {
          easing: CINEMA_EASE.poeticBreath,
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
  const opacity = opacityIn * opacityOut;

  // Zero vertical bounce/jump on Jack instant AND Ragib calm subtitles
  const translateY =
    isInstant || isHumanist || styleKind === 'bold-serif'
      ? 0
      : interpolate(localSec, [0, Math.max(0.01, inT * 1.2)], [8, 0], {
          easing: CINEMA_EASE.easeOutExpo,
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

  let fontFamily: string = FONT_FAMILIES.serifBold;
  let fontWeight = 700;
  let fontStyle: 'normal' | 'italic' = 'normal';
  let letterSpacing = '-0.025em';
  let fontSize = customFontSize ?? 60;
  let lineHeight = 1.14;
  let textTransform: React.CSSProperties['textTransform'] = 'none';

  if (styleKind === 'jack-instant') {
    fontFamily = FONT_FAMILIES.sansHeavy;
    fontWeight = 900;
    letterSpacing = '-0.07em';
    fontSize = customFontSize ?? 70;
    lineHeight = 0.88;
    textTransform = 'lowercase';
  } else if (styleKind === 'editorial-sans') {
    fontFamily = FONT_FAMILIES.sansHeavy;
    fontWeight = 800;
    letterSpacing = '-0.045em';
    fontSize = customFontSize ?? 62;
    lineHeight = 1.06;
  } else if (styleKind === 'humanist-sans') {
    fontFamily = FONT_FAMILIES.sansHumanist;
    fontWeight = 400;
    letterSpacing = '-0.01em';
    fontSize = customFontSize ?? 32;
    lineHeight = 1.32;
  } else if (styleKind === 'italic-serif') {
    fontFamily = FONT_FAMILIES.serifInstrument;
    fontWeight = 400;
    fontStyle = 'italic';
    letterSpacing = '0.005em';
    fontSize = customFontSize ?? 68;
    lineHeight = 1.14;
  }

  if (active.fontSize) {
    fontSize = active.fontSize;
  }

  // Vertical positioning within TikTok safe zones
  let containerJustify: React.CSSProperties['justifyContent'] = 'center';
  let extraPaddingTop = 0;
  let extraPaddingBottom = 60; // slightly above true mathematical center feels optically centered on 9:16

  if (pos === 'upper-center') {
    containerJustify = 'flex-start';
    extraPaddingTop = 440;
    extraPaddingBottom = 0;
  } else if (pos === 'lower-center') {
    containerJustify = 'flex-end';
    extraPaddingBottom = Math.max(bottomOffsetPx, 460);
  } else if (pos === 'bottom-safe') {
    containerJustify = 'flex-end';
    extraPaddingBottom = bottomOffsetPx;
  }

  const emphasisSet = new Set(
    (active.emphasisWords ?? []).map((w) => w.toLowerCase().replace(/[^a-z0-9'\u00C0-\u024F]/g, ''))
  );

  const renderFormattedText = (text: string) => {
    const lines = text.split('\n');
    return lines.map((line, li) => {
      const tokens = line.split(/(\s+)/);
      return (
        <div key={li} style={{ display: 'block' }}>
          {tokens.map((tok, ti) => {
            const clean = tok.toLowerCase().replace(/[^a-z0-9'\u00C0-\u024F]/g, '');
            const isEmphasis = clean.length > 0 && emphasisSet.has(clean);
            if (!isEmphasis) return <React.Fragment key={ti}>{tok}</React.Fragment>;
            return (
              <span
                key={ti}
                style={{
                  fontFamily:
                    styleKind === 'editorial-sans'
                      ? FONT_FAMILIES.serifInstrument
                      : fontFamily,
                  fontStyle: 'italic',
                  fontWeight: styleKind === 'editorial-sans' ? 400 : fontWeight,
                  color: STUDIO_COLORS.warmGold,
                  letterSpacing: styleKind === 'editorial-sans' ? '0em' : letterSpacing,
                  paddingRight: '0.04em',
                }}
              >
                {tok}
              </span>
            );
          })}
        </div>
      );
    });
  };

  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        justifyContent: containerJustify,
        alignItems: 'center',
        paddingLeft: SAFE_ZONE.centerPaddingX,
        paddingRight: SAFE_ZONE.centerPaddingX,
        paddingTop: extraPaddingTop,
        paddingBottom: extraPaddingBottom,
      }}
    >
      <div
        style={{
          maxWidth: 880,
          textAlign: 'center',
          fontFamily,
          fontSize,
          fontWeight,
          fontStyle,
          letterSpacing,
          lineHeight,
          textTransform,
          color: customColor ?? STUDIO_COLORS.ivory,
          opacity,
          transform: translateY === 0 ? undefined : `translate3d(0, ${translateY.toFixed(2)}px, 0)`,
          textShadow:
            styleKind === 'humanist-sans'
              ? '0 1px 10px rgba(0, 0, 0, 0.65)'
              : styleKind === 'jack-instant'
                ? '0 2px 10px rgba(0, 0, 0, 0.22)'
                : '0 3px 18px rgba(0, 0, 0, 0.45)',
          WebkitFontSmoothing: 'antialiased',
          textRendering: 'optimizeLegibility',
        }}
      >
        {renderFormattedText(active.text)}
      </div>
    </AbsoluteFill>
  );
};
