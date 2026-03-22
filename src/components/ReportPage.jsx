import React, { useState } from 'react';
import CompanyHeader from './CompanyHeader.jsx';
import FinancialsSection from './FinancialsSection.jsx';
import MarketCompetitors from './MarketCompetitors.jsx';
import SwotAnalysis from './SwotAnalysis.jsx';
import RiskIntelligence from './RiskIntelligence.jsx';
import NewsSignals from './NewsSignals.jsx';
import FinalVerdict from './FinalVerdict.jsx';
import { MarketShareChart, StockChart, RevenueChart, CompetitorChart } from './Charts.jsx';
import SECFilings from './features/SECFilings.jsx';
import PatentIntelligence from './features/PatentIntelligence.jsx';
import DeepDivePanel from './features/DeepDivePanel.jsx';
import HistoricalSnapshots from './features/HistoricalSnapshots.jsx';
import PersonaSelector from './features/PersonaSelector.jsx';
import WatchlistPanel from './features/WatchlistPanel.jsx';
import { exportReportPDF } from '../utils/exportPDF.js';

const NAV = [
  { id:'overview',   icon:'◈', label:'Overview'    },
  { id:'financials', icon:'◉', label:'Financials'  },
  { id:'charts',     icon:'▦', label:'Charts'      },
  { id:'market',     icon:'◫', label:'Market'      },
  { id:'swot',       icon:'◐', label:'SWOT'        },
  { id:'risks',      icon:'⚠', label:'Risk Intel'  },
  { id:'news',       icon:'◑', label:'News'        },
  { id:'sec',        icon:'◆', label:'SEC Filings' },
  { id:'patents',    icon:'◈', label:'Patents'     },
  { id:'deepdive',   icon:'⊕', label:'Deep Dive'  },
  { id:'verdict',    icon:'★', label:'AI Verdict'  },
];

