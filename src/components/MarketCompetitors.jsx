import React from 'react';
import Section from './Section.jsx';

export default function MarketCompetitors({ market, competitors, company }) {
  if (!market && !competitors) return null;
  const direct = competitors?.direct || [];
  const indirect = competitors?.indirect || [];
  return (
    <Section title="Market Intelligence" accent="var(--green)" subtitle="Competitive landscape and positioning">
      {market?.position && (
        <div style={{ background: 'var(--green2)', border: '1px solid var(--border)', borderRadius: 10, padding: '16px 20px', marginBottom: 18 }}>
          <div style={{ fontFamily: "'DM Mono',monospace", fontSize: 10, color: 'var(--green)', letterSpacing: '0.1em', marginBottom: 8 }}>MARKET POSITION</div>
          <p style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.7, fontFamily: "'Syne',sans-serif" }}>{market.position}</p>
        </div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {direct.length > 0 && (
          <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10, padding: '18px 20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 14 }}>
              <div style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--green)' }} />
              <span style={{ fontFamily: "'DM Mono',monospace", fontSize: 10, color: 'var(--text2)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Direct Competitors</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {direct.map((c, i) => (
                <div key={i} style={{ background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 6, padding: '6px 13px', fontFamily: "'Syne',sans-serif", fontSize: 13, color: 'var(--text1)', fontWeight: 600 }}>{c}</div>
              ))}
            </div>
          </div>
        )}
        {indirect.length > 0 && (
          <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10, padding: '18px 20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 14 }}>
              <div style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--text3)' }} />
              <span style={{ fontFamily: "'DM Mono',monospace", fontSize: 10, color: 'var(--text2)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Indirect / Adjacent</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {indirect.map((c, i) => (
                <div key={i} style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 6, padding: '6px 13px', fontFamily: "'Syne',sans-serif", fontSize: 13, color: 'var(--text2)' }}>{c}</div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Section>
  );
}
