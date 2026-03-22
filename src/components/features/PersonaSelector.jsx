import React from 'react';
import { PERSONAS } from '../../hooks/usePersona.js';

export default function PersonaSelector({ active, onChange }) {
  return (
    <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:10, padding:'16px', marginBottom:24 }}>
      <div style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:'var(--text3)', letterSpacing:'0.12em', marginBottom:12 }}>ANALYST PERSONA — report tone & focus</div>
      <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
        {PERSONAS.map(p => (
          <button key={p.id} onClick={() => onChange(p.id)} style={{ display:'flex', alignItems:'center', gap:7, padding:'8px 14px', background: active===p.id ? `${p.color}15` : 'var(--bg3)', border: `1px solid ${active===p.id ? p.color+'50' : 'var(--border)'}`, borderRadius:7, cursor:'pointer', transition:'all 0.15s' }}>
            <span style={{ fontSize:13, color: active===p.id ? p.color : 'var(--text3)' }}>{p.icon}</span>
            <div style={{ textAlign:'left' }}>
              <div style={{ fontFamily:"'Syne',sans-serif", fontSize:12, fontWeight:600, color: active===p.id ? p.color : 'var(--text1)' }}>{p.label}</div>
              <div style={{ fontFamily:"'DM Mono',monospace", fontSize:9, color:'var(--text3)', marginTop:1 }}>{p.description}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