export default function ReportPage({ report, onBack, theme, toggleTheme, watchlistHook, persona, setPersona }) {
  const [active, setActive] = useState('overview');
  const [exporting, setExporting] = useState(false);
  const isDark = theme === 'dark';
  const { company, financials, stock, market, competitors, swot, risks, news, signals, ai_insights, charts, meta } = report;
  const { watchlist, history, addToWatchlist, removeFromWatchlist, isWatched, addToHistory, getSnapshots } = watchlistHook;
  const snapshots = getSnapshots(company?.name || '');

  const scrollTo = (id) => {
    setActive(id);
    document.getElementById(`section-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleExportPDF = async () => {
    setExporting(true);
    try { await exportReportPDF(report); }
    catch(e) { alert('PDF export failed: ' + e.message); }
    finally { setExporting(false); }
  };

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg)', display:'flex', flexDirection:'column' }}>
      {/* Top bar */}
      <div style={{ height:52, background:'var(--bg2)', borderBottom:'1px solid var(--border)', display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 24px', position:'sticky', top:0, zIndex:100, flexShrink:0 }}>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <svg width="20" height="20" viewBox="0 0 28 28" fill="none"><path d="M14 2L4 8V20L14 26L24 20V8L14 2Z" stroke="rgba(245,166,35,0.8)" strokeWidth="1.5" fill="rgba(245,166,35,0.08)"/><path d="M14 7L8 11V17L14 21L20 17V11L14 7Z" fill="rgba(245,166,35,0.3)"/><circle cx="14" cy="14" r="2" fill="#f5a623"/></svg>
          <span style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:14, letterSpacing:'.14em', color:'var(--text1)' }}>MONARCH</span>
          <div style={{ width:1, height:18, background:'var(--border2)' }}/>
          <span style={{ fontFamily:"'DM Mono',monospace", fontSize:11, color:'var(--text3)', letterSpacing:'.05em' }}>Intelligence Report</span>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          {meta?.cached && <span style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:'var(--blue)', background:'var(--blue2)', border:'1px solid rgba(96,165,250,0.2)', borderRadius:20, padding:'3px 10px' }}>⚡ Cached</span>}
          <button onClick={handleExportPDF} disabled={exporting} style={{ background:'var(--bg3)', border:'1px solid var(--border2)', color:'var(--text2)', borderRadius:7, padding:'7px 14px', fontFamily:"'DM Mono',monospace", fontSize:10, letterSpacing:'.06em', cursor:'pointer', display:'flex', alignItems:'center', gap:6 }}>
            {exporting ? '⏳ Exporting…' : '⬇ Export PDF'}
          </button>
          <button onClick={toggleTheme} style={{ background:'none', border:'1px solid var(--border2)', borderRadius:7, color:'var(--text2)', cursor:'pointer', width:32, height:32, display:'flex', alignItems:'center', justifyContent:'center' }}>
            {isDark ? '☀' : '☽'}
          </button>
          <button onClick={onBack} style={{ background:'var(--accent)', color:'#0d0f14', border:'none', borderRadius:7, padding:'7px 16px', fontFamily:"'Syne',sans-serif", fontSize:12, fontWeight:700, cursor:'pointer' }}>
            ← New Analysis
          </button>
        </div>
      </div>

      <div style={{ display:'flex', flex:1, minHeight:0 }}>
        {/* Sidebar */}
        <aside style={{ width:200, flexShrink:0, borderRight:'1px solid var(--border)', background:'var(--bg2)', position:'sticky', top:52, height:'calc(100vh - 52px)', display:'flex', flexDirection:'column', overflowY:'auto' }}>
          <div style={{ padding:'14px 14px 12px', borderBottom:'1px solid var(--border)' }}>
            <div style={{ fontFamily:"'DM Mono',monospace", fontSize:9, color:'var(--accent)', letterSpacing:'.12em', marginBottom:3 }}>{meta?.ticker||'PRIVATE'}</div>
            <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:14, color:'var(--text1)', lineHeight:1.2, marginBottom:3 }}>{company?.name}</div>
            <div style={{ fontFamily:"'DM Mono',monospace", fontSize:9, color:'var(--text3)' }}>{company?.industry||company?.sector}</div>
          </div>
          <nav style={{ flex:1, padding:'8px 0' }}>
            {NAV.map(item=>(
              <button key={item.id} onClick={()=>scrollTo(item.id)} style={{ width:'100%', display:'flex', alignItems:'center', gap:9, padding:'9px 16px', background:active===item.id?'var(--accent2)':'none', borderRight:active===item.id?'2px solid var(--accent)':'none', border:'none', borderTop:'none', borderBottom:'none', borderLeft:'none', cursor:'pointer', color:active===item.id?'var(--accent)':'var(--text2)', transition:'all 0.15s', textAlign:'left' }}>
                <span style={{ fontSize:12, width:16, textAlign:'center', color:active===item.id?'var(--accent)':'var(--text3)' }}>{item.icon}</span>
                <span style={{ fontFamily:"'DM Mono',monospace", fontSize:10, letterSpacing:'.06em' }}>{item.label}</span>
              </button>
            ))}
          </nav>
          {/* Watchlist in sidebar */}
          <div style={{ padding:'12px', borderTop:'1px solid var(--border)' }}>
            <WatchlistPanel
              watchlist={watchlist} history={history}
              onSearch={onBack}
              onRemove={removeFromWatchlist}
              isWatched={isWatched}
              onAdd={(c)=>addToWatchlist(c,{ticker:meta?.ticker})}
              currentCompany={company?.name}
            />
          </div>
          <div style={{ padding:'10px 12px', borderTop:'1px solid var(--border)' }}>
            <button onClick={onBack} style={{ width:'100%', background:'var(--accent3)', border:'1px solid rgba(245,166,35,0.25)', color:'var(--accent)', borderRadius:7, padding:'9px', fontFamily:"'DM Mono',monospace", fontSize:10, letterSpacing:'.07em', cursor:'pointer' }}>
              + New Analysis
            </button>
          </div>
        </aside>

        {/* Main */}
        <main style={{ flex:1, padding:'32px 36px 80px', minWidth:0, overflowX:'hidden' }}>
          {/* Persona selector */}
          <PersonaSelector active={persona} onChange={setPersona} />

          <div id="section-overview"><CompanyHeader report={report} onBack={onBack} theme={theme}/></div>

          {snapshots.length >= 2 && (
            <div id="section-history" style={{ scrollMarginTop:72 }}>
              <HistoricalSnapshots snapshots={snapshots} companyName={company?.name}/>
            </div>
          )}

          <div id="section-financials" style={{ scrollMarginTop:72 }}>
            <FinancialsSection financials={financials} stock={stock}/>
          </div>

          <div id="section-charts" style={{ scrollMarginTop:72 }}>
            <div style={{ display:'grid', gridTemplateColumns: charts?.stock_history?.length>1 && charts?.revenue_trend?.length>1 ? '1fr 1fr':'1fr', gap:24, marginBottom:28 }}>
              {charts?.stock_history?.length>1 && <StockChart data={charts.stock_history} ticker={meta?.ticker} currency={stock?.currency}/>}
              {charts?.revenue_trend?.length>1 && <RevenueChart data={charts.revenue_trend}/>}
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:24, marginBottom:28 }}>
              {charts?.market_share && <MarketShareChart data={charts.market_share}/>}
              {charts?.competitor_comparison?.length>1 && <CompetitorChart data={charts.competitor_comparison} companyName={company?.name}/>}
            </div>
          </div>

          <div id="section-market" style={{ scrollMarginTop:72 }}>
            <MarketCompetitors market={market} competitors={competitors} company={company}/>
          </div>

          <div id="section-swot" style={{ scrollMarginTop:72 }}>
            <SwotAnalysis swot={swot}/>
          </div>

          <div id="section-risks" style={{ scrollMarginTop:72 }}>
            <RiskIntelligence risks={risks} riskScore={market?.risk_score}/>
          </div>

          <div id="section-news" style={{ scrollMarginTop:72 }}>
            <NewsSignals news={news} signals={signals} aiInsights={ai_insights}/>
          </div>

          <div id="section-sec" style={{ scrollMarginTop:72 }}>
            <SECFilings company={company?.name} ticker={meta?.ticker}/>
          </div>

          <div id="section-patents" style={{ scrollMarginTop:72 }}>
            <PatentIntelligence company={company?.name}/>
          </div>

          <div id="section-deepdive" style={{ scrollMarginTop:72 }}>
            <DeepDivePanel company={company?.name} ticker={meta?.ticker} financials={financials}/>
          </div>

          <div id="section-verdict" style={{ scrollMarginTop:72 }}>
            <FinalVerdict aiInsights={ai_insights} signals={signals} companyName={company?.name}/>
          </div>
        </main>
      </div>
    </div>
  );
}
