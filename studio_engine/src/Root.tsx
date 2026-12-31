import React from 'react';
import { Composition } from 'remotion';
import { DarkDisciplineReel } from './compositions/DarkDisciplineReel';
import { JackGriffithEssay } from './compositions/JackGriffithEssay';
import { RagibPoeticFilm } from './compositions/RagibPoeticFilm';
import { ThompsonKineticTravel } from './compositions/ThompsonKineticTravel';
import { sumShotDurations } from './lib/easing';
import type {
  DarkDisciplineReelSpec,
  JackGriffithEssaySpec,
  RagibPoeticFilmSpec,
  ThompsonKineticTravelSpec,
} from './lib/types';

const DEFAULT_FPS = 30;
const DEFAULT_WIDTH = 1080;
const DEFAULT_HEIGHT = 1920;

const defaultJackSpec: JackGriffithEssaySpec = {
  fps: DEFAULT_FPS,
  width: DEFAULT_WIDTH,
  height: DEFAULT_HEIGHT,
  durationSec: 4,
  dropSec: 2.4,
  hookShot: { src: 'clips/smoke_ch05.mp4', durationSec: 2.4 },
  posterLines: [
    {
      words: [
        { text: 'some', atSec: 0.15, size: 'md', font: 'sans', weight: 800 },
        { text: 'places', atSec: 0.45, size: 'xl', font: 'sans', weight: 900 },
      ],
    },
    {
      words: [
        { text: 'quietly', atSec: 0.85, size: 'xl', font: 'instrument-serif', italic: true, color: '#E8C58E' },
        { text: 'remind', atSec: 1.25, size: 'lg', font: 'sans', weight: 800 },
      ],
    },
    {
      words: [
        { text: 'you', atSec: 1.55, size: 'md', font: 'sans', weight: 700 },
        { text: 'who', atSec: 1.75, size: 'lg', font: 'sans', weight: 800 },
        { text: 'you', atSec: 1.95, size: 'lg', font: 'sans', weight: 800 },
        { text: 'are.', atSec: 2.1, size: 'xl', font: 'sans', weight: 900 },
      ],
    },
  ],
  bodyShots: [{ src: 'clips/smoke_ch05.mp4', durationSec: 1.6, startFromSec: 1.5 }],
  captions: [
    {
      text: 'And nothing out here\nis asking you to rush.',
      startSec: 2.5,
      endSec: 3.9,
      emphasisWords: ['nothing'],
    },
  ],
  captionStyle: 'bold-serif',
};

const defaultRagibSpec: RagibPoeticFilmSpec = {
  fps: DEFAULT_FPS,
  width: DEFAULT_WIDTH,
  height: DEFAULT_HEIGHT,
  durationSec: 4,
  frameMode: '4:3-window',
  shots: [{ src: 'clips/smoke_ch05.mp4', durationSec: 4 }],
  titleCard: { text: 'Stillness', subtitle: 'Switzerland', startSec: 0.2, endSec: 2.0 },
  subtitles: [
    { text: 'The mountain never hurries,\nyet everything arrives in season.', startSec: 2.1, endSec: 3.9 },
  ],
};

const defaultThompsonSpec: ThompsonKineticTravelSpec = {
  fps: DEFAULT_FPS,
  width: DEFAULT_WIDTH,
  height: DEFAULT_HEIGHT,
  durationSec: 4,
  dropSec: 2.0,
  hookShots: [{ src: 'clips/smoke_ch05.mp4', durationSec: 2.0 }],
  hookQuote: { text: 'Take the trip while\nthe people you love are still here.' },
  montageShots: [
    { src: 'clips/smoke_ch05.mp4', durationSec: 1.0, startFromSec: 1.0 },
    { src: 'clips/smoke_ch05.mp4', durationSec: 1.0, startFromSec: 2.0 },
  ],
};

const defaultDisciplineSpec: DarkDisciplineReelSpec = {
  fps: DEFAULT_FPS,
  width: DEFAULT_WIDTH,
  height: DEFAULT_HEIGHT,
  durationSec: 4,
  shots: [
    { src: 'clips/smoke_ch05.mp4', durationSec: 2.0 },
    { src: 'clips/smoke_ch05.mp4', durationSec: 2.0, startFromSec: 1.5 },
  ],
  titles: [
    { text: 'BUILT IN\nSILENCE.', startSec: 0.4, endSec: 2.0, variant: 'editorial-bold' },
    { text: 'FROM YASIN', startSec: 2.3, endSec: 3.8, variant: 'minimal-micro' },
  ],
  beatHitsSec: [2.0],
  lightLeakSec: [2.0],
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="JackGriffithEssay"
        component={JackGriffithEssay}
        durationInFrames={120}
        fps={DEFAULT_FPS}
        width={DEFAULT_WIDTH}
        height={DEFAULT_HEIGHT}
        defaultProps={defaultJackSpec}
        calculateMetadata={({ props }) => {
          const fps = props.fps ?? DEFAULT_FPS;
          const totalSec =
            props.durationSec ?? props.dropSec + sumShotDurations(props.bodyShots ?? []);
          return {
            fps,
            width: props.width ?? DEFAULT_WIDTH,
            height: props.height ?? DEFAULT_HEIGHT,
            durationInFrames: Math.max(1, Math.round(totalSec * fps)),
          };
        }}
      />

      <Composition
        id="RagibPoeticFilm"
        component={RagibPoeticFilm}
        durationInFrames={120}
        fps={DEFAULT_FPS}
        width={DEFAULT_WIDTH}
        height={DEFAULT_HEIGHT}
        defaultProps={defaultRagibSpec}
        calculateMetadata={({ props }) => {
          const fps = props.fps ?? DEFAULT_FPS;
          const totalSec = props.durationSec ?? sumShotDurations(props.shots ?? []);
          return {
            fps,
            width: props.width ?? DEFAULT_WIDTH,
            height: props.height ?? DEFAULT_HEIGHT,
            durationInFrames: Math.max(1, Math.round(totalSec * fps)),
          };
        }}
      />

      <Composition
        id="ThompsonKineticTravel"
        component={ThompsonKineticTravel}
        durationInFrames={120}
        fps={DEFAULT_FPS}
        width={DEFAULT_WIDTH}
        height={DEFAULT_HEIGHT}
        defaultProps={defaultThompsonSpec}
        calculateMetadata={({ props }) => {
          const fps = props.fps ?? DEFAULT_FPS;
          const totalSec =
            props.durationSec ?? props.dropSec + sumShotDurations(props.montageShots ?? []);
          return {
            fps,
            width: props.width ?? DEFAULT_WIDTH,
            height: props.height ?? DEFAULT_HEIGHT,
            durationInFrames: Math.max(1, Math.round(totalSec * fps)),
          };
        }}
      />

      <Composition
        id="DarkDisciplineReel"
        component={DarkDisciplineReel}
        durationInFrames={120}
        fps={DEFAULT_FPS}
        width={DEFAULT_WIDTH}
        height={DEFAULT_HEIGHT}
        defaultProps={defaultDisciplineSpec}
        calculateMetadata={({ props }) => {
          const fps = props.fps ?? DEFAULT_FPS;
          const totalSec = props.durationSec ?? sumShotDurations(props.shots ?? []);
          return {
            fps,
            width: props.width ?? DEFAULT_WIDTH,
            height: props.height ?? DEFAULT_HEIGHT,
            durationInFrames: Math.max(1, Math.round(totalSec * fps)),
          };
        }}
      />
    </>
  );
};
