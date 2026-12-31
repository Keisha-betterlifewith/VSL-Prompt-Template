import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { COLORS, FONT, HEAD } from './lib/constants';

export interface CoverConfig {
  frame: string; subject: string; room?: string;
  layout?: 'behind' | 'chest' | 'editorial';
  shade?: number;             // 0-1, how much the soft room is darkened behind the text
  lead?: string;              // small supporting line, contrasting color
  hook: string[];             // big lines, always signature teal
  tail?: string;              // editorial: small label under the hook
  tag?: string;               // short payoff line on the gold strip
  handle?: string;
  hookStyle?: 'caps' | 'italic';
  underline?: boolean;        // gold stroke under the hook
  hookSize?: number; hookTop?: number; subjectY?: number; subjectX?: number; subjectScale?: number; tagTop?: number;
}
const abs = (top: number, more: React.CSSProperties = {}): React.CSSProperties => ({ position: 'absolute', top, left: 0, width: '100%', ...more });

// Everything important stays between y=240 and y=1680, the part the 3:4 profile grid shows.
export const Cover: React.FC<{ cover: CoverConfig }> = ({ cover: c }) => {
  const layout = c.layout ?? 'behind';
  const D = {
    behind: { style: 'caps', size: 200, top: 262, y: 306, x: 0, s: 1, tag: 1556 },
    chest: { style: 'italic', size: 190, top: 1212, y: 0, x: 0, s: 1, tag: 262 },
    editorial: { style: 'italic', size: 262, top: 262, y: 420, x: 0, s: 1, tag: 1540 },
  }[layout];
  const italic = (c.hookStyle ?? D.style) === 'italic';
  const size = c.hookSize ?? D.size;
  const left = layout === 'editorial';
  const hook = c.hook.map((l, i) => <div key={i} style={{ fontFamily: HEAD, fontWeight: 700, fontStyle: italic ? 'italic' : 'normal', fontSize: size, lineHeight: italic ? 0.8 : 0.84, letterSpacing: italic ? '-0.03em' : '-0.012em', color: COLORS.teal, WebkitTextStroke: `3px ${COLORS.teal}`, whiteSpace: 'nowrap', textShadow: '0 6px 30px rgba(5,0,0,.6)', marginLeft: left ? i * 90 : 0 }}>{l}</div>);
  const lead = c.lead ? (left
    ? <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 62, lineHeight: 1.05, color: COLORS.cream, marginBottom: 18, borderLeft: `6px solid ${COLORS.gold}`, paddingLeft: 24 }}>{c.lead}</div>
    : <div style={{ fontFamily: HEAD, fontStyle: italic ? 'normal' : 'italic', fontWeight: 700, fontSize: 96, lineHeight: 1, color: layout === 'chest' ? COLORS.gold : COLORS.cream, marginBottom: 6, textShadow: '0 4px 20px rgba(5,0,0,.8)' }}>{c.lead}</div>) : null;
  const text = <div style={abs(c.hookTop ?? D.top, left ? { paddingLeft: 70 } : { textAlign: 'center' })}>
    {lead}{hook}
    {c.underline ? <svg width={620} height={44} viewBox="0 0 620 44" style={{ display: 'block', margin: left ? '40px 0 0' : '46px auto 0' }}><path d="M8 30 C 160 6, 420 4, 612 18 C 460 16, 300 22, 190 38" fill="none" stroke={COLORS.gold} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /></svg> : null}
    {c.tail ? <span style={{ display: 'inline-block', marginTop: 78, background: COLORS.cream, color: COLORS.brown, fontFamily: FONT, fontWeight: 900, fontSize: 50, padding: '8px 24px 12px' }}>{c.tail}</span> : null}
  </div>;
  const shade = c.shade ?? 0.42;
  const full = layout === 'chest';     // the untouched frame, text over the chest
  return <AbsoluteFill style={{ background: COLORS.black }}>
    {/* The real room, slightly out of focus and see-through. No flat color behind the subject. */}
    <Img src={staticFile(full ? c.frame : c.room ?? c.frame)} style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover' }} />
    <AbsoluteFill style={{ background: full
      ? 'linear-gradient(180deg, rgba(5,0,0,.4) 0%, rgba(5,0,0,0) 22%, rgba(5,0,0,0) 56%, rgba(5,0,0,.72) 76%, rgba(5,0,0,.85) 100%)'
      : `linear-gradient(180deg, rgba(5,0,0,${shade}) 0%, rgba(5,0,0,${shade}) 36%, rgba(5,0,0,${shade * 0.3}) 70%, rgba(5,0,0,.2) 100%)` }} />
    {full ? null : text}
    {full ? null : <Img src={staticFile(c.subject)} style={{ position: 'absolute', width: 1080, transform: `translate(${c.subjectX ?? D.x}px, ${c.subjectY ?? D.y}px) scale(${c.subjectScale ?? D.s})`, transformOrigin: 'top center', filter: 'drop-shadow(0 0 34px rgba(5,0,0,.6))' }} />}
    {full ? text : <AbsoluteFill style={{ background: 'linear-gradient(180deg, transparent 74%, rgba(5,0,0,.75) 100%)' }} />}
    {c.tag ? <div style={abs(c.tagTop ?? D.tag, { display: 'flex', justifyContent: 'center' })}>
      <div style={{ background: COLORS.gold, color: COLORS.black, fontFamily: FONT, fontWeight: 900, fontSize: 66, letterSpacing: '-0.01em', padding: '12px 40px 16px', borderRadius: 14, transform: 'rotate(-2deg)', boxShadow: '0 10px 34px rgba(5,0,0,.5)' }}>{c.tag}</div></div> : null}
    {c.handle ? <div style={abs(1740, { textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 36, color: COLORS.cream })}>{c.handle}</div> : null}
  </AbsoluteFill>;
};
