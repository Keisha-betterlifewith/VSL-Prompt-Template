import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { FPS, secToFrame } from '../lib/constants';
import type { BRollSegment } from '../lib/dynamic-config';
import { Bubble, Graphic } from './Graphics';

const Segment: React.FC<{ seg: BRollSegment; frames: number; cf: number }> = ({ seg, frames, cf }) => {
  const f = useCurrentFrame();
  // Each segment fades in over the previous one, so a cut never dips to black.
  const opacity = seg.startSec === 0 ? 1 : interpolate(f, [0, cf], [0, 1], { extrapolateRight: 'clamp' });
  const from = seg.scaleFrom ?? 1, to = seg.scaleTo ?? 1.05;
  const style: React.CSSProperties = { width: '100%', height: '100%', objectFit: 'cover', objectPosition: seg.objectPosition ?? 'center center', transform: `scale(${from + (to - from) * Math.min(1, f / frames)})` };
  return <AbsoluteFill style={{ opacity }}>
    {seg.video ? <OffthreadVideo muted src={staticFile(`broll/clips/${seg.video}`)} startFrom={Math.round((seg.videoStartSec ?? 0) * FPS)} style={style} /> : null}
    {seg.image ? <Img src={staticFile(`broll/${seg.image}`)} style={style} /> : null}
    {seg.graphic ? <Sequence from={Math.round((seg.graphicDelaySec ?? 0) * FPS)}><Graphic seg={seg} /></Sequence> : null}
    {seg.bubble ? <Sequence from={Math.round((seg.graphicDelaySec ?? 0) * FPS)}><Bubble text={seg.bubble} /></Sequence> : null}
  </AbsoluteFill>;
};

export const DynamicBRoll: React.FC<{ segments: BRollSegment[]; crossfadeFrames?: number }> = ({ segments, crossfadeFrames = 5 }) => (
  <>{segments.map((seg, i) => {
    const start = secToFrame(seg.startSec), frames = secToFrame(seg.endSec) - start;
    const tail = i < segments.length - 1 ? crossfadeFrames : 0;
    return <Sequence key={i} from={start} durationInFrames={frames + tail}><Segment seg={seg} frames={frames} cf={crossfadeFrames} /></Sequence>;
  })}</>
);
