import React from 'react';
import Section from '../Section.jsx';
import { formatNumber, sentimentColor, riskColor } from '../../utils/format.js';

export default function HistoricalSnapshots({ snapshots, companyName }) {
  if (!snapshots || snapshots.length < 2) return null;

  const latest = snapshots[snapshots.length - 1];
  const oldest = snapshots[0];

  const pct = (a, b) => {
    if (!a || !b || b === 0) return null;
    return ((a - b) / Math.abs(b) * 100).toFixed(1);
  };

  const revChange = pct(latest.revenue, oldest.revenue);
  const mcChange = pct(latest.marketCap, oldest.marketCap);

  return (
    <Section title="Historical Snapshots" accent="var(--blue)" subtitle={`${snapshots.length} saved snapshots — tracking changes over time`}>
      {/* Timeline */}
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4, marginBottom: 16 }}>
        {snapshots.map((s, i) => {
          const sColor = sentimentColor(s.sentiment);
          const rColor = riskColor(s.riskScore);
          return (
            <div key={i} style={{ flexShrink: 0, background: 'var(--bg2)', border: `1px solid ${i===snapshots.length-1?'rgba(245,166,35,0.4)':'var(--border)'}`, borderRadius: 8, padding: '12px 14px', minWidth: 160 }}>
              <div style={{ fontFamily: "'DM Mono',monospace", fontSize: 9, color: 'var(--text3)', marginBottom: 8 }}>
                {new Date(s.date).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'2-digit'})}
                {i===snapshots.length-1 && <span style={{ color:'var(--accent)', marginLeft:6 }}>LATEST</span>}
              </div>
              <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text1)', marginBottom: 4, fontFamily:"'Syne',sans-serif" }}>{formatNumber(s.marketCap)}</div>
              <div style={{ fontFamily: "'DM Mono',monospace", fontSize: 9, color: 'var(--text3)', marginBottom: 6 }}>Market Cap</div>
              <div style={{ display:'flex', gap:5 }}>
                <span style={{ fontFamily:"'DM Mono',monospace", fontSize:9, color:sColor, background:`${sColor}15`, border:`1px solid ${sColor}30`, borderRadius:4, padding:'2px 6px' }}>{(s.sentiment||'?').slice(0,4).toUpperCase()}</span>
                <span style={{ fontFamily:"'DM Mono',monospace", fontSize:9, color:rColor, background:`${rColor}15`, border:`1px solid ${rColor}30`, borderRadius:4, padding:'2px 6px' }}>{(s.riskScore||'?').toUpperCase()}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Delta summary */}
      {snapshots.length >= 2 && (
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
          <DeltaCard label="Market Cap Change" value={mcChange} old={formatNumber(oldest.marketCap)} new_={formatNumber(latest.marketCap)} />
          <DeltaCard label="Revenue Change" value={revChange} old={formatNumber(oldest.revenue)} new_={formatNumber(latest.revenue)} />
          <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:8, padding:'14px', gridColumn:'span 2' }}>
            <div style={{ fontFamily:"'DM Mono',monospace", fontSize:9, color:'var(--text3)', letterSpacing:'0.1em', marginBottom:8 }}>SENTIMENT TRAJECTORY</div>
            <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
              {snapshots.map((s,i) => {
                const c = sentimentColor(s.sentiment);
                return (
                  <React.Fragment key={i}>
                    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:3 }}>
                      <div style={{ width:10, height:10, borderRadius:'50%', background:c }} />
                      <span style={{ fontFamily:"'DM Mono',monospace", fontSize:8, color:'var(--text3)' }}>{new Date(s.date).toLocaleDateString('en-US',{month:'short'})}</span>
                    </div>
                    {i < snapshots.length-1 && <div style={{ flex:1, height:1, background:'var(--border)', minWidth:16 }} />}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </Section>
  );
}

function DeltaCard({ label, value, old, new_ }) {
  const isUp = value > 0;
  const color = value === null ? 'var(--text3)' : isUp ? 'var(--green)' : 'var(--red)';
  return (
    <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:8, padding:'14px' }}>
      <div style={{ fontFamily:"'DM Mono',monospace", fontSize:9, color:'var(--text3)', letterSpacing:'0.1em', marginBottom:8 }}>{label.toUpperCase()}</div>
      <div style={{ display:'flex', alignItems:'baseline', gap:8, marginBottom:6 }}>
        <span style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:20, color }}>{value!==null ? `${value>0?'+':''}${value}%` : 'N/A'}</span>
      </div>
      <div style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:'var(--text3)' }}>
        {old} → {new_}
      </div>
    </div>
  );
}
