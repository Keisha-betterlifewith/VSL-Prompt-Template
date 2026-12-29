import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { COLORS, FONT, secToFrame } from '../lib/constants';
import type { CaptionChunk } from '../lib/dynamic-config';

export const DynamicCaptionOverlay: React.FC<{ chunks: CaptionChunk[]; topOffset: number }> = ({ chunks, topOffset }) => {
  const frame = useCurrentFrame();
  const c = chunks.find((k) => frame >= secToFrame(k.startSec) && frame < secToFrame(k.endSec));
  if (!c) return null;
  const start = secToFrame(c.startSec);
  const o = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
  return <div style={{ position: 'absolute', top: topOffset - 46, left: 0, width: '100%', display: 'flex', justifyContent: 'center', zIndex: 100 }}>
    <div style={{ transform: `scale(${interpolate(frame, [start, start + 3], [0.8, 1], o)})`, background: COLORS.teal, borderRadius: 18, padding: '12px 34px 16px', boxShadow: '0 4px 20px rgba(5,0,0,.45), 0 2px 8px rgba(0,0,0,.3)', color: COLORS.black, fontFamily: FONT, fontSize: 58, fontWeight: 900, letterSpacing: '-0.01em', lineHeight: 1.1, whiteSpace: 'nowrap' }}>{c.text}</div>
  </div>;
};
