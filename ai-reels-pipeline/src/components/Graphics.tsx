import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame } from 'remotion';
import { COLORS, FONT, FPS, HEAD, PANEL } from '../lib/constants';
import type { BRollSegment } from '../lib/dynamic-config';

const pop = (frame: number, delay = 0) =>
  spring({ frame: frame - delay, fps: FPS, config: { damping: 14, stiffness: 180 } });
const Bg: React.FC<{ children: React.ReactNode; low?: boolean; top?: boolean }> = ({ children, low, top }) => (
  <AbsoluteFill style={{ background: PANEL, fontFamily: FONT, alignItems: 'center', justifyContent: top ? 'flex-start' : low ? 'flex-end' : 'center', paddingTop: top ? 36 : 0, paddingBottom: low ? 84 : 50 }}>
    {children}
  </AbsoluteFill>
);

// Compact bill along the bottom of the hand-off clip, so faces and the paper stay visible.
const Invoice: React.FC = () => {
  const f = useCurrentFrame(); const s = pop(f, 3); const st = pop(f, 15);
  // Small card in the top-right corner, so the paper being handed over stays in view.
  return <AbsoluteFill style={{ fontFamily: FONT, alignItems: 'flex-end', paddingTop: 48, paddingRight: 44 }}>
    <div style={{ width: 440, background: 'rgba(255,249,238,0.94)', borderRadius: 24, padding: '22px 32px 26px', borderBottom: `10px solid ${COLORS.gold}`, transform: `translateY(${(s - 1) * 160}px)`, opacity: Math.min(1, s) }}>
      <div style={{ fontFamily: HEAD, fontSize: 64, fontWeight: 700, color: COLORS.brown, lineHeight: 1 }}>Invoice</div>
      <div style={{ fontSize: 32, fontWeight: 800, color: COLORS.black, margin: '8px 0 16px' }}>Total: $0.00</div>
      <div style={{ display: 'inline-block', border: `6px solid ${COLORS.red}`, color: COLORS.red, borderRadius: 14, padding: '4px 18px', fontSize: 44, fontWeight: 900, transform: `rotate(-4deg) scale(${interpolate(st, [0, 1], [2, 1])})`, opacity: Math.min(1, st) }}>NEVER SENT</div>
    </div></AbsoluteFill>;
};

// `low` puts the text under the faces in the clip, `top` puts it above them.
// `hook`: every line is on screen from the first frame, with the accent line in teal like the cover.
const BigText: React.FC<{ lines: string[]; accent?: number; hook?: boolean; low?: boolean; top?: boolean; size?: number }> = ({ lines, accent, hook, low, top, size = 176 }) => {
  const f = useCurrentFrame();
  return <Bg low={low} top={top}>{lines.map((l, i) => { const s = hook ? 1 : pop(f, i * 5); return (
    <div key={i} style={{ fontFamily: HEAD, fontStyle: 'italic', fontSize: size, fontWeight: 700, lineHeight: 0.98, letterSpacing: '-0.02em', textShadow: '0 4px 24px rgba(5,0,0,.6)', color: i === accent ? (hook ? COLORS.teal : COLORS.gold) : '#fff', transform: `scale(${s})`, opacity: Math.min(1, s), textAlign: 'center' }}>{l}</div>); })}</Bg>;
};

