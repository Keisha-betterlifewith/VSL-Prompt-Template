import React from 'react';
import { Composition } from 'remotion';
import { DynamicReel } from './DynamicReel';
import { FPS, HEIGHT, WIDTH } from './lib/constants';
import type { ReelConfig } from './lib/dynamic-config';
const config: ReelConfig = { id: 'preview', duration: 750, avatarSrc: 'avatars/chair-v1.mp4', brollSegments: [], captionChunks: [] };
export const Root: React.FC = () => (
  <Composition id="DynamicReel" component={DynamicReel} durationInFrames={750} width={WIDTH} height={HEIGHT} fps={FPS}
    defaultProps={{ config }} calculateMetadata={({ props }) => ({ durationInFrames: props.config.duration })} />
);
