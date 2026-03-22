import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Section from '../Section.jsx';

const SCORE_COLORS = { A:'var(--green)', B:'var(--blue)', C:'var(--accent)', D:'var(--red)' };
const RISK_COLORS = { low:'var(--green)', medium:'var(--accent)', high:'var(--red)', critical:'var(--red)' };

export default function DeepDivePanel({ company, ticker, financials }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [expanded, setExpanded] = useState(false);
  const [tab, setTab] = useState('esg');

  const load = async () => {
    if (loading || data) return;
    setLoading(true); setError(null);
    try {
      const res = await axios.post('/api/deepdive', { company, ticker, financials }, { timeout: 50000 });
      setData(res.data);
    } catch(e) { setError(e.response?.data?.error||e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { if (expanded) load(); }, [expanded]);

  const dd = data?.deepdive;

  const TABS = [
    { id:'esg', label:'ESG', icon:'◈' },
    { id:'supply', label:'Supply Chain', icon:'◉' },
    { id:'benchmark', label:'Benchmarking', icon:'◫' },
    { id:'persona', label:'Analyst Views', icon:'◐' },
    { id:'earnings', label:'Earnings Quality', icon:'◑' },
  ];

  return (
    <Section title="Deep Intelligence" accent="var(--green)" subtitle="ESG · Supply Chain · Benchmarking · Multi-Persona Analysis">
      {!expanded ? (
        <button onClick={()=>setExpanded(true)} style={{ background:'var(--bg2)', border:'1px solid var(--border2)', color:'var(--text2)', borderRadius:8, padding:'12px 20px', cursor:'pointer', fontFamily:"'DM Mono',monospace", fontSize:11, letterSpacing:'0.07em', display:'flex', alignItems:'center', gap:8 }}>
          ◈ Load deep intelligence analysis →
        </button>
      ) : loading ? (
        <div style={{ padding:'32px', background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:10, textAlign:'center' }}>
          <div style={{ fontFamily:"'DM Mono',monospace", fontSize:12, color:'var(--text2)', marginBottom:8 }}>Fetching Wikipedia, peer benchmarks &amp; generating deep analysis…</div>
          <div style={{ fontFamily:"'DM Mono',monospace", fontSize:11, color:'var(--text3)' }}>This takes 20–40 seconds</div>
        </div>
      ) : error ? (
        <div style={{ padding:'12px 16px', background:'var(--red2)', borderRadius:8, fontFamily:"'DM Mono',monospace", fontSize:12, color:'var(--red)' }}>⚠ {error}</div>
      ) : data && dd ? (
        <div>
          {/* Tab nav */}
          <div style={{ display:'flex', gap:4, marginBottom:20, flexWrap:'wrap' }}>
            {TABS.map(t=>(
              <button key={t.id} onClick={()=>setTab(t.id)} style={{ display:'flex', alignItems:'center', gap:6, padding:'8px 14px', background: tab===t.id?'var(--green2)':'var(--bg2)', border:`1px solid ${tab===t.id?'rgba(74,222,128,0.3)':'var(--border)'}`, borderRadius:7, cursor:'pointer', fontFamily:"'DM Mono',monospace", fontSize:10, color: tab===t.id?'var(--green)':'var(--text2)', letterSpacing:'0.07em' }}>
                <span>{t.icon}</span>{t.label}
              </button>
            ))}
          </div>

          {/* ESG */}
          {tab==='esg' && dd.esg && (
            <div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10, marginBottom:16 }}>
                {[['Overall ESG',dd.esg.overall_score],['Environment',dd.esg.environmental?.score],['Social',dd.esg.social?.score],['Governance',dd.esg.governance?.score]].map(([l,s],i)=>(
                  <div key={i} style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:8, padding:'14px', textAlign:'center' }}>
                    <div style={{ fontFamily:"'DM Mono',monospace", fontSize:9, color:'var(--text3)', letterSpacing:'0.1em', marginBottom:8 }}>{l.toUpperCase()}</div>
                    <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:28, color: SCORE_COLORS[s]||'var(--text3)', lineHeight:1 }}>{s||'N/A'}</div>
                  </div>
                ))}
              </div>
              {dd.esg.esg_summary && <div style={{ background:'var(--green2)', border:'1px solid var(--border)', borderRadius:10, padding:'14px 16px', marginBottom:14 }}><p style={{ fontSize:13, color:'var(--text2)', fontFamily:"'Syne',sans-serif", lineHeight:1.7 }}>{dd.esg.esg_summary}</p></div>}
              <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12 }}>
                {[['Environmental',dd.esg.environmental,'var(--green)'],['Social',dd.esg.social,'var(--blue)'],['Governance',dd.esg.governance,'var(--purple)']].map(([l,d,c])=>(
                  <div key={l} style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:9, padding:'14px' }}>
                    <div style={{ fontFamily:"'DM Mono',monospace", fontSize:9, color:c, letterSpacing:'0.1em', marginBottom:8 }}>{l.toUpperCase()}</div>
                    <p style={{ fontSize:12, color:'var(--text2)', fontFamily:"'Syne',sans-serif", lineHeight:1.5, marginBottom:8 }}>{d?.assessment}</p>
                    {d?.key_initiatives?.map((it,i)=><div key={i} style={{ display:'flex', gap:6, marginBottom:4 }}><span style={{ color:c, fontSize:11 }}>+</span><span style={{ fontSize:12, color:'var(--text2)', fontFamily:"'Syne',sans-serif" }}>{it}</span></div>)}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Supply chain */}
          {tab==='supply' && dd.supply_chain && (
            <div>
              <div style={{ display:'flex', gap:12, marginBottom:16 }}>
                <div style={{ background:`${RISK_COLORS[dd.supply_chain.risk_level]}12`, border:`1px solid ${RISK_COLORS[dd.supply_chain.risk_level]}35`, borderRadius:8, padding:'14px 18px', display:'inline-flex', alignItems:'center', gap:10 }}>
                  <div style={{ width:8, height:8, borderRadius:'50%', background:RISK_COLORS[dd.supply_chain.risk_level] }} />
                  <span style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:'var(--text2)' }}>SUPPLY CHAIN RISK:</span>
                  <span style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:14, color:RISK_COLORS[dd.supply_chain.risk_level] }}>{(dd.supply_chain.risk_level||'unknown').toUpperCase()}</span>
                </div>
                <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:8, padding:'14px 18px', display:'inline-flex', alignItems:'center', gap:10 }}>
                  <span style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:'var(--text2)' }}>RESILIENCE:</span>
                  <span style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:14, color:'var(--text1)' }}>{(dd.supply_chain.resilience_score||'unknown').toUpperCase()}</span>
                </div>
              </div>
              <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:10, padding:'16px', marginBottom:14 }}>
                <p style={{ fontSize:13, color:'var(--text2)', fontFamily:"'Syne',sans-serif", lineHeight:1.7 }}>{dd.supply_chain.analysis}</p>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:12 }}>
                <InfoList title="Key Dependencies" items={dd.supply_chain.key_dependencies} color="var(--accent)" />
                <InfoList title="Geographic Concentration" items={dd.supply_chain.geographic_concentration} color="var(--blue)" />
                <InfoList title="Vulnerabilities" items={dd.supply_chain.vulnerabilities} color="var(--red)" />
              </div>
            </div>
          )}

          {/* Benchmarking */}
          {tab==='benchmark' && dd.industry_benchmark && (
            <div>
              <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:10, padding:'16px', marginBottom:16 }}>
                <div style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:'var(--text3)', letterSpacing:'0.1em', marginBottom:10 }}>vs. INDUSTRY PEERS</div>
                <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10, marginBottom:14 }}>
                  {[
                    ['Revenue Scale',dd.industry_benchmark.revenue_vs_peers],
                    ['Margins',dd.industry_benchmark.margin_vs_peers],
                    ['Growth',dd.industry_benchmark.growth_vs_peers],
                    ['Valuation',dd.industry_benchmark.valuation_vs_peers],
                  ].map(([l,v])=>{
                    const c = v==='above'||v==='premium'?'var(--green)':v==='below'||v==='discount'?'var(--red)':'var(--accent)';
                    return (
                      <div key={l} style={{ background:'var(--bg3)', borderRadius:7, padding:'10px 12px' }}>
                        <div style={{ fontFamily:"'DM Mono',monospace", fontSize:8, color:'var(--text3)', marginBottom:6, letterSpacing:'0.08em' }}>{l.toUpperCase()}</div>
                        <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:13, color:c }}>{(v||'N/A').toUpperCase()}</div>
                      </div>
                    );
                  })}
                </div>
                <p style={{ fontSize:13, color:'var(--text2)', fontFamily:"'Syne',sans-serif", lineHeight:1.7 }}>{dd.industry_benchmark.analysis}</p>
              </div>
              {data.peer_benchmarks && Object.keys(data.peer_benchmarks).length > 0 && (
                <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:10, overflow:'hidden' }}>
                  <div style={{ padding:'12px 16px', borderBottom:'1px solid var(--border)', fontFamily:"'DM Mono',monospace", fontSize:10, color:'var(--text3)', letterSpacing:'0.1em' }}>PEER FINANCIAL COMPARISON</div>
                  <div style={{ display:'grid', gridTemplateColumns:`140px repeat(${Object.keys(data.peer_benchmarks).length},1fr)`, borderBottom:'1px solid var(--border)' }}>
                    <div style={{ padding:'8px 12px', fontFamily:"'DM Mono',monospace", fontSize:9, color:'var(--text3)' }}>METRIC</div>
                    {Object.keys(data.peer_benchmarks).map(ticker=>(
                      <div key={ticker} style={{ padding:'8px 12px', fontFamily:"'DM Mono',monospace", fontSize:9, color:'var(--blue)', borderLeft:'1px solid var(--border)' }}>{ticker}</div>
                    ))}
                  </div>
                  {['profitMargin','revenueGrowth','returnOnEquity','peRatio'].map(metric=>(
                    <div key={metric} style={{ display:'grid', gridTemplateColumns:`140px repeat(${Object.keys(data.peer_benchmarks).length},1fr)`, borderBottom:'1px solid var(--border)' }}>
                      <div style={{ padding:'8px 12px', fontFamily:"'DM Mono',monospace", fontSize:10, color:'var(--text3)' }}>{metric}</div>
                      {Object.values(data.peer_benchmarks).map((p,i)=>{
                        const v = p[metric];
                        const disp = metric.includes('Margin')||metric.includes('Growth')||metric.includes('Equity') ? (v!=null?`${(v*100).toFixed(1)}%`:'N/A') : metric==='peRatio'?(v!=null?`${v.toFixed(1)}x`:'N/A'):(v!=null?`$${(v/1e9).toFixed(1)}B`:'N/A');
                        return <div key={i} style={{ padding:'8px 12px', fontFamily:"'Syne',sans-serif", fontSize:12, fontWeight:600, color:'var(--text1)', borderLeft:'1px solid var(--border)' }}>{disp}</div>;
                      })}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Multi-persona */}
          {tab==='persona' && dd.custom_persona && (
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
              {[
                ['◈ Financial Analyst','analyst_consensus',dd.custom_persona.analyst_consensus,'var(--blue)'],
                ['◉ VC Investor','vc_view',dd.custom_persona.vc_view,'var(--green)'],
                ['◫ M&A Advisor','ma_view',dd.custom_persona.ma_view,'var(--purple)'],
                ['◐ Short Seller','short_seller_view',dd.custom_persona.short_seller_view,'var(--red)'],
              ].map(([title,key,text,color])=>(
                <div key={key} style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:10, padding:'16px' }}>
                  <div style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color, letterSpacing:'0.09em', marginBottom:10 }}>{title}</div>
                  <p style={{ fontSize:13, color:'var(--text2)', fontFamily:"'Syne',sans-serif", lineHeight:1.65 }}>{text||'N/A'}</p>
                </div>
              ))}
            </div>
          )}

          {/* Earnings quality */}
          {tab==='earnings' && dd.earnings_signals && (
            <div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12, marginBottom:16 }}>
                {[['Revenue Quality',dd.earnings_signals.revenue_quality],['Margin Trajectory',dd.earnings_signals.margin_trajectory],['Cash Generation',dd.earnings_signals.cash_generation]].map(([l,v])=>{
                  const c = ['high','expanding','strong'].includes(v)?'var(--green)':['low','compressing','weak'].includes(v)?'var(--red)':'var(--accent)';
                  return (
                    <div key={l} style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:8, padding:'14px' }}>
                      <div style={{ fontFamily:"'DM Mono',monospace", fontSize:9, color:'var(--text3)', letterSpacing:'0.1em', marginBottom:6 }}>{l.toUpperCase()}</div>
                      <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:16, color:c }}>{(v||'N/A').toUpperCase()}</div>
                    </div>
                  );
                })}
              </div>
              {dd.earnings_signals.summary && (
                <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:10, padding:'14px 16px', marginBottom:14 }}>
                  <p style={{ fontSize:13, color:'var(--text2)', fontFamily:"'Syne',sans-serif", lineHeight:1.7 }}>{dd.earnings_signals.summary}</p>
                </div>
              )}
              {dd.earnings_signals.key_watch_items?.length > 0 && (
                <div style={{ background:'var(--accent3)', border:'1px solid rgba(245,166,35,0.2)', borderRadius:10, padding:'14px 16px' }}>
                  <div style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:'var(--accent)', letterSpacing:'0.1em', marginBottom:10 }}>KEY WATCH ITEMS</div>
                  {dd.earnings_signals.key_watch_items.map((w,i)=>(
                    <div key={i} style={{ display:'flex', gap:8, marginBottom:8 }}>
                      <span style={{ color:'var(--accent)', fontSize:12, flexShrink:0 }}>→</span>
                      <span style={{ fontSize:13, color:'var(--text2)', fontFamily:"'Syne',sans-serif", lineHeight:1.5 }}>{w}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      ) : null}
    </Section>
  );
}

function InfoList({ title, items, color }) {
  return (
    <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:9, padding:'14px' }}>
      <div style={{ fontFamily:"'DM Mono',monospace", fontSize:9, color, letterSpacing:'0.1em', marginBottom:10 }}>{title.toUpperCase()}</div>
      {(items||[]).map((item,i)=>(
        <div key={i} style={{ display:'flex', gap:7, marginBottom:7 }}>
          <span style={{ color, fontSize:11, flexShrink:0 }}>◆</span>
          <span style={{ fontSize:12, color:'var(--text2)', fontFamily:"'Syne',sans-serif", lineHeight:1.4 }}>{item}</span>
        </div>
      ))}
    </div>
  );
}
