import React from 'react';
import { formatNumber, formatPrice, formatPercent, sentimentColor, riskColor } from '../utils/format.js';

export default function CompanyHeader({ report, onBack, theme }) {
  const { company, financials, stock, signals, market, meta } = report;
  const sentiment = signals?.sentiment;
  const sColor = sentimentColor(sentiment);
  const rColor = riskColor(market?.risk_score);

  return (
    <div style={{ marginBottom: 24 }}>
      {/* Back + meta row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
        <button onClick={onBack} style={{ background: 'none', border: '1px solid var(--border2)', color: 'var(--text2)', cursor: 'pointer', fontFamily: "'DM Mono',monospace", fontSize: 11, letterSpacing: '0.08em', padding: '7px 14px', borderRadius: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
          ← Back
        </button>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {meta?.cached && <span style={{ fontFamily: "'DM Mono',monospace", fontSize: 10, color: '#60a5fa', background: 'rgba(96,165,250,0.1)', border: '1px solid rgba(96,165,250,0.2)', borderRadius: 20, padding: '3px 10px' }}>⚡ Cached</span>}
          <span style={{ fontFamily: "'DM Mono',monospace", fontSize: 10, color: 'var(--text3)' }}>
            {meta?.generated_at ? new Date(meta.generated_at).toLocaleString() : ''}
          </span>
        </div>
      </div>

      {/* Ticker + name + tags */}
      <div style={{ marginBottom: 16 }}>
        {meta?.ticker && (
          <div style={{ fontFamily: "'DM Mono',monospace", fontSize: 10, color: 'var(--accent)', letterSpacing: '0.14em', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
            TICKER · {meta.ticker}
            {meta?.cached && <span style={{ color: 'rgba(255,255,255,0.35)' }}>· ⚡ Cached</span>}
          </div>
        )}
        <h1 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 'clamp(30px,4vw,52px)', letterSpacing: '-0.025em', lineHeight: 1.0, color: 'var(--text1)', marginBottom: 10 }}>
          {company?.name}
        </h1>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginBottom: 10 }}>
          {company?.industry && <span style={{ fontFamily: "'DM Mono',monospace", fontSize: 10, color: 'var(--accent)', background: 'rgba(245,166,35,0.1)', border: '1px solid rgba(245,166,35,0.22)', borderRadius: 4, padding: '3px 9px' }}>{company.industry}</span>}
          {company?.sector && company.sector !== company.industry && <span style={{ fontFamily: "'DM Mono',monospace", fontSize: 10, color: 'var(--text3)', background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)', borderRadius: 4, padding: '3px 9px' }}>{company.sector}</span>}
          {company?.headquarters && <span style={{ fontFamily: "'DM Mono',monospace", fontSize: 10, color: 'var(--text3)' }}>📍 {company.headquarters}</span>}
        </div>
        {company?.summary && <p style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.7, maxWidth: 720, fontFamily: "'Syne',sans-serif" }}>{company.summary}</p>}
      </div>

      {/* Metric cards strip — matches Image 1 exactly */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px,1fr))', gap: 10 }}>
        {[
          { label: 'MARKET CAP',     value: formatNumber(financials?.marketCap),                     color: null },
          { label: 'REVENUE',        value: formatNumber(financials?.revenue),                       color: null },
          { label: 'NET INCOME',     value: formatNumber(financials?.netIncome),                     color: financials?.netIncome > 0 ? 'var(--green)' : 'var(--red)' },
          { label: 'P/E RATIO',      value: financials?.peRatio ? `${financials.peRatio.toFixed(1)}x` : 'N/A', color: null },
          { label: 'EMPLOYEES',      value: financials?.employees ? financials.employees.toLocaleString() : 'N/A', color: null },
          { label: 'SENTIMENT',      value: (sentiment||'N/A').toUpperCase(),                        color: sColor },
          { label: 'RISK',           value: (market?.risk_score||'N/A').toUpperCase(),               color: rColor },
          { label: 'FREE CASH FLOW', value: formatNumber(financials?.freeCashFlow),                  color: financials?.freeCashFlow > 0 ? 'var(--green)' : null },
        ].map((m, i) => (
          <div key={i} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 7, padding: '12px 14px' }}>
            <div style={{ fontFamily: "'DM Mono',monospace", fontSize: 8, color: 'var(--text3)', letterSpacing: '0.12em', marginBottom: 5 }}>{m.label}</div>
            <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 17, color: m.color || 'var(--text1)', lineHeight: 1.1 }}>{m.value}</div>
          </div>
        ))}
      </div>

      {/* OSINT row */}
      {(company?.ceo || company?.founded_year) && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
          {company?.founded_year && <OsintTag label="Founded" value={company.founded_year} />}
          {company?.ceo && <OsintTag label="CEO" value={company.ceo} />}
          {company?.founders?.length > 0 && <OsintTag label="Founders" value={company.founders.slice(0,2).join(', ')} />}
          {company?.website && <OsintTag label="Website" value={company.website} />}
        </div>
      )}
    </div>
  );
}

function OsintTag({ label, value }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 6, padding: '5px 12px' }}>
      <span style={{ fontFamily: "'DM Mono',monospace", fontSize: 9, color: 'var(--text3)' }}>{label}:</span>
      <span style={{ fontFamily: "'Syne',sans-serif", fontSize: 12, color: 'var(--text2)', fontWeight: 600 }}>{value}</span>
    </div>
  );
}
