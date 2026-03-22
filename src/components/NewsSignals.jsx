import React from 'react';
import Section from './Section.jsx';
import { sentimentColor, formatDate } from '../utils/format.js';

export default function NewsSignals({ news, signals, aiInsights }) {
  const sentiment = signals?.sentiment || aiInsights?.sentiment;
  const sColor = sentimentColor(sentiment);
  return (
    <Section title="News & Sentiment" accent="var(--accent)" subtitle="Recent coverage and market signals">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 9, background: `${sColor}12`, border: `1px solid ${sColor}35`, borderRadius: 7, padding: '9px 18px' }}>
          <div style={{ width: 7, height: 7, borderRadius: '50%', background: sColor, boxShadow: `0 0 7px ${sColor}` }} />
          <span style={{ fontFamily: "'DM Mono',monospace", fontSize: 10, color: 'var(--text2)', letterSpacing: '0.1em' }}>SENTIMENT:</span>
          <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 14, color: sColor }}>{(sentiment || 'neutral').toUpperCase()}</span>
        </div>
        {signals?.sentiment_reasoning && <p style={{ fontSize: 13, color: 'var(--text2)', fontFamily: "'Syne',sans-serif", lineHeight: 1.5 }}>{signals.sentiment_reasoning}</p>}
      </div>
      {aiInsights?.news_summary && (
        <div style={{ background: 'var(--accent3)', border: '1px solid rgba(245,166,35,0.15)', borderRadius: 10, padding: '16px 20px', marginBottom: 18 }}>
          <div style={{ fontFamily: "'DM Mono',monospace", fontSize: 10, color: 'var(--accent)', letterSpacing: '0.1em', marginBottom: 8 }}>AI SYNTHESIS</div>
          <p style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.7, fontFamily: "'Syne',sans-serif" }}>{aiInsights.news_summary}</p>
        </div>
      )}
      {news && news.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px,1fr))', gap: 12, marginBottom: 18 }}>
          {news.slice(0, 6).map((a, i) => (
            <a key={i} href={a.url} target="_blank" rel="noopener noreferrer" style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10, padding: '14px 16px', textDecoration: 'none', display: 'flex', flexDirection: 'column', gap: 7 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontFamily: "'DM Mono',monospace", fontSize: 9, color: 'var(--accent)', letterSpacing: '0.07em' }}>{a.source}</span>
                <span style={{ fontFamily: "'DM Mono',monospace", fontSize: 9, color: 'var(--text3)' }}>{formatDate(a.date)}</span>
              </div>
              <p style={{ fontSize: 13, color: 'var(--text1)', fontWeight: 600, lineHeight: 1.5, fontFamily: "'Syne',sans-serif" }}>{a.title}</p>
              {a.description && <p style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.5, fontFamily: "'Syne',sans-serif" }}>{a.description.slice(0,100)}…</p>}
              <span style={{ fontFamily: "'DM Mono',monospace", fontSize: 10, color: 'var(--blue)' }}>Read →</span>
            </a>
          ))}
        </div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        {signals?.hiring && (
          <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10, padding: '16px' }}>
            <div style={{ fontFamily: "'DM Mono',monospace", fontSize: 10, color: 'var(--text3)', letterSpacing: '0.1em', marginBottom: 8, textTransform: 'uppercase' }}>◈ Hiring Signal</div>
            <p style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6, fontFamily: "'Syne',sans-serif" }}>{signals.hiring}</p>
          </div>
        )}
        {signals?.expansion && (
          <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10, padding: '16px' }}>
            <div style={{ fontFamily: "'DM Mono',monospace", fontSize: 10, color: 'var(--text3)', letterSpacing: '0.1em', marginBottom: 8, textTransform: 'uppercase' }}>◉ Expansion Signal</div>
            <p style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6, fontFamily: "'Syne',sans-serif" }}>{signals.expansion}</p>
          </div>
        )}
      </div>
    </Section>
  );
}
