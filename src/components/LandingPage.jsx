import React, { useState, useEffect, useRef } from 'react';

const TRUSTED = ['reddit','Notion','Brex','ANTHROPIC','Hinge','SeatGeek','babylist','ClickUp','algolia','Fivetran'];
const ANN = ['⚡ Full company intelligence in seconds →','✦ AI-powered SWOT, risk & sentiment →','🚀 Real-time data from Yahoo Finance →'];

export default function LandingPage({ onSearch, loading, error, stage, theme, toggleTheme, onCompare, watchlistHook }) {
  const [input, setInput] = useState('');
  const [ann, setAnn] = useState(0);
  const ref = useRef(null);
  const dark = theme === 'dark';

  useEffect(() => { const t = setInterval(() => setAnn(i => (i+1) % ANN.length), 3500); return () => clearInterval(t); }, []);
  useEffect(() => { ref.current?.focus(); }, []);

  const submit = e => { e.preventDefault(); if (input.trim() && !loading) onSearch(input.trim()); };

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg)', color:'var(--text1)', display:'flex', flexDirection:'column', position:'relative' }}>

      {/* ── Grid background ── */}
      <div style={{ position:'fixed', inset:0, pointerEvents:'none', zIndex:0,
        backgroundImage:'linear-gradient(var(--grid-color) 1px, transparent 1px), linear-gradient(90deg, var(--grid-color) 1px, transparent 1px)',
        backgroundSize:'52px 52px' }} />
      {dark && <div style={{ position:'fixed', top:0, left:'30%', width:'60%', height:'60vh', pointerEvents:'none', zIndex:0,
        background:'radial-gradient(ellipse at 50% 0%, rgba(245,166,35,0.06) 0%, transparent 60%)' }} />}

      {/* ── Announcement bar ── */}
      <div style={{ height:36, background:'var(--bg2)', borderBottom:'1px solid var(--border)', display:'flex', alignItems:'center', justifyContent:'center', position:'relative', zIndex:20, flexShrink:0 }}>
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          <span style={{ width:6, height:6, borderRadius:'50%', background:'var(--accent)', display:'inline-block', flexShrink:0 }} />
          <div style={{ position:'relative', width:340, height:16, overflow:'hidden' }}>
            {ANN.map((msg, i) => (
              <span key={i} style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center',
                fontFamily:"'DM Mono',monospace", fontSize:11, color:'var(--text2)', letterSpacing:'0.04em',
                opacity: i === ann ? 1 : 0, transition:'opacity 0.45s ease' }}>{msg}</span>
            ))}
          </div>
        </div>
      </div>

      {/* ── Nav ── exact Hex.tech layout */}
      <nav style={{ height:56, display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 40px',
        borderBottom:'1px solid var(--border)', background:'var(--bg)', position:'relative', zIndex:20, flexShrink:0 }}>

        <div style={{ display:'flex', alignItems:'center', gap:9, flexShrink:0 }}>
          <svg width="20" height="20" viewBox="0 0 28 28" fill="none">
            <path d="M14 2L4 8V20L14 26L24 20V8L14 2Z" stroke="rgba(245,166,35,0.9)" strokeWidth="1.5" fill="rgba(245,166,35,0.1)"/>
            <path d="M14 7L8 11V17L14 21L20 17V11L14 7Z" fill="rgba(245,166,35,0.35)"/>
            <circle cx="14" cy="14" r="2.2" fill="#f5a623"/>
          </svg>
          <span style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:16, letterSpacing:'0.14em' }}>MONARCH</span>
        </div>

        <div style={{ display:'flex', alignItems:'center', gap:0 }}>
          {['Product','Use cases','Enterprise','Resources','Pricing'].map(l => (
            <a key={l} href="#" style={{ fontFamily:"'Syne',sans-serif", fontSize:13, color:'var(--text2)', textDecoration:'none', padding:'6px 14px', borderRadius:6 }}>{l}</a>
          ))}
        </div>

        <div style={{ display:'flex', alignItems:'center', gap:8, flexShrink:0 }}>
          <button onClick={toggleTheme} style={{ width:33, height:33, background:'none', border:'1px solid var(--border2)', borderRadius:7, color:'var(--text2)', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
            {dark
              ? <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
              : <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
            }
          </button>
          <a href="#" style={{ fontFamily:"'Syne',sans-serif", fontSize:13, color:'var(--text2)', textDecoration:'none', padding:'6px 14px' }}>Log in</a>
          <button onClick={() => onSearch('Apple')} style={{ background:'var(--text1)', color:'var(--bg)', border:'none', borderRadius:7, padding:'8px 20px', fontFamily:"'Syne',sans-serif", fontSize:13, fontWeight:700, cursor:'pointer' }}>
            Launch App →
          </button>
        </div>
      </nav>

      {/* ── Hero: exactly matches reference image ── */}
      {/* Full width container, headline LEFT ~45%, search RIGHT ~45% */}
      <div style={{ flex:'0 0 auto', position:'relative', zIndex:10, padding:'70px 40px 0', width:'100%' }}>
        <div style={{ display:'flex', alignItems:'flex-start', gap:0, width:'100%', maxWidth:1200, margin:'0 auto' }}>

          {/* LEFT: Massive headline */}
          <div style={{ flex:'0 0 50%', paddingRight:48 }}>
            <h1 style={{ fontFamily:"'Syne',sans-serif", fontWeight:800,
              fontSize:'clamp(56px, 6.5vw, 88px)', lineHeight:1.01,
              letterSpacing:'-0.03em', color:'var(--text1)', margin:0 }}>
              Company<br/>
              intelligence<br/>
              <em style={{ fontFamily:"'Instrument Serif',serif", fontStyle:'italic', fontWeight:400, color:'var(--accent)', fontSize:'0.95em', display:'block', marginTop:4 }}>
                powered by AI
              </em>
            </h1>
          </div>

          {/* RIGHT: Description + search */}
          <div style={{ flex:'0 0 50%', paddingTop:14 }}>
            <p style={{ fontSize:16, lineHeight:1.72, color:'var(--text2)', marginBottom:26, fontFamily:"'Syne',sans-serif" }}>
              Go from a company name to boardroom-grade intelligence —
              financials, SWOT, market position, risk analysis, and AI synthesis.
              All in one platform.
            </p>

            <form onSubmit={submit}>
              {/* Search box */}
              <div style={{ display:'flex', alignItems:'center', background:'var(--bg2)',
                border:`1px solid ${dark?'rgba(255,255,255,0.15)':'rgba(0,0,0,0.12)'}`,
                borderRadius:8, marginBottom:12 }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={dark?'rgba(255,255,255,0.3)':'rgba(0,0,0,0.3)'} strokeWidth="2" style={{ flexShrink:0, marginLeft:14 }}>
                  <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                </svg>
                <input ref={ref} value={input} onChange={e=>setInput(e.target.value)}
                  placeholder="Enter a company name (e.g. Tesla, Apple, OpenAI)"
                  disabled={loading}
                  style={{ flex:1, background:'none', border:'none', outline:'none', color:'var(--text1)',
                    fontFamily:"'Syne',sans-serif", fontSize:14, padding:'14px 14px 14px 10px' }} />
              </div>

              {/* Buttons row */}
              <div style={{ display:'flex', gap:10 }}>
                <button type="submit" disabled={!input.trim()||loading}
                  style={{ background:'var(--text1)', color:'var(--bg)', border:'none', borderRadius:7,
                    padding:'13px 24px', fontFamily:"'Syne',sans-serif", fontSize:14, fontWeight:700,
                    cursor: !input.trim()||loading ? 'not-allowed':'pointer',
                    opacity: !input.trim()||loading ? 0.55 : 1,
                    display:'flex', alignItems:'center', gap:8, transition:'opacity 0.2s' }}>
                  {loading ? <><Spin/>Analyzing…</> : 'Get started for free'}
                </button>
                <button type="button" onClick={onCompare}
                  style={{ background:'none', color:'var(--text1)', border:'1px solid var(--border2)',
                    borderRadius:7, padding:'13px 22px', fontFamily:"'Syne',sans-serif",
                    fontSize:14, fontWeight:600, cursor:'pointer' }}>
                  Request a demo
                </button>
              </div>
            </form>

            {/* Stage */}
            {loading && stage && (
              <div style={{ display:'flex', alignItems:'center', gap:8, marginTop:14, fontFamily:"'DM Mono',monospace", fontSize:11, color:'var(--text2)' }}>
                <span style={{ width:7, height:7, borderRadius:'50%', background:'var(--accent)', display:'inline-block', animation:'pulseGlow 1.5s ease infinite' }} />
                {stage}
              </div>
            )}

            {/* Error */}
            {error && (
              <div style={{ marginTop:12, padding:'11px 16px', background:'rgba(220,38,38,0.1)',
                border:'1px solid rgba(220,38,38,0.3)', borderRadius:7,
                fontFamily:"'DM Mono',monospace", fontSize:12, color:'#f87171',
                display:'flex', alignItems:'center', gap:6 }}>
                ⚠ {error}
              </div>
            )}

            {/* Recent searches */}
            {watchlistHook?.history?.length > 0 && !loading && (
              <div style={{ display:'flex', alignItems:'center', gap:7, marginTop:18, flexWrap:'wrap' }}>
                <span style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:'var(--text3)', letterSpacing:'0.08em' }}>RECENT:</span>
                {watchlistHook.history.slice(0,5).map((h,i) => (
                  <button key={i} onClick={() => onSearch(h.company)}
                    style={{ background:'var(--bg2)', border:'1px solid var(--border)', color:'var(--text2)',
                      borderRadius:20, padding:'4px 14px', cursor:'pointer', fontFamily:"'Syne',sans-serif", fontSize:12 }}>
                    {h.company}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Product screenshot — full width below hero ── */}
      <div style={{ position:'relative', zIndex:10, padding:'32px 40px 0', width:'100%', maxWidth:1200, margin:'0 auto', boxSizing:'border-box' }}>
        <div style={{ border:'1px solid rgba(255,255,255,0.1)', borderRadius:10, overflow:'hidden',
          boxShadow:'0 16px 64px rgba(0,0,0,0.6)' }}>

          {/* Browser chrome */}
          <div style={{ background:'#0a0b10', padding:'10px 16px', display:'flex', alignItems:'center', gap:8,
            borderBottom:'1px solid rgba(255,255,255,0.07)' }}>
            <div style={{ display:'flex', gap:6 }}>
              <div style={{ width:11, height:11, borderRadius:'50%', background:'#ff5f57' }}/>
              <div style={{ width:11, height:11, borderRadius:'50%', background:'#ffbd2e' }}/>
              <div style={{ width:11, height:11, borderRadius:'50%', background:'#28c840' }}/>
            </div>
            <div style={{ flex:1, background:'rgba(255,255,255,0.05)', borderRadius:4, padding:'3px 14px',
              marginLeft:8, fontFamily:"'DM Mono',monospace", fontSize:11, color:'rgba(255,255,255,0.3)' }}>
              monarch.app/intelligence/apple
            </div>
            <button onClick={() => onSearch('Apple')} style={{ background:'rgba(245,166,35,0.15)',
              border:'1px solid rgba(245,166,35,0.4)', color:'#f5a623', borderRadius:5,
              padding:'4px 12px', fontFamily:"'DM Mono',monospace", fontSize:10, cursor:'pointer', letterSpacing:'0.04em' }}>
              ▶ Launch App
            </button>
          </div>

          {/* App UI */}
          <AppUI />
        </div>
      </div>

      {/* ── Trusted by ── */}
      <div style={{ position:'relative', zIndex:10, marginTop:36, borderTop:'1px solid var(--border)', paddingBottom:44 }}>
        <div style={{ overflow:'hidden', padding:'28px 0 12px',
          WebkitMaskImage:'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
          maskImage:'linear-gradient(to right, transparent, black 8%, black 92%, transparent)' }}>
          <div style={{ display:'flex', gap:52, whiteSpace:'nowrap', animation:'marquee 22s linear infinite', width:'max-content' }}>
            {[...TRUSTED,...TRUSTED].map((n,i) => (
              <span key={i} style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:13, color:'var(--text3)', letterSpacing:'0.04em' }}>
                {n}
              </span>
            ))}
          </div>
        </div>
        <div style={{ textAlign:'center', fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:22, color:'var(--text1)' }}>
          Trusted by
        </div>
      </div>
    </div>
  );
}

function AppUI() {
  const bg = '#0b0d12', bg2 = '#0f1219', bdr = 'rgba(255,255,255,0.07)', txt = 'rgba(255,255,255,0.88)', muted = 'rgba(255,255,255,0.38)';
  return (
    <div style={{ background:bg, display:'flex', height:320 }}>
      <div style={{ width:180, flexShrink:0, borderRight:`1px solid ${bdr}`, background:bg2, display:'flex', flexDirection:'column' }}>
        <div style={{ padding:'13px 14px 11px', borderBottom:`1px solid ${bdr}`, display:'flex', alignItems:'center', gap:7 }}>
          <svg width="16" height="16" viewBox="0 0 28 28" fill="none"><path d="M14 2L4 8V20L14 26L24 20V8L14 2Z" stroke="rgba(245,166,35,0.9)" strokeWidth="1.5" fill="rgba(245,166,35,0.1)"/><path d="M14 7L8 11V17L14 21L20 17V11L14 7Z" fill="rgba(245,166,35,0.35)"/><circle cx="14" cy="14" r="2.2" fill="#f5a623"/></svg>
          <span style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:12, color:txt, letterSpacing:'0.12em' }}>MONARCH</span>
        </div>
        <div style={{ flex:1, paddingTop:6 }}>
          {[['◈','Financials',true],['◉','Charts',false],['□','Market',false],['◐','SWOT',false],['△','Risk Intel',false],['◑','News',false],['◆','AI Verdict',false]].map(([icon,label,active]) => (
            <div key={label} style={{ padding:'7px 14px', display:'flex', alignItems:'center', gap:8,
              background:active?'rgba(245,166,35,0.09)':'transparent',
              borderRight:active?'2px solid #f5a623':'none',
              color:active?'#f5a623':muted, fontFamily:"'DM Mono',monospace", fontSize:10, letterSpacing:'0.04em' }}>
              <span style={{ fontSize:10, width:12, textAlign:'center' }}>{icon}</span>{label}
            </div>
          ))}
        </div>
      </div>
      <div style={{ flex:1, padding:'16px 20px', overflow:'hidden' }}>
        <div style={{ fontFamily:"'DM Mono',monospace", fontSize:9, color:'#f5a623', letterSpacing:'0.14em', marginBottom:4 }}>
          TICKER · AAPL · <span style={{ color:'#60a5fa' }}>⚡ Cached</span>
        </div>
        <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:26, color:txt, letterSpacing:'-0.02em', lineHeight:1, marginBottom:8 }}>Apple Inc.</div>
        <div style={{ display:'flex', gap:6, marginBottom:12 }}>
          <span style={{ fontFamily:"'DM Mono',monospace", fontSize:9, color:'#f5a623', background:'rgba(245,166,35,0.1)', border:'1px solid rgba(245,166,35,0.22)', borderRadius:4, padding:'2px 7px' }}>Consumer Electronics</span>
          <span style={{ fontFamily:"'DM Mono',monospace", fontSize:9, color:muted, background:'rgba(255,255,255,0.04)', border:`1px solid ${bdr}`, borderRadius:4, padding:'2px 7px' }}>Technology</span>
          <span style={{ fontFamily:"'DM Mono',monospace", fontSize:9, color:muted }}>📍 Cupertino, CA</span>
        </div>
        <div style={{ display:'flex', background:'rgba(255,255,255,0.03)', border:`1px solid ${bdr}`, borderRadius:6, marginBottom:12, overflow:'hidden' }}>
          {[['MARKET CAP','$3.18T',txt],['REVENUE','$391B',txt],['NET INCOME','$101B','#4ade80'],['P/E RATIO','33.2x',txt],['EMPLOYEES','164,000',txt],['SENTIMENT','BULLISH','#4ade80'],['RISK','MEDIUM','#f5a623']].map(([l,v,c],i,arr)=>(
            <div key={l} style={{ flex:1, padding:'8px 9px', borderRight:i<arr.length-1?`1px solid ${bdr}`:'none' }}>
              <div style={{ fontFamily:"'DM Mono',monospace", fontSize:7, color:muted, letterSpacing:'0.09em', marginBottom:3 }}>{l}</div>
              <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:11, color:c }}>{v}</div>
            </div>
          ))}
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:8 }}>
          <div style={{ background:'rgba(255,255,255,0.03)', border:`1px solid ${bdr}`, borderRadius:6, padding:'9px' }}>
            <div style={{ fontFamily:"'DM Mono',monospace", fontSize:7, color:muted, letterSpacing:'0.08em', marginBottom:6 }}>◈ REVENUE TREND</div>
            <div style={{ display:'flex', alignItems:'flex-end', gap:2, height:46 }}>
              {[38,48,60,70,82,100,93].map((h,i)=><div key={i} style={{ flex:1, height:`${h}%`, background:i===5?'#60a5fa':'rgba(96,165,250,0.28)', borderRadius:'2px 2px 0 0' }}/>)}
            </div>
          </div>
          <div style={{ background:'rgba(255,255,255,0.03)', border:`1px solid ${bdr}`, borderRadius:6, padding:'9px' }}>
            <div style={{ fontFamily:"'DM Mono',monospace", fontSize:7, color:muted, letterSpacing:'0.08em', marginBottom:6 }}>◉ MARKET SHARE</div>
            {[['Apple','27%','#f5a623',67],['Samsung','22%','#60a5fa',55],['Xiaomi','13%','#4ade80',33],['Others','38%','rgba(255,255,255,0.15)',95]].map(([n,v,c,w])=>(
              <div key={n} style={{ marginBottom:5 }}>
                <div style={{ display:'flex', justifyContent:'space-between', fontFamily:"'DM Mono',monospace", fontSize:7, color:muted, marginBottom:1 }}><span>{n}</span><span style={{ color:c }}>{v}</span></div>
                <div style={{ height:2, background:'rgba(255,255,255,0.06)', borderRadius:1 }}><div style={{ width:`${w}%`, height:'100%', background:c, borderRadius:1 }}/></div>
              </div>
            ))}
          </div>
          <div style={{ background:'rgba(255,255,255,0.03)', border:`1px solid ${bdr}`, borderRadius:6, padding:'9px' }}>
            <div style={{ fontFamily:"'DM Mono',monospace", fontSize:7, color:muted, letterSpacing:'0.08em', marginBottom:6 }}>□ SWOT</div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:3 }}>
              {[['S','rgba(74,222,128,0.1)','#4ade80'],['W','rgba(248,113,113,0.1)','#f87171'],['O','rgba(96,165,250,0.1)','#60a5fa'],['T','rgba(245,166,35,0.1)','#f5a623']].map(([k,bg3,c])=>(
                <div key={k} style={{ background:bg3, borderRadius:3, padding:'5px 6px' }}>
                  <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:11, color:c }}>{k}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Spin() {
  return <span style={{ display:'inline-block', width:13, height:13, border:'2px solid rgba(0,0,0,0.15)', borderTop:'2px solid rgba(0,0,0,0.6)', borderRadius:'50%', animation:'spin 0.7s linear infinite' }} />;
}
