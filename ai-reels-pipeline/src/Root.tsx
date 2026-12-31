import React from 'react';
import { Composition, Still } from 'remotion';
import { Cover } from './Cover';
import { DynamicReel } from './DynamicReel';
import { FPS, HEIGHT, WIDTH } from './lib/constants';
import type { ReelConfig } from './lib/dynamic-config';
const config: ReelConfig = { id: 'preview', duration: 750, avatarSrc: 'avatars/chair-v1.mp4', brollSegments: [], captionChunks: [] };
export const Root: React.FC = () => (<>
  <Composition id="DynamicReel" component={DynamicReel} durationInFrames={750} width={WIDTH} height={HEIGHT} fps={FPS}
    defaultProps={{ config }} calculateMetadata={({ props }) => ({ durationInFrames: props.config.duration })} />
  <Still id="Cover" component={Cover} width={WIDTH} height={HEIGHT} defaultProps={{ cover: { frame: '', subject: '', hook: ['HOOK'] } }} />
</>);
