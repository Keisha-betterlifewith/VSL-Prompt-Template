import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame } from 'remotion';
import { COLORS, FONT, FPS, PURPLE } from '../lib/constants';
import type { BRollSegment } from '../lib/dynamic-config';

const pop = (frame: number, delay = 0) =>
  spring({ frame: frame - delay, fps: FPS, config: { damping: 14, stiffness: 180 } });
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 35%, #2b1240 0%, #0c0712 70%)', fontFamily: FONT, alignItems: 'center', justifyContent: 'center', paddingBottom: 50 }}>
    {children}
  </AbsoluteFill>
);

const Invoice: React.FC = () => {
  const f = useCurrentFrame(); const s = pop(f, 1); const stamp = pop(f, 16);
  const row = (a: string, b: string) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 36, padding: '17px 0', borderBottom: '2px solid #eee', color: '#333', fontWeight: 600 }}><span>{a}</span><span>{b}</span></div>
  );
  return <Bg><div style={{ width: 780, background: '#fff', borderRadius: 28, padding: '42px 50px', transform: `translateY(${(1 - s) * 200}px) rotate(-2deg)`, opacity: Math.min(1, s), position: 'relative' }}>
    <div style={{ fontSize: 62, fontWeight: 900, color: '#111', letterSpacing: '-0.03em', marginBottom: 14 }}>INVOICE</div>
    {row('Years of helping people', '$0.00')}{row('Your time', '$0.00')}{row('Your knowledge', '$0.00')}
    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 58, fontWeight: 900, paddingTop: 24, color: '#111' }}><span>Total</span><span style={{ color: COLORS.red }}>$0.00</span></div>
    <div style={{ position: 'absolute', right: 36, top: 36, border: `7px solid ${COLORS.red}`, color: COLORS.red, borderRadius: 14, padding: '6px 20px', fontSize: 40, fontWeight: 900, transform: `rotate(8deg) scale(${interpolate(stamp, [0, 1], [2, 1])})`, opacity: Math.min(1, stamp) }}>NEVER SENT</div>
  </div></Bg>;
};

const BigText: React.FC<{ lines: string[]; accent?: number }> = ({ lines, accent }) => {
  const f = useCurrentFrame();
  return <Bg>{lines.map((l, i) => { const s = pop(f, i * 5); return (
    <div key={i} style={{ fontSize: 142, fontWeight: 900, lineHeight: 1.06, letterSpacing: '-0.04em', color: i === accent ? COLORS.amber : '#fff', transform: `scale(${s})`, opacity: Math.min(1, s), textAlign: 'center' }}>{l}</div>); })}</Bg>;
};

const Chat: React.FC<{ text: string; typeSec: number }> = ({ text, typeSec }) => {
  const f = useCurrentFrame(); const s = pop(f);
  const n = Math.floor(interpolate(f, [12, 12 + typeSec * FPS], [0, text.length], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  return <Bg><div style={{ width: 900, background: '#fff', borderRadius: 44, padding: '44px 48px', transform: `scale(${0.85 + 0.15 * s})`, opacity: Math.min(1, s) }}>
    <div style={{ fontSize: 34, fontWeight: 700, color: '#666', marginBottom: 30 }}>AI chat</div>
    <div style={{ fontSize: 56, fontWeight: 800, color: '#111', textAlign: 'center', margin: '26px 0 46px', letterSpacing: '-0.02em' }}>What can I help with?</div>
    <div style={{ background: '#f3f3f5', borderRadius: 34, padding: '34px 38px', minHeight: 250, fontSize: 46, lineHeight: 1.35, fontWeight: 600, color: '#222' }}>
      {text.slice(0, n)}<span style={{ opacity: f % 16 < 9 ? 1 : 0, color: '#9B30FF' }}>|</span>
    </div></div></Bg>;
};

const CountWords: React.FC<{ words: { text: string; at: number }[] }> = ({ words }) => {
  const f = useCurrentFrame();
  const count = words.filter((w) => f >= w.at * FPS).length;
  return <Bg>
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '4px 30px', width: 980 }}>
      {words.map((w, i) => { const s = pop(f, Math.round(w.at * FPS)); return (
        <span key={i} style={{ fontSize: 122, fontWeight: 900, letterSpacing: '-0.04em', lineHeight: 1.15, color: i === 3 || i === 4 ? COLORS.amber : '#fff', display: 'inline-block', transform: `scale(${s})`, opacity: Math.min(1, s) }}>{w.text}</span>); })}
    </div>
    <div style={{ marginTop: 44, display: 'flex', gap: 14 }}>{words.map((_, i) => (
      <div key={i} style={{ width: 74, height: 74, borderRadius: 37, fontSize: 38, fontWeight: 900, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', background: i < count ? PURPLE : 'rgba(255,255,255,0.14)' }}>{i + 1}</div>))}</div>
  </Bg>;
};

const Cta: React.FC<{ keyword: string; revealSec: number }> = ({ keyword, revealSec }) => {
  const f = useCurrentFrame(); const a = pop(f); const b = pop(f, Math.round(revealSec * FPS)); const pulse = 1 + 0.025 * Math.sin(f / 4);
  return <Bg>
    <div style={{ fontSize: 66, fontWeight: 800, color: '#fff', opacity: Math.min(1, a) }}>Comment</div>
    <div style={{ background: PURPLE, borderRadius: 40, padding: '10px 74px 18px', fontSize: 200, fontWeight: 900, color: '#fff', letterSpacing: '-0.03em', transform: `scale(${a * pulse})`, margin: '12px 0 44px' }}>{keyword}</div>
    <div style={{ background: '#fff', borderRadius: 30, padding: '26px 48px', transform: `translateY(${(1 - b) * 120}px)`, opacity: Math.min(1, b), textAlign: 'center' }}>
      <div style={{ fontSize: 60, fontWeight: 900, color: '#111', letterSpacing: '-0.02em' }}>FREE 90-Day Roadmap</div>
    </div></Bg>;
};

export const Bubble: React.FC<{ text: string }> = ({ text }) => {
  const s = pop(useCurrentFrame(), 2);
  return <div style={{ position: 'absolute', left: 60, top: 70, maxWidth: 780, background: '#fff', color: '#111', fontFamily: FONT, fontSize: 52, fontWeight: 700, padding: '26px 40px', borderRadius: '44px 44px 44px 10px', transform: `scale(${s})`, transformOrigin: 'left bottom', boxShadow: '0 12px 40px rgba(0,0,0,.4)' }}>{text}</div>;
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
