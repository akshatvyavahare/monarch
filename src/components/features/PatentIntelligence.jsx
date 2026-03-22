import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Section from '../Section.jsx';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const SCORE_COLOR = { low:'var(--red)', medium:'var(--accent)', high:'var(--green)', very_high:'var(--blue)', unknown:'var(--text3)' };

export default function PatentIntelligence({ company }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [expanded, setExpanded] = useState(false);

  const load = async () => {
    if (loading || data) return;
    setLoading(true); setError(null);
    try {
      const res = await axios.post('/api/patents', { company }, { timeout: 25000 });
      setData(res.data);
    } catch(e) { setError(e.response?.data?.error||e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { if (expanded) load(); }, [expanded]);

  const tipStyle = { background:'var(--bg2)', border:'1px solid var(--border2)', borderRadius:8, fontFamily:"'DM Mono',monospace", fontSize:11, color:'var(--text1)' };

  return (
    <Section title="Patent Intelligence" accent="var(--purple)" subtitle="USPTO patent portfolio — free via PatentsView API">
      {!expanded ? (
        <button onClick={()=>setExpanded(true)} style={{ background:'var(--bg2)', border:'1px solid var(--border2)', color:'var(--text2)', borderRadius:8, padding:'12px 20px', cursor:'pointer', fontFamily:"'DM Mono',monospace", fontSize:11, letterSpacing:'0.07em', display:'flex', alignItems:'center', gap:8 }}>
          ◐ Load patent portfolio analysis →
        </button>
      ) : loading ? (
        <div style={{ padding:'24px', background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:10, fontFamily:"'DM Mono',monospace", fontSize:12, color:'var(--text2)', textAlign:'center' }}>Querying USPTO PatentsView…</div>
      ) : error ? (
        <div style={{ padding:'12px 16px', background:'var(--red2)', borderRadius:8, fontFamily:"'DM Mono',monospace", fontSize:12, color:'var(--red)' }}>⚠ {error}</div>
      ) : data ? (
        <div>
          {/* Score + summary */}
          <div style={{ display:'grid', gridTemplateColumns:'auto 1fr', gap:16, marginBottom:16 }}>
            <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:10, padding:'18px 20px', textAlign:'center', minWidth:130 }}>
              <div style={{ fontFamily:"'DM Mono',monospace", fontSize:9, color:'var(--text3)', letterSpacing:'0.1em', marginBottom:10 }}>TOTAL PATENTS</div>
              <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:32, color:'var(--purple)', lineHeight:1 }}>{data.total_found?.toLocaleString()||0}</div>
              {data.analysis?.innovation_score && (
                <div style={{ marginTop:10, fontFamily:"'DM Mono',monospace", fontSize:10, color: SCORE_COLOR[data.analysis.innovation_score]||'var(--text3)', background:`${SCORE_COLOR[data.analysis.innovation_score]||'var(--bg3)'}15`, border:`1px solid ${SCORE_COLOR[data.analysis.innovation_score]||'var(--border)'}30`, borderRadius:4, padding:'3px 8px' }}>
                  {data.analysis.innovation_score?.toUpperCase()} INNOVATION
                </div>
              )}
            </div>
            {data.analysis?.summary && (
              <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:10, padding:'16px 18px' }}>
                <div style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:'var(--purple)', letterSpacing:'0.1em', marginBottom:8 }}>AI PATENT ANALYSIS</div>
                <p style={{ fontSize:13, color:'var(--text2)', fontFamily:"'Syne',sans-serif", lineHeight:1.7, marginBottom:8 }}>{data.analysis.summary}</p>
                {data.analysis.moat_assessment && <p style={{ fontSize:13, color:'var(--text2)', fontFamily:"'Syne',sans-serif", lineHeight:1.6 }}>{data.analysis.moat_assessment}</p>}
                {data.analysis.rd_focus?.length>0 && (
                  <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginTop:10 }}>
                    {data.analysis.rd_focus.map((f,i)=>(
                      <span key={i} style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:'var(--purple)', background:'rgba(167,139,250,0.1)', border:'1px solid rgba(167,139,250,0.2)', borderRadius:4, padding:'2px 8px' }}>{f}</span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Year trend chart */}
          {data.year_trend?.length > 1 && (
            <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:10, padding:'16px', marginBottom:16 }}>
              <div style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:'var(--text3)', letterSpacing:'0.1em', marginBottom:12 }}>PATENT FILINGS BY YEAR</div>
              <ResponsiveContainer width="100%" height={140}>
                <BarChart data={data.year_trend} margin={{top:0,right:10,bottom:0,left:0}}>
                  <XAxis dataKey="year" tick={{fontFamily:"'DM Mono',monospace",fontSize:9,fill:'var(--text3)'}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fontFamily:"'DM Mono',monospace",fontSize:9,fill:'var(--text3)'}} axisLine={false} tickLine={false} width={30}/>
                  <Tooltip contentStyle={tipStyle} />
                  <Bar dataKey="count" fill="#a78bfa" radius={[3,3,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Top categories */}
          {data.top_categories?.length > 0 && (
            <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:10, padding:'16px', marginBottom:16 }}>
              <div style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:'var(--text3)', letterSpacing:'0.1em', marginBottom:12 }}>TOP PATENT CATEGORIES</div>
              <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                {data.top_categories.slice(0,6).map((cat,i)=>(
                  <div key={i}>
                    <div style={{ display:'flex', justifyContent:'space-between', fontFamily:"'DM Mono',monospace", fontSize:10, color:'var(--text2)', marginBottom:3 }}>
                      <span style={{ overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', maxWidth:'80%' }}>{cat.name}</span>
                      <span style={{ color:'var(--purple)', flexShrink:0 }}>{cat.count}</span>
                    </div>
                    <div style={{ height:3, background:'var(--bg3)', borderRadius:2 }}>
                      <div style={{ width:`${Math.min(100,(cat.count/data.top_categories[0].count)*100)}%`, height:'100%', background:'rgba(167,139,250,0.6)', borderRadius:2 }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recent patents sample */}
          {data.recent_patents?.length > 0 && (
            <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:10, overflow:'hidden' }}>
              <div style={{ padding:'12px 16px', borderBottom:'1px solid var(--border)', fontFamily:"'DM Mono',monospace", fontSize:10, color:'var(--text3)', letterSpacing:'0.1em' }}>RECENT PATENTS (SAMPLE)</div>
              {data.recent_patents.slice(0,6).map((p,i)=>(
                <div key={i} style={{ padding:'10px 16px', borderBottom:'1px solid var(--border)', display:'flex', gap:12, alignItems:'flex-start' }}>
                  <span style={{ fontFamily:"'DM Mono',monospace", fontSize:9, color:'var(--text3)', flexShrink:0, paddingTop:2 }}>{p.date}</span>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:12, color:'var(--text1)', fontFamily:"'Syne',sans-serif", lineHeight:1.4, marginBottom:3 }}>{p.title}</div>
                    {p.category && <span style={{ fontFamily:"'DM Mono',monospace", fontSize:9, color:'var(--purple)', background:'rgba(167,139,250,0.08)', borderRadius:3, padding:'1px 6px' }}>{p.category?.slice(0,40)}</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}
    </Section>
  );
}
