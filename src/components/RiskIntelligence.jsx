import React from 'react';
import Section from './Section.jsx';
import { riskColor } from '../utils/format.js';

const CATS = [
  { key: 'financial',   label: 'Financial Risk',   icon: '◈' },
  { key: 'market',      label: 'Market Risk',       icon: '◉' },
  { key: 'regulatory',  label: 'Regulatory Risk',   icon: '◫' },
  { key: 'technology',  label: 'Technology Risk',   icon: '◐' },
];

export default function RiskIntelligence({ risks, riskScore }) {
  if (!risks) return null;
  const color = riskColor(riskScore);
  return (
    <Section title="Risk Intelligence" accent="var(--red)" subtitle="Multi-dimensional risk assessment">
      <div style={{ marginBottom: 16 }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 9, background: `${color}12`, border: `1px solid ${color}35`, borderRadius: 7, padding: '9px 18px' }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: color, boxShadow: `0 0 7px ${color}` }} />
          <span style={{ fontFamily: "'DM Mono',monospace", fontSize: 10, color: 'var(--text2)', letterSpacing: '0.1em' }}>OVERALL RISK:</span>
          <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 14, color }}>{(riskScore || 'UNKNOWN').toUpperCase()}</span>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        {CATS.map(cat => (
          <div key={cat.key} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10, padding: '18px 20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 12 }}>
              <span style={{ color: 'var(--text3)', fontSize: 13 }}>{cat.icon}</span>
              <span style={{ fontFamily: "'DM Mono',monospace", fontSize: 10, color: 'var(--text2)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>{cat.label}</span>
            </div>
            {(risks[cat.key] || []).length === 0
              ? <p style={{ fontFamily: "'DM Mono',monospace", fontSize: 12, color: 'var(--green)' }}>No risks identified</p>
              : <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 9 }}>
                  {(risks[cat.key] || []).map((item, i) => (
                    <li key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                      <span style={{ color: 'var(--red)', fontSize: 11, flexShrink: 0, marginTop: 2 }}>⚠</span>
                      <span style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.5, fontFamily: "'Syne',sans-serif" }}>{item}</span>
                    </li>
                  ))}
                </ul>
            }
          </div>
        ))}
      </div>
    </Section>
  );
}
