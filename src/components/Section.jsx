import React from 'react';

export default function Section({ title, subtitle, children, accent, id }) {
  return (
    <section id={id} style={{ marginBottom: 36, scrollMarginTop: 72, animation: 'fadeUp 0.4s ease both' }}>
      <div style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
          {accent && <div style={{ width: 3, height: 18, borderRadius: 2, background: accent, flexShrink: 0 }} />}
          <h2 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 16, color: 'var(--text1)', letterSpacing: '-0.01em' }}>{title}</h2>
        </div>
        {subtitle && <p style={{ fontFamily: "'DM Mono',monospace", fontSize: 11, color: 'var(--text3)', paddingLeft: accent ? 13 : 0 }}>{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}
