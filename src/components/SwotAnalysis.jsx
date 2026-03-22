import React from 'react';
import Section from './Section.jsx';

const QUADRANTS = [
  { key: 'strengths',    label: 'Strengths',    color: 'var(--green)', bg: 'var(--green2)', icon: '▲' },
  { key: 'weaknesses',   label: 'Weaknesses',   color: 'var(--red)',   bg: 'var(--red2)',   icon: '▼' },
  { key: 'opportunities',label: 'Opportunities',color: 'var(--blue)',  bg: 'var(--blue2)',  icon: '◆' },
  { key: 'threats',      label: 'Threats',      color: 'var(--accent)',bg: 'var(--accent2)',icon: '◉' },
];

export default function SwotAnalysis({ swot }) {
  if (!swot) return null;
  return (
    <Section title="SWOT Analysis" accent="var(--purple)" subtitle="AI-synthesized strategic assessment">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        {QUADRANTS.map(q => (
          <div key={q.key} style={{ background: q.bg, border: '1px solid var(--border)', borderRadius: 10, padding: '18px 20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 14 }}>
              <span style={{ fontSize: 12, color: q.color }}>{q.icon}</span>
              <span style={{ fontFamily: "'DM Mono',monospace", fontSize: 10, color: q.color, letterSpacing: '0.1em', textTransform: 'uppercase' }}>{q.label}</span>
            </div>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {(swot[q.key] || []).map((item, i) => (
                <li key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                  <span style={{ color: q.color, fontSize: 14, lineHeight: 1.5, flexShrink: 0 }}>—</span>
                  <span style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.5, fontFamily: "'Syne',sans-serif" }}>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
