import React from 'react';
import {
  AbsoluteFill,
  OffthreadVideo,
  Sequence,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { CINEMA_EASE, resolveMediaSrc } from '../lib/easing';
import type { AspectFrameMode, ShotSpec } from '../lib/types';

interface ShotLayerProps {
  shot: ShotSpec;
  durationInFrames: number;
  defaultKenBurns?: boolean;
  defaultMicroPunch?: boolean;
  defaultMicroPunchScale?: number;
  shotIndex?: number;
}

/**
 * Renders one video shot with smooth Ken Burns drift or kinetic micro-punch settle.
 */
export const ShotLayer: React.FC<ShotLayerProps> = ({
  shot,
  durationInFrames,
  defaultKenBurns = false,
  defaultMicroPunch = false,
  defaultMicroPunchScale = 1.06,
  shotIndex = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 1. Subtle Ken Burns slow drift
  let scale = 1.0;
  let tx = 0;
  let ty = 0;

  if (shot.kenBurns && typeof shot.kenBurns === 'object') {
    const kb = shot.kenBurns;
    scale = interpolate(progress, [0, 1], [kb.fromScale ?? 1.0, kb.toScale ?? 1.045]);
    tx = interpolate(progress, [0, 1], [kb.fromX ?? 0, kb.toX ?? 0]);
    ty = interpolate(progress, [0, 1], [kb.fromY ?? 0, kb.toY ?? 0]);
  } else if (shot.kenBurns !== false && defaultKenBurns) {
    // Alternate subtle slow zoom-in / gentle drift so consecutive shots breathe organically
    const zoomIn = shotIndex % 2 === 0;
    scale = interpolate(progress, [0, 1], zoomIn ? [1.0, 1.042] : [1.042, 1.004]);
  }

  // 2. Kinetic micro-punch zoom settle on cut entry (Thompson / Megino: 140ms smooth ease-out settle, zero cheesy shake)
  const usePunch = shot.microPunch ?? defaultMicroPunch;
  if (usePunch) {
    const punchPeak = shot.microPunchScale ?? defaultMicroPunchScale;
    const punchFrames = Math.min(durationInFrames, Math.max(2, Math.round(fps * 0.16)));
    const punchScale = interpolate(frame, [0, Math.max(1, punchFrames)], [punchPeak, 1.0], {
      easing: CINEMA_EASE.easeOutExpo,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    scale *= punchScale;
  }

  const startFromFrames = Math.max(0, Math.round((shot.startFromSec ?? 0) * fps));
  const playbackRate = shot.playbackRate ?? 1.0;
  const volume = shot.volume ?? 0;

  // Optional grounded charcoal-olive contrast cut (sat=0.48, honoring Yasin's Hard No on stark B&W)
  const effectiveFilter = [
    shot.mutedCharcoalOlive ? 'saturate(0.48) contrast(1.08) sepia(0.06)' : '',
    shot.cssFilter ?? '',
  ]
    .filter(Boolean)
    .join(' ') || undefined;

  // Optional brief optical warm cut-entry flash
  const cutFlashOpacity =
    shot.cutFlash && shot.cutFlash > 0 && frame < 5
      ? interpolate(frame, [0, 5], [shot.cutFlash * 0.45, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: '#08080A' }}>
      <OffthreadVideo
        src={resolveMediaSrc(shot.src)}
        startFrom={startFromFrames}
        playbackRate={playbackRate}
        volume={volume}
        muted={volume <= 0.001}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: shot.objectPosition ?? 'center center',
          transform: `scale(${scale.toFixed(4)}) translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`,
          filter: effectiveFilter,
          willChange: 'transform',
        }}
      />
      {cutFlashOpacity > 0.005 && (
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(255,225,180,0.65) 0%, rgba(255,150,80,0.22) 70%, rgba(0,0,0,0) 100%)',
            opacity: cutFlashOpacity,
            mixBlendMode: 'screen',
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};

interface ShotSequenceProps {
  shots: ShotSpec[];
  /** Starting timeline offset in seconds (e.g. dropSec for Act 2) */
  startOffsetSec?: number;
  defaultKenBurns?: boolean;
  defaultMicroPunch?: boolean;
  defaultMicroPunchScale?: number;
  frameMode?: AspectFrameMode;
  matteColor?: string;
  /** Optional film overlays rendered clipped cleanly inside the framed cinema window */
  windowOverlay?: React.ReactNode;
}

/**
 * Plays a contiguous sequence of shots with frame-accurate hard cuts
 * and optional 4:3 / 4:5 cinema window framing (Ragib style).
 */
export const ShotSequence: React.FC<ShotSequenceProps> = ({
  shots,
  startOffsetSec = 0,
  defaultKenBurns = false,
  defaultMicroPunch = false,
  defaultMicroPunchScale = 1.06,
  frameMode = 'full-9:16',
  matteColor = '#08080A',
  windowOverlay,
}) => {
  const { fps } = useVideoConfig();

  let cursorSec = startOffsetSec;
  const items = shots.map((shot, idx) => {
    const fromFrame = Math.round(cursorSec * fps);
    cursorSec += shot.durationSec;
    const endFrame = Math.round(cursorSec * fps);
    const durationInFrames = Math.max(1, endFrame - fromFrame);
    return { shot, fromFrame, durationInFrames, idx };
  });

  const sequenceContent = (
    <>
      {items.map(({ shot, fromFrame, durationInFrames, idx }) => (
        <Sequence key={idx} from={fromFrame} durationInFrames={durationInFrames}>
          <ShotLayer
            shot={shot}
            durationInFrames={durationInFrames}
            defaultKenBurns={defaultKenBurns}
            defaultMicroPunch={defaultMicroPunch}
            defaultMicroPunchScale={defaultMicroPunchScale}
            shotIndex={idx}
          />
        </Sequence>
      ))}
    </>
  );

  if (frameMode === '4:3-window') {
    return (
      <AbsoluteFill
        style={{
          backgroundColor: matteColor,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: 984,
            height: 738, // exact 4:3 cinema window
            marginTop: -60, // sits slightly above visual center so bottom subtitles breathe
            overflow: 'hidden',
            borderRadius: 4,
            boxShadow: '0 24px 80px rgba(0, 0, 0, 0.78), 0 0 0 1px rgba(255, 248, 236, 0.08)',
          }}
        >
          {sequenceContent}
          {windowOverlay}
        </div>
      </AbsoluteFill>
    );
  }

  if (frameMode === '4:5-window') {
    return (
      <AbsoluteFill
        style={{
          backgroundColor: matteColor,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: 984,
            height: 1230, // exact 4:5 editorial frame
            marginTop: -36,
            overflow: 'hidden',
            borderRadius: 4,
            boxShadow: '0 24px 80px rgba(0, 0, 0, 0.78), 0 0 0 1px rgba(255, 248, 236, 0.07)',
          }}
        >
          {sequenceContent}
          {windowOverlay}
        </div>
      </AbsoluteFill>
    );
  }

  if (frameMode === 'cinematic-letterbox') {
    return (
      <AbsoluteFill style={{ backgroundColor: matteColor }}>
        {sequenceContent}
        {windowOverlay}
        {/* Subtle top/bottom matte letterbox bars */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 112,
            backgroundColor: matteColor,
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: 112,
            backgroundColor: matteColor,
            pointerEvents: 'none',
          }}
        />
      </AbsoluteFill>
    );
  }

  return <AbsoluteFill style={{ backgroundColor: matteColor }}>{sequenceContent}</AbsoluteFill>;
};
