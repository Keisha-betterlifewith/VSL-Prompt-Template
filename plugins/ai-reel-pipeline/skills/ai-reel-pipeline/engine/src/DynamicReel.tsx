import React from 'react';
import { AbsoluteFill, OffthreadVideo, staticFile } from 'remotion';
import { BOTTOM_HEIGHT, COLORS, TOP_HEIGHT } from './lib/constants';
import type { ReelConfig } from './lib/dynamic-config';
import { DynamicBRoll } from './components/DynamicBRoll';
import { DynamicCaptionOverlay } from './components/DynamicCaptionOverlay';

export const DynamicReel: React.FC<{ config: ReelConfig }> = ({ config }) => (
  <AbsoluteFill style={{ backgroundColor: COLORS.black }}>
    <div style={{ position: 'absolute', inset: 0, height: TOP_HEIGHT, overflow: 'hidden' }}>
      <DynamicBRoll segments={config.brollSegments} crossfadeFrames={config.crossfadeFrames} />
    </div>
    <div style={{ position: 'absolute', top: TOP_HEIGHT, left: 0, width: '100%', height: BOTTOM_HEIGHT, overflow: 'hidden' }}>
      <OffthreadVideo src={staticFile(config.avatarSrc)} style={{ width: '100%', height: 'auto', marginTop: config.avatarMarginTop ?? -280 }} />
    </div>
    <div style={{ position: 'absolute', top: TOP_HEIGHT, width: '100%', height: 6, marginTop: -3, background: COLORS.gold }} />
    <DynamicCaptionOverlay chunks={config.captionChunks} topOffset={TOP_HEIGHT} />
  </AbsoluteFill>
);
