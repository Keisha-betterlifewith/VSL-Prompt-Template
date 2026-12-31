export type GraphicType = 'invoice' | 'bigText' | 'chat' | 'countWords' | 'cta';
export interface BRollSegment {
  video?: string; image?: string; graphic?: GraphicType; graphicDelaySec?: number; params?: Record<string, any>;
  bubble?: string;            // text-message bubble over a clip
  startSec: number; endSec: number; objectPosition?: string;
  scaleFrom?: number; scaleTo?: number; videoStartSec?: number;
}
export interface CaptionChunk { text: string; startSec: number; endSec: number }
export interface ReelConfig {
  id: string; duration: number; avatarSrc: string; avatarMarginTop?: number;
  brollSegments: BRollSegment[]; captionChunks: CaptionChunk[]; crossfadeFrames?: number;
}