const Chat: React.FC<{ text: string; typeSec: number }> = ({ text, typeSec }) => {
  const f = useCurrentFrame(); const s = pop(f);
  const n = Math.floor(interpolate(f, [12, 12 + typeSec * FPS], [0, text.length], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  return <Bg><div style={{ width: 900, background: 'rgba(255,249,238,0.95)', borderRadius: 44, padding: '44px 48px', transform: `scale(${0.85 + 0.15 * s})`, opacity: Math.min(1, s) }}>
    <div style={{ fontSize: 34, fontWeight: 700, color: COLORS.brown, marginBottom: 30 }}>AI chat</div>
    <div style={{ fontFamily: HEAD, fontSize: 76, fontWeight: 700, color: COLORS.brown, textAlign: 'center', margin: '26px 0 46px', letterSpacing: '-0.02em' }}>What can I help with?</div>
    <div style={{ background: '#fff', borderRadius: 34, padding: '34px 38px', minHeight: 250, fontSize: 46, lineHeight: 1.35, fontWeight: 600, color: '#222' }}>
      {text.slice(0, n)}<span style={{ opacity: f % 16 < 9 ? 1 : 0, color: COLORS.teal }}>|</span>
    </div></div></Bg>;
};

const CountWords: React.FC<{ words: { text: string; at: number }[]; accent?: number[] }> = ({ words, accent }) => {
  const f = useCurrentFrame();
  const count = words.filter((w) => f >= w.at * FPS).length;
  return <Bg>
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '4px 30px', width: 980 }}>
      {words.map((w, i) => { const s = pop(f, Math.round(w.at * FPS)); return (
        <span key={i} style={{ fontFamily: HEAD, fontStyle: 'italic', fontSize: 148, fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.02, textShadow: '0 4px 24px rgba(5,0,0,.6)', color: (accent ?? []).includes(i) ? COLORS.gold : '#fff', display: 'inline-block', transform: `scale(${s})`, opacity: Math.min(1, s) }}>{w.text}</span>); })}
    </div>
    <div style={{ marginTop: 44, display: 'flex', gap: 14 }}>{words.map((_, i) => (
      <div key={i} style={{ width: 74, height: 74, borderRadius: 37, fontSize: 38, fontWeight: 900, color: i < count ? COLORS.black : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', background: i < count ? COLORS.teal : 'rgba(255,255,255,0.14)' }}>{i + 1}</div>))}</div>
  </Bg>;
};

const Cta: React.FC<{ keyword: string; revealSec: number; offer: string; size?: number; low?: boolean }> = ({ keyword, revealSec, offer, size = 190, low }) => {
  const f = useCurrentFrame(); const a = pop(f); const b = pop(f, Math.round(revealSec * FPS)); const pulse = 1 + 0.025 * Math.sin(f / 4);
  return <Bg low={low}>
    <div style={{ fontSize: 66, fontWeight: 800, color: '#fff', opacity: Math.min(1, a) }}>Comment</div>
    <div style={{ background: COLORS.gold, borderRadius: 40, padding: '6px 74px 18px', fontSize: size, whiteSpace: 'nowrap', fontWeight: 900, color: COLORS.black, letterSpacing: '-0.03em', transform: `scale(${a * pulse})`, margin: '12px 0 44px' }}>{keyword}</div>
    <div style={{ background: COLORS.cream, borderRadius: 30, padding: '20px 48px 28px', transform: `translateY(${(1 - b) * 120}px)`, opacity: Math.min(1, b), textAlign: 'center' }}>
      <div style={{ fontFamily: HEAD, fontSize: 76, fontWeight: 700, color: COLORS.brown }}>{offer}</div>
    </div></Bg>;
};

export const Bubble: React.FC<{ text: string }> = ({ text }) => {
  const s = pop(useCurrentFrame(), 2);
  return <div style={{ position: 'absolute', left: 44, top: 36, whiteSpace: 'nowrap', background: '#fff', color: '#111', fontFamily: FONT, fontSize: 46, fontWeight: 700, padding: '20px 34px', borderRadius: '44px 44px 44px 10px', transform: `scale(${s})`, transformOrigin: 'left bottom', boxShadow: '0 12px 40px rgba(0,0,0,.4)' }}>{text}</div>;
};

export const Graphic: React.FC<{ seg: BRollSegment }> = ({ seg }) => {
  const p = (seg.params ?? {}) as any;
  switch (seg.graphic) {
    case 'invoice': return <Invoice />;
    case 'bigText': return <BigText {...p} />;
    case 'chat': return <Chat {...p} />;
    case 'countWords': return <CountWords {...p} />;
    case 'cta': return <Cta {...p} />;
    default: return null;
  }
};
