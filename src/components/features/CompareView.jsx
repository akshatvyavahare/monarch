import React, { useState } from 'react';
import axios from 'axios';
import { formatNumber, formatPercent } from '../../utils/format.js';

export default function CompareView({ onBack, theme }) {
  const [compA, setCompA] = useState('');
  const [compB, setCompB] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const run = async () => {
    if (!compA.trim() || !compB.trim()) return;
    setLoading(true); setError(null); setResult(null);
    try {
      const { data } = await axios.post('/api/compare', { company1: compA.trim(), company2: compB.trim() }, { timeout: 60000 });
      setResult(data);
    } catch(e) { setError(e.response?.data?.error || e.message); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg)' }}>
      {/* Top bar */}
      <div style={{ height:52, background:'var(--bg2)', borderBottom:'1px solid var(--border)', display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 24px', position:'sticky', top:0, zIndex:100 }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <svg width="18" height="18" viewBox="0 0 28 28" fill="none"><path d="M14 2L4 8V20L14 26L24 20V8L14 2Z" stroke="rgba(245,166,35,0.8)" strokeWidth="1.5" fill="rgba(245,166,35,0.08)"/><path d="M14 7L8 11V17L14 21L20 17V11L14 7Z" fill="rgba(245,166,35,0.3)"/><circle cx="14" cy="14" r="2" fill="#f5a623"/></svg>
          <span style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:14, letterSpacing:'.14em' }}>MONARCH</span>
          <div style={{ width:1, height:18, background:'var(--border2)' }} />
          <span style={{ fontFamily:"'DM Mono',monospace", fontSize:11, color:'var(--text3)' }}>Company Comparison</span>
        </div>
        <button onClick={onBack} style={{ background:'var(--accent)', color:'#0d0f14', border:'none', borderRadius:7, padding:'7px 16px', fontFamily:"'Syne',sans-serif", fontSize:12, fontWeight:700, cursor:'pointer' }}>← Back</button>
      </div>

      <div style={{ padding:'32px 36px', maxWidth:1100, margin:'0 auto' }}>
        {/* Input */}
        <div style={{ display:'flex', gap:12, marginBottom:24, alignItems:'flex-end' }}>
          {[{val:compA,set:setCompA,label:'Company A'},{val:compB,set:setCompB,label:'Company B'}].map(({val,set,label},i) => (
            <div key={i} style={{ flex:1 }}>
              <div style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:'var(--text3)', letterSpacing:'0.1em', marginBottom:6 }}>{label.toUpperCase()}</div>
              <input value={val} onChange={e=>set(e.target.value)} onKeyDown={e=>e.key==='Enter'&&run()} placeholder={i===0?'e.g. Apple':'e.g. Microsoft'} style={{ width:'100%', background:'var(--bg2)', border:'1px solid var(--border2)', borderRadius:8, padding:'12px 14px', color:'var(--text1)', fontFamily:"'Syne',sans-serif", fontSize:14, outline:'none' }} />
            </div>
          ))}
          <button onClick={run} disabled={!compA.trim()||!compB.trim()||loading} style={{ background:'var(--text1)', color:'var(--bg)', border:'none', borderRadius:8, padding:'12px 24px', fontFamily:"'Syne',sans-serif", fontSize:13, fontWeight:700, cursor:'pointer', opacity:!compA.trim()||!compB.trim()||loading?0.5:1, flexShrink:0, display:'flex', alignItems:'center', gap:8 }}>
            {loading ? <><MiniSpinner />Comparing…</> : 'Compare →'}
          </button>
        </div>

        {error && <div style={{ padding:'12px 16px', background:'var(--red2)', border:'1px solid rgba(248,113,113,0.25)', borderRadius:8, fontFamily:"'DM Mono',monospace", fontSize:12, color:'var(--red)', marginBottom:20 }}>⚠ {error}</div>}

        {loading && (
          <div style={{ textAlign:'center', padding:'60px 0', fontFamily:"'DM Mono',monospace", fontSize:13, color:'var(--text2)' }}>
            <div style={{ marginBottom:12 }}>Fetching financial data & generating AI comparison…</div>
            <div style={{ fontFamily:"'DM Mono',monospace", fontSize:11, color:'var(--text3)' }}>This may take 20–30 seconds</div>
          </div>
        )}

        {result && <ComparisonResult result={result} />}
      </div>
    </div>
  );
}

