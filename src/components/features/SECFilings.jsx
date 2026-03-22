import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Section from '../Section.jsx';

export default function SECFilings({ company, ticker }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [expanded, setExpanded] = useState(false);

  const load = async () => {
    if (loading || data) return;
    setLoading(true); setError(null);
    try {
      const res = await axios.post('/api/sec', { company, ticker }, { timeout: 30000 });
      setData(res.data);
    } catch(e) { setError(e.response?.data?.error || e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { if (expanded) load(); }, [expanded]);

  const FORM_COLORS = { '10-K':'var(--accent)', '10-Q':'var(--blue)', '8-K':'var(--purple)', 'DEF 14A':'var(--green)' };

  return (
    <Section title="SEC / EDGAR Filings" accent="var(--accent)" subtitle="Public regulatory filings — free via SEC EDGAR">
      {!expanded ? (
        <button onClick={()=>setExpanded(true)} style={{ background:'var(--bg2)', border:'1px solid var(--border2)', color:'var(--text2)', borderRadius:8, padding:'12px 20px', cursor:'pointer', fontFamily:"'DM Mono',monospace", fontSize:11, letterSpacing:'0.07em', display:'flex', alignItems:'center', gap:8 }}>
          ◈ Load SEC filings &amp; EDGAR analysis →
        </button>
      ) : loading ? (
        <div style={{ padding:'24px', background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:10, fontFamily:"'DM Mono',monospace", fontSize:12, color:'var(--text2)', textAlign:'center' }}>
          Fetching SEC EDGAR data…
        </div>
      ) : error ? (
        <div style={{ padding:'12px 16px', background:'var(--red2)', border:'1px solid rgba(248,113,113,0.2)', borderRadius:8, fontFamily:"'DM Mono',monospace", fontSize:12, color:'var(--red)' }}>⚠ {error}</div>
      ) : data ? (
        <div>
          {/* Analysis */}
          {data.analysis && (
            <div style={{ background:'var(--accent3)', border:'1px solid rgba(245,166,35,0.15)', borderRadius:10, padding:'16px 18px', marginBottom:16 }}>
              <div style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:'var(--accent)', letterSpacing:'0.1em', marginBottom:8, display:'flex', gap:16 }}>
                <span>AI FILING ANALYSIS</span>
                {data.analysis.revenue_trend && <span style={{ color: data.analysis.revenue_trend==='improving'?'var(--green)':'var(--red)' }}>Revenue: {data.analysis.revenue_trend?.toUpperCase()}</span>}
                {data.analysis.balance_sheet_health && <span>Balance Sheet: {data.analysis.balance_sheet_health?.toUpperCase()}</span>}
              </div>
              <p style={{ fontSize:13, color:'var(--text2)', fontFamily:"'Syne',sans-serif", lineHeight:1.7, marginBottom:data.analysis.red_flags?.length>0?12:0 }}>{data.analysis.summary}</p>
              {data.analysis.red_flags?.length > 0 && (
                <div style={{ marginTop:10 }}>
                  <div style={{ fontFamily:"'DM Mono',monospace", fontSize:9, color:'var(--red)', letterSpacing:'0.1em', marginBottom:6 }}>RED FLAGS</div>
                  {data.analysis.red_flags.map((f,i)=>(
                    <div key={i} style={{ display:'flex', gap:7, marginBottom:5 }}>
                      <span style={{ color:'var(--red)' }}>⚠</span>
                      <span style={{ fontSize:13, color:'var(--text2)', fontFamily:"'Syne',sans-serif" }}>{f}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* EDGAR financial history */}
          {data.edgar_financials && (
            <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:10, padding:'16px 18px', marginBottom:16 }}>
              <div style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:'var(--text3)', letterSpacing:'0.1em', marginBottom:12 }}>EDGAR XBRL FINANCIAL HISTORY</div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(120px,1fr))', gap:8 }}>
                {data.edgar_financials.revenues?.slice(0,4).map((r,i)=>(
                  <div key={i} style={{ background:'var(--bg3)', borderRadius:6, padding:'8px 10px' }}>
                    <div style={{ fontFamily:"'DM Mono',monospace", fontSize:8, color:'var(--text3)', marginBottom:4 }}>{r.year} REVENUE</div>
                    <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:13, color:'var(--blue)' }}>${(r.value/1e9).toFixed(1)}B</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recent filings */}
          {data.filings?.length > 0 && (
            <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:10, overflow:'hidden' }}>
              <div style={{ padding:'12px 16px', borderBottom:'1px solid var(--border)', fontFamily:"'DM Mono',monospace", fontSize:10, color:'var(--text3)', letterSpacing:'0.1em' }}>
                RECENT FILINGS ({data.filings.length} found)
              </div>
              {data.filings.slice(0,8).map((f,i)=>(
                <div key={i} style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 16px', borderBottom:'1px solid var(--border)' }}>
                  <span style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color: FORM_COLORS[f.form]||'var(--text3)', background:`${FORM_COLORS[f.form]||'rgba(255,255,255,0.1)'}15`, border:`1px solid ${FORM_COLORS[f.form]||'var(--border)'}30`, borderRadius:4, padding:'2px 8px', flexShrink:0, minWidth:40, textAlign:'center' }}>{f.form}</span>
                  <span style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:'var(--text3)', flexShrink:0 }}>{f.filed}</span>
                  <span style={{ fontSize:12, color:'var(--text2)', fontFamily:"'Syne',sans-serif", flex:1, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{f.company}</span>
                  {f.url && <a href={f.url} target="_blank" rel="noopener noreferrer" style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:'var(--blue)', flexShrink:0 }}>View →</a>}
                </div>
              ))}
            </div>
          )}
          {!data.filings?.length && <div style={{ fontFamily:"'DM Mono',monospace", fontSize:12, color:'var(--text3)', padding:'16px' }}>No public filings found. This may be a private company.</div>}
        </div>
      ) : null}
    </Section>
  );
}
