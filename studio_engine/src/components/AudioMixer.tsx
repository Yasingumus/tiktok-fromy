import React from 'react';
import { Audio, Sequence, interpolate, useVideoConfig } from 'remotion';
import { resolveMediaSrc } from '../lib/easing';
import type { AudioMixSpec, AudioTrackSpec } from '../lib/types';

/**
 * Evaluates smooth volume envelope (fade-in, fade-out, and voiceover ducking windows)
 * at a given local frame inside a track Sequence.
 */
function computeTrackVolume(
  track: AudioTrackSpec,
  localFrame: number,
  trackDurationFrames: number,
  fps: number
): number {
  const baseVol = track.volume ?? 1.0;
  const localSec = localFrame / fps;
  const globalSec = (track.startSec ?? 0) + localSec;
  const totalSec = trackDurationFrames / fps;

  let env = 1.0;

  // Fade in
  const fadeIn = track.fadeInSec ?? 0;
  if (fadeIn > 0.01 && localSec < fadeIn) {
    env *= interpolate(localSec, [0, fadeIn], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  }

  // Fade out
  const fadeOut = track.fadeOutSec ?? 0;
  if (fadeOut > 0.01 && localSec > totalSec - fadeOut) {
    env *= interpolate(localSec, [totalSec - fadeOut, totalSec], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  }

  // Smooth voiceover ducking windows (e.g. duck music bed whenever Yasin speaks)
  if (track.duckWindows && track.duckWindows.length > 0) {
    let duckMult = 1.0;
    for (const w of track.duckWindows) {
      const ramp = w.rampSec ?? 0.28;
      if (globalSec >= w.startSec - ramp && globalSec <= w.endSec + ramp) {
        let factor: number;
        if (globalSec < w.startSec) {
          factor = interpolate(globalSec, [w.startSec - ramp, w.startSec], [1, w.duckTo], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
        } else if (globalSec > w.endSec) {
          factor = interpolate(globalSec, [w.endSec, w.endSec + ramp], [w.duckTo, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
        } else {
          factor = w.duckTo;
        }
        duckMult = Math.min(duckMult, factor);
      }
    }
    env *= duckMult;
  }

  return Math.max(0, baseVol * env);
}

const SingleAudioTrack: React.FC<{ track: AudioTrackSpec }> = ({ track }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const startFrame = Math.max(0, Math.round((track.startSec ?? 0) * fps));
  const remainingFrames = Math.max(1, durationInFrames - startFrame);
  const trackDurationFrames = track.durationSec
    ? Math.min(remainingFrames, Math.max(1, Math.round(track.durationSec * fps)))
    : remainingFrames;

  const trimStartFrames = Math.max(0, Math.round((track.trimStartSec ?? 0) * fps));

  return (
    <Sequence from={startFrame} durationInFrames={trackDurationFrames}>
      <Audio
        src={resolveMediaSrc(track.src)}
        startFrom={trimStartFrames}
        volume={(f) => computeTrackVolume(track, f, trackDurationFrames, fps)}
      />
    </Sequence>
  );
};

/**
 * Multi-layer Studio Audio Mixer:
 *   - Music bed (supports dry-hook delayed entry, trim to exact drop, smooth fade & VO ducking)
 *   - Voiceover track(s)
 *   - Layered natural foley / SFX bridging across visual cuts
 */
export const AudioMixer: React.FC<{ audio?: AudioMixSpec }> = ({ audio }) => {
  if (!audio) return null;

  const voTracks: AudioTrackSpec[] = !audio.voiceover
    ? []
    : Array.isArray(audio.voiceover)
      ? audio.voiceover
      : [audio.voiceover];

  const foleyTracks: AudioTrackSpec[] = audio.foley ?? [];

  return (
    <>
      {audio.music && <SingleAudioTrack track={audio.music} />}
      {voTracks.map((vo, i) => (
        <SingleAudioTrack key={`vo-${i}`} track={vo} />
      ))}
      {foleyTracks.map((sfx, i) => (
        <SingleAudioTrack key={`foley-${i}`} track={sfx} />
      ))}
    </>
  );
};
