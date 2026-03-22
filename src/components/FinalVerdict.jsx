import React from 'react';
import { sentimentColor } from '../utils/format.js';

export default function FinalVerdict({ aiInsights, signals, companyName }) {
  const verdict = aiInsights?.final_verdict;
  const sentiment = aiInsights?.sentiment || signals?.sentiment;
  const sColor = sentimentColor(sentiment);
  if (!verdict) return null;
  return (
    <div style={{ background: `linear-gradient(135deg, var(--accent3) 0%, var(--bg2) 60%)`, border: '1px solid rgba(245,166,35,0.2)', borderRadius: 14, padding: '26px 30px', marginBottom: 48, animation: 'fadeUp 0.5s ease both' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18, flexWrap: 'wrap' }}>
        <div style={{ width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--accent3)', border: '1px solid rgba(245,166,35,0.2)', borderRadius: 10, flexShrink: 0 }}>
          <svg width="22" height="22" viewBox="0 0 28 28" fill="none"><path d="M14 2L4 8V20L14 26L24 20V8L14 2Z" stroke="rgba(245,166,35,0.8)" strokeWidth="1.5" fill="rgba(245,166,35,0.08)"/><path d="M14 7L8 11V17L14 21L20 17V11L14 7Z" fill="rgba(245,166,35,0.3)"/><circle cx="14" cy="14" r="2" fill="#f5a623"/></svg>
        </div>
        <div>
          <div style={{ fontFamily: "'DM Mono',monospace", fontSize: 10, letterSpacing: '0.14em', color: 'var(--accent)', marginBottom: 3 }}>◆ AI ANALYST VERDICT</div>
          <h3 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 16, color: 'var(--text1)' }}>Intelligence Report: {companyName}</h3>
        </div>
        <div style={{ marginLeft: 'auto', color: sColor, border: `1px solid ${sColor}35`, background: `${sColor}10`, fontFamily: "'DM Mono',monospace", fontSize: 12, fontWeight: 600, letterSpacing: '0.08em', borderRadius: 20, padding: '6px 16px', flexShrink: 0 }}>
          {(sentiment || 'neutral').toUpperCase()}
        </div>
      </div>
      <div style={{ height: 1, background: 'rgba(245,166,35,0.12)', marginBottom: 18 }} />
      <p style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.8, fontFamily: "'Syne',sans-serif" }}>{verdict}</p>
      <div style={{ marginTop: 20, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
        <span style={{ fontFamily: "'DM Mono',monospace", fontSize: 9, color: 'var(--text3)', letterSpacing: '0.06em' }}>◈ Monarch Intelligence · Yahoo Finance · GNews · Anthropic AI</span>
      </div>
    </div>
  );
}