function ComparisonResult({ result }) {
  const { company1, company2, comparison } = result;
  const c = comparison;
  const nameA = company1.name, nameB = company2.name;
  const fA = company1.financials, fB = company2.financials;

  return (
    <div>
      {/* Summary banner */}
      <div style={{ background:'linear-gradient(135deg,var(--accent3) 0%,var(--bg2) 60%)', border:'1px solid rgba(245,166,35,0.2)', borderRadius:12, padding:'22px 24px', marginBottom:24 }}>
        <div style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:'var(--accent)', letterSpacing:'0.12em', marginBottom:8 }}>◆ AI COMPARISON VERDICT</div>
        <p style={{ fontSize:14, color:'var(--text1)', lineHeight:1.7, fontFamily:"'Syne',sans-serif", marginBottom:12 }}>{c.summary}</p>
        <div style={{ display:'inline-flex', alignItems:'center', gap:10, background:'var(--accent2)', border:'1px solid rgba(245,166,35,0.3)', borderRadius:8, padding:'8px 16px' }}>
          <span style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:'var(--text2)' }}>OVERALL WINNER:</span>
          <span style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:15, color:'var(--accent)' }}>{c.winner_overall}</span>
        </div>
        {c.winner_reasoning && <p style={{ marginTop:10, fontSize:13, color:'var(--text2)', fontFamily:"'Syne',sans-serif", lineHeight:1.6 }}>{c.winner_reasoning}</p>}
      </div>

      {/* Head-to-head metrics */}
      <div style={{ marginBottom:24 }}>
        <div style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:'var(--text3)', letterSpacing:'0.1em', marginBottom:12 }}>HEAD-TO-HEAD FINANCIALS</div>
        <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:10, overflow:'hidden' }}>
          <div style={{ display:'grid', gridTemplateColumns:'160px 1fr 1fr', background:'var(--bg3)', borderBottom:'1px solid var(--border)' }}>
            <div style={{ padding:'10px 14px', fontFamily:"'DM Mono',monospace", fontSize:10, color:'var(--text3)' }}>METRIC</div>
            <div style={{ padding:'10px 14px', fontFamily:"'DM Mono',monospace", fontSize:10, color:'var(--accent)', letterSpacing:'0.08em', borderLeft:'1px solid var(--border)' }}>{nameA.toUpperCase()}</div>
            <div style={{ padding:'10px 14px', fontFamily:"'DM Mono',monospace", fontSize:10, color:'var(--blue)', letterSpacing:'0.08em', borderLeft:'1px solid var(--border)' }}>{nameB.toUpperCase()}</div>
          </div>
          {[
            ['Market Cap', formatNumber(fA.marketCap), formatNumber(fB.marketCap)],
            ['Revenue', formatNumber(fA.revenue), formatNumber(fB.revenue)],
            ['Net Income', formatNumber(fA.netIncome), formatNumber(fB.netIncome)],
            ['Profit Margin', formatPercent(fA.profitMargin), formatPercent(fB.profitMargin)],
            ['Revenue Growth', formatPercent(fA.revenueGrowth), formatPercent(fB.revenueGrowth)],
            ['P/E Ratio', fA.peRatio?`${fA.peRatio.toFixed(1)}x`:'N/A', fB.peRatio?`${fB.peRatio.toFixed(1)}x`:'N/A'],
            ['Return on Equity', formatPercent(fA.returnOnEquity), formatPercent(fB.returnOnEquity)],
            ['Free Cash Flow', formatNumber(fA.freeCashFlow), formatNumber(fB.freeCashFlow)],
            ['Employees', fA.employees?.toLocaleString()||'N/A', fB.employees?.toLocaleString()||'N/A'],
          ].map(([label, va, vb], i) => (
            <div key={i} style={{ display:'grid', gridTemplateColumns:'160px 1fr 1fr', borderBottom:'1px solid var(--border)' }}>
              <div style={{ padding:'10px 14px', fontFamily:"'DM Mono',monospace", fontSize:11, color:'var(--text3)' }}>{label}</div>
              <div style={{ padding:'10px 14px', fontFamily:"'Syne',sans-serif", fontSize:13, fontWeight:600, color:'var(--text1)', borderLeft:'1px solid var(--border)' }}>{va}</div>
              <div style={{ padding:'10px 14px', fontFamily:"'Syne',sans-serif", fontSize:13, fontWeight:600, color:'var(--text1)', borderLeft:'1px solid var(--border)' }}>{vb}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Dimension scores */}
      {c.dimensions?.length > 0 && (
        <div style={{ marginBottom:24 }}>
          <div style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:'var(--text3)', letterSpacing:'0.1em', marginBottom:12 }}>DIMENSION SCORES</div>
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {c.dimensions.map((d, i) => (
              <div key={i} style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:8, padding:'14px 16px' }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
                  <span style={{ fontFamily:"'Syne',sans-serif", fontSize:13, fontWeight:600, color:'var(--text1)' }}>{d.dimension}</span>
                  <span style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:'var(--accent)', background:'var(--accent2)', border:'1px solid rgba(245,166,35,0.2)', borderRadius:4, padding:'2px 8px' }}>Winner: {d.winner}</span>
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, marginBottom:8 }}>
                  {[[nameA, d.score_a,'var(--accent)'],[nameB, d.score_b,'var(--blue)']].map(([name,score,col],j)=>(
                    <div key={j}>
                      <div style={{ display:'flex', justifyContent:'space-between', fontFamily:"'DM Mono',monospace", fontSize:9, color:'var(--text3)', marginBottom:3 }}>
                        <span>{name}</span><span style={{ color:col }}>{score}/100</span>
                      </div>
                      <div style={{ height:4, background:'var(--bg3)', borderRadius:2 }}>
                        <div style={{ width:`${score}%`, height:'100%', background:col, borderRadius:2, transition:'width 0.5s ease' }} />
                      </div>
                    </div>
                  ))}
                </div>
                <p style={{ fontSize:12, color:'var(--text2)', fontFamily:"'Syne',sans-serif", lineHeight:1.5 }}>{d.reasoning}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Strengths side by side */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:24 }}>
        {[[nameA, c.strengths_a, c.risks_a,'var(--accent)'],[nameB, c.strengths_b, c.risks_b,'var(--blue)']].map(([name,strengths,risks,col],i)=>(
          <div key={i} style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:10, padding:'16px 18px' }}>
            <div style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:col, letterSpacing:'0.1em', marginBottom:12 }}>{name.toUpperCase()}</div>
            <div style={{ marginBottom:12 }}>
              <div style={{ fontFamily:"'DM Mono',monospace", fontSize:9, color:'var(--green)', marginBottom:6 }}>STRENGTHS</div>
              {(strengths||[]).map((s,j)=>(
                <div key={j} style={{ display:'flex', gap:7, marginBottom:6 }}>
                  <span style={{ color:'var(--green)', fontSize:12 }}>+</span>
                  <span style={{ fontSize:13, color:'var(--text2)', fontFamily:"'Syne',sans-serif", lineHeight:1.4 }}>{s}</span>
                </div>
              ))}
            </div>
            <div>
              <div style={{ fontFamily:"'DM Mono',monospace", fontSize:9, color:'var(--red)', marginBottom:6 }}>RISKS</div>
              {(risks||[]).map((r,j)=>(
                <div key={j} style={{ display:'flex', gap:7, marginBottom:6 }}>
                  <span style={{ color:'var(--red)', fontSize:12 }}>−</span>
                  <span style={{ fontSize:13, color:'var(--text2)', fontFamily:"'Syne',sans-serif", lineHeight:1.4 }}>{r}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Analyst takes */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
        {c.investment_take && (
          <div style={{ background:'var(--green2)', border:'1px solid var(--border)', borderRadius:10, padding:'16px' }}>
            <div style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:'var(--green)', letterSpacing:'0.1em', marginBottom:8 }}>◈ INVESTMENT PERSPECTIVE</div>
            <p style={{ fontSize:13, color:'var(--text2)', fontFamily:"'Syne',sans-serif", lineHeight:1.6 }}>{c.investment_take}</p>
          </div>
        )}
        {c.consultant_take && (
          <div style={{ background:'var(--blue2)', border:'1px solid var(--border)', borderRadius:10, padding:'16px' }}>
            <div style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:'var(--blue)', letterSpacing:'0.1em', marginBottom:8 }}>◉ STRATEGY PERSPECTIVE</div>
            <p style={{ fontSize:13, color:'var(--text2)', fontFamily:"'Syne',sans-serif", lineHeight:1.6 }}>{c.consultant_take}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function MiniSpinner() {
  return <div style={{ width:14, height:14, border:'2px solid rgba(0,0,0,0.15)', borderTop:'2px solid rgba(0,0,0,0.6)', borderRadius:'50%', animation:'spin 0.7s linear infinite' }} />;
}
